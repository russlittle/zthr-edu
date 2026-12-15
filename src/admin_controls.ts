import type { CallerContext, ZthrEduCore } from './core.ts';
import { initGovernanceAndOrgTables } from './governance_purchasing_exec.ts';
import { seedRealisticSisData } from './sis_engine.ts';

export function createScheduleSection(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    crn: string;
    term: string;
    course_code: string;
    section_no: string;
    title: string;
    modality: 'credit' | 'continuing_ed' | 'ceu_clock_hour' | 'workforce_apprenticeship';
    instr_method: string;
    credits: number;
    contact_hours: number;
    days_times: string;
    room: string;
    campus: string;
    instructor: string;
    prereq_code?: string | null;
    capacity: number;
  }
) {
  seedRealisticSisData(core);
  const existing = core.gov.prepare(`SELECT crn FROM sis_section WHERE crn = ?`).get(args.crn);
  if (existing) return { created: false, reason: `CRN ${args.crn} already exists.` };

  core.gov
    .prepare(
      `INSERT INTO sis_section (crn, term, course_code, section_no, title, subject, modality, instr_method, credits, contact_hours, lab_fee_cents, flat_fee_cents, days_times, room, campus, instructor, prereq_code, cip_code, capacity, enrolled_count, waitlist_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, '51.3801', ?, 0, 0)`
    )
    .run(
      args.crn,
      args.term,
      args.course_code,
      args.section_no,
      args.title,
      args.course_code.split('-')[0] || 'GEN',
      args.modality,
      args.instr_method,
      args.credits,
      args.contact_hours,
      args.modality === 'credit' ? 0 : 15000,
      args.days_times,
      args.room,
      args.campus,
      args.instructor,
      args.prereq_code || null,
      args.capacity
    );

  core.recordLedger(ctx, 'admin.section_created', 'OPS', { crn: args.crn, course_code: args.course_code, capacity: args.capacity });
  return { created: true, crn: args.crn, reason: `Created CRN ${args.crn} (${args.course_code}-${args.section_no} · ${args.title}).` };
}

export function manageStudentHold(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; action: 'place' | 'clear'; hold_code: string; reason: string }
) {
  seedRealisticSisData(core);
  const row = core.gov.prepare(`SELECT holds_json FROM sis_student WHERE student_id = ?`).get(args.student_id) as { holds_json: string } | undefined;
  if (!row) return { updated: false, reason: `Unknown student ${args.student_id}` };
  const holds = new Set<string>(JSON.parse(row.holds_json) as string[]);
  if (args.action === 'place') holds.add(args.hold_code);
  else holds.delete(args.hold_code);

  const next = [...holds];
  core.gov.prepare(`UPDATE sis_student SET holds_json = ? WHERE student_id = ?`).run(JSON.stringify(next), args.student_id);
  core.recordLedger(ctx, `admin.hold_${args.action}`, 'FERPA', { student_id: args.student_id, hold_code: args.hold_code, reason: args.reason, holds: next });
  return { updated: true, holds: next, reason: `${args.action === 'place' ? 'Placed' : 'Cleared'} ${args.hold_code} on ${args.student_id}.` };
}

export function listPurchaseOrders(core: ZthrEduCore) {
  initGovernanceAndOrgTables(core);
  return core.gov.prepare(`SELECT * FROM purchase_order ORDER BY created_at DESC`).all();
}

export function queryAuditLedger(core: ZthrEduCore, limit = 40) {
  return core.gov
    .prepare(`SELECT seq, ledger_id, event_type, actor_id, actor_role, compartment, entry_hash, created_at FROM ledger_entry ORDER BY seq DESC LIMIT ?`)
    .all(limit);
}
