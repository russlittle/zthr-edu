import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { postDoubleEntry } from './ledger_infra.ts';
import { getSisStudentRecord, registerStudentByCrn, seedRealisticSisData } from './sis_engine.ts';

export function initRegistrarExtTables(core: ZthrEduCore): void {
  seedRealisticSisData(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS sis_waitlist (
      wait_id TEXT PRIMARY KEY,
      crn TEXT NOT NULL,
      student_id TEXT NOT NULL,
      position INTEGER NOT NULL,
      status TEXT NOT NULL, -- waiting | offered | enrolled | expired
      offered_expires_iso TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS census_snapshot (
      snapshot_id TEXT PRIMARY KEY,
      term TEXT NOT NULL,
      headcount INTEGER NOT NULL,
      total_credits REAL NOT NULL,
      fte_15 REAL NOT NULL,
      purged_count INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS conferred_credential (
      diploma_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      program_code TEXT NOT NULL,
      gpa REAL NOT NULL,
      earned_credits REAL NOT NULL,
      honors TEXT NOT NULL,
      conferred_at TEXT NOT NULL
    );
  `);
}

export function registerLinkedLecLab(core: ZthrEduCore, ctx: CallerContext, studentId: string, lecCrn: string, labCrn: string) {
  initRegistrarExtTables(core);
  const lec = core.gov.prepare(`SELECT crn, capacity, enrolled_count FROM sis_section WHERE crn = ?`).get(lecCrn) as
    | { crn: string; capacity: number; enrolled_count: number }
    | undefined;
  const lab = core.gov.prepare(`SELECT crn, capacity, enrolled_count FROM sis_section WHERE crn = ?`).get(labCrn) as
    | { crn: string; capacity: number; enrolled_count: number }
    | undefined;
  if (!lec || !lab) return { registered: false, reason: 'Linked lecture or lab CRN not found.' };
  if (lec.enrolled_count >= lec.capacity || lab.enrolled_count >= lab.capacity) {
    return { registered: false, reason: `Linked co-registration blocked: both Lecture (${lecCrn}) and Lab (${labCrn}) must have open seats.` };
  }
  const r1 = registerStudentByCrn(core, ctx, studentId, lecCrn);
  if (!r1.registered) return r1;
  const r2 = registerStudentByCrn(core, ctx, studentId, labCrn);
  return {
    registered: r1.registered && r2.registered,
    reason: r2.registered ? `Co-registered in linked Lecture ${lecCrn} + Lab ${labCrn}.` : `Lecture ${lecCrn} registered; Lab ${labCrn}: ${r2.reason}`,
  };
}

export function enqueueWaitlist(core: ZthrEduCore, ctx: CallerContext, crn: string, studentId: string) {
  initRegistrarExtTables(core);
  const pos = (core.gov.prepare(`SELECT COUNT(*) as c FROM sis_waitlist WHERE crn = ? AND status = 'waiting'`).get(crn) as { c: number }).c + 1;
  const waitId = `wl:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO sis_waitlist (wait_id, crn, student_id, position, status, created_at) VALUES (?, ?, ?, ?, 'waiting', ?)`)
    .run(waitId, crn, studentId, pos, new Date().toISOString());
  core.recordLedger(ctx, 'sis.waitlist_joined', 'FERPA', { wait_id: waitId, crn, student_id: studentId, position: pos });
  return { wait_id: waitId, position: pos, status: 'waiting' };
}

export function offerNextWaitlistSeat(core: ZthrEduCore, ctx: CallerContext, crn: string) {
  initRegistrarExtTables(core);
  const next = core.gov
    .prepare(`SELECT * FROM sis_waitlist WHERE crn = ? AND status = 'waiting' ORDER BY position ASC LIMIT 1`)
    .get(crn) as { wait_id: string; student_id: string; position: number } | undefined;
  if (!next) return { offered: false, reason: 'Waitlist queue empty.' };
  const expires = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
  core.gov.prepare(`UPDATE sis_waitlist SET status = 'offered', offered_expires_iso = ? WHERE wait_id = ?`).run(expires, next.wait_id);
  core.recordLedger(ctx, 'sis.waitlist_seat_offered', 'FERPA', { wait_id: next.wait_id, crn, student_id: next.student_id, expires });
  return { offered: true, wait_id: next.wait_id, student_id: next.student_id, offered_expires_iso: expires };
}

export function runCensusNonAttendancePurge(core: ZthrEduCore, ctx: CallerContext, term: string) {
  initRegistrarExtTables(core);
  const neverAttended = core.gov
    .prepare(`SELECT attempt_id, crn FROM sis_transcript WHERE term = ? AND status = 'in_progress' AND (lda_iso IS NULL OR lda_iso = '')`)
    .all(term) as Array<{ attempt_id: string; crn: string | null }>;

  for (const row of neverAttended) {
    core.gov.prepare(`UPDATE sis_transcript SET status = 'dropped', grade = 'WN' WHERE attempt_id = ?`).run(row.attempt_id);
    if (row.crn) {
      core.gov.prepare(`UPDATE sis_section SET enrolled_count = MAX(0, enrolled_count - 1) WHERE crn = ?`).run(row.crn);
    }
  }

  const agg = core.gov
    .prepare(`SELECT COUNT(DISTINCT student_id) as hc, COALESCE(SUM(credits),0) as cr FROM sis_transcript WHERE term = ? AND status = 'in_progress'`)
    .get(term) as { hc: number; cr: number };

  const snapshotId = `cen:${term}:${randomUUID().slice(0, 6)}`;
  const fte15 = Number((agg.cr / 15).toFixed(2));
  core.gov
    .prepare(`INSERT INTO census_snapshot (snapshot_id, term, headcount, total_credits, fte_15, purged_count, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(snapshotId, term, agg.hc, agg.cr, fte15, neverAttended.length, new Date().toISOString());
  core.recordLedger(ctx, 'registrar.census_frozen', 'OPS', { snapshot_id: snapshotId, term, headcount: agg.hc, fte_15: fte15, purged: neverAttended.length });

  return { snapshot_id: snapshotId, term, headcount: agg.hc, total_credits: agg.cr, fte_15: fte15, purged_count: neverAttended.length };
}

export function evaluateStandingAndConferral(core: ZthrEduCore, ctx: CallerContext, studentId: string, minCreditsRequired = 20) {
  initRegistrarExtTables(core);
  const rec = getSisStudentRecord(core, studentId);
  if (!rec) return { error: 'Student not found' };
  const gpa = rec.academic.gpa;
  const standing = gpa >= 2.0 ? 'GOOD' : rec.academic.attempted_credits <= 15 ? 'WARNING' : 'PROBATION';
  const eligibleToGraduate = rec.academic.earned_credits >= minCreditsRequired && gpa >= 2.0 && Number(rec.bursar.balance_cents) <= 0;

  if (!eligibleToGraduate) {
    return { standing, conferred: false, reason: `Hold/Incomplete: earned ${rec.academic.earned_credits}/${minCreditsRequired} cr, GPA ${gpa.toFixed(2)}, balance $${(rec.bursar.balance_cents / 100).toFixed(2)}.` };
  }

  const honors = gpa >= 3.85 ? 'Summa Cum Laude' : gpa >= 3.65 ? 'Magna Cum Laude' : gpa >= 3.5 ? 'Cum Laude' : 'Standard';
  const diplomaId = `dip:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO conferred_credential (diploma_id, student_id, program_code, gpa, earned_credits, honors, conferred_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(diplomaId, studentId, String(rec.student['program_code']), gpa, rec.academic.earned_credits, honors, new Date().toISOString());
  core.recordLedger(ctx, 'registrar.degree_conferred', 'FERPA', { diploma_id: diplomaId, student_id: studentId, honors, gpa });

  return { standing, conferred: true, diploma_id: diplomaId, honors, gpa, earned_credits: rec.academic.earned_credits };
}

export function generateNscVerificationExport(core: ZthrEduCore, term: string) {
  initRegistrarExtTables(core);
  const rows = core.gov
    .prepare(
      `SELECT s.banner_id, s.full_name, COALESCE(SUM(t.credits),0) as term_credits
       FROM sis_student s LEFT JOIN sis_transcript t ON s.student_id = t.student_id AND t.term = ? AND t.status = 'in_progress'
       GROUP BY s.student_id ORDER BY s.banner_id`
    )
    .all(term) as Array<{ banner_id: string; full_name: string; term_credits: number }>;

  return rows.map((r) => ({
    banner_id: r.banner_id,
    full_name: r.full_name,
    term_credits: r.term_credits,
    nsc_status: r.term_credits >= 12 ? 'F (Full-Time)' : r.term_credits >= 9 ? 'Q (Three-Quarter)' : r.term_credits >= 6 ? 'H (Half-Time)' : r.term_credits > 0 ? 'L (Less Than Half)' : 'W/N (Not Enrolled)',
  }));
}

export function postDepartmentalChargeback(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { from_budget_id: string; to_unit_id: string; from_unit_id: string; service: string; amount_cents: number }
) {
  initRegistrarExtTables(core);
  const bud = core.gov.prepare(`SELECT allocated_cents, encumbered_cents, spent_cents FROM dept_budget WHERE budget_id = ?`).get(args.from_budget_id) as
    | { allocated_cents: number; encumbered_cents: number; spent_cents: number }
    | undefined;
  if (!bud) return { posted: false, reason: 'Source budget not found.' };
  const avail = bud.allocated_cents - bud.encumbered_cents - bud.spent_cents;
  if (args.amount_cents <= 0 || args.amount_cents > avail) {
    return { posted: false, reason: `Insufficient unencumbered funds (${avail}¢ available < ${args.amount_cents}¢).` };
  }
  core.gov.prepare(`UPDATE dept_budget SET spent_cents = spent_cents + ? WHERE budget_id = ?`).run(args.amount_cents, args.from_budget_id);
  const post = postDoubleEntry(core, ctx, `Internal Chargeback (${args.service}): ${args.from_unit_id} -> ${args.to_unit_id}`, [
    { account: `EXP:${args.from_unit_id}:CHARGEBACK`, debit_cents: args.amount_cents, credit_cents: 0, fund: 'CHARGEBACK', campus_id: ctx.campus_id },
    { account: `REV:${args.to_unit_id}:INTERNAL_SVC`, debit_cents: 0, credit_cents: args.amount_cents, fund: 'CHARGEBACK', campus_id: ctx.campus_id },
  ]);
  return { posted: true, journal_id: post.journal_id, reason: `Posted $${(args.amount_cents / 100).toFixed(2)} chargeback for ${args.service}.` };
}
