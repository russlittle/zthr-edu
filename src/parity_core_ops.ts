import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { getStudentBursarBalance } from './enrollment_money.ts';
import { postDoubleEntry } from './ledger_infra.ts';
import { getSisStudentRecord, seedRealisticSisData } from './sis_engine.ts';

export function initParityExtTables(core: ZthrEduCore): void {
  seedRealisticSisData(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS sis_override (
      override_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      crn TEXT NOT NULL,
      override_type TEXT NOT NULL, -- prereq | capacity | overload
      approved_by TEXT NOT NULL,
      rationale TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sap_appeal (
      appeal_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      target_gpa REAL NOT NULL,
      target_pace_pct REAL NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

export function rankSelectiveNursingCohort(
  applicants: ReadonlyArray<{ name: string; prereq_gpa: number; teas_score: number; in_district: boolean }>
) {
  return [...applicants]
    .map((a) => ({
      ...a,
      points: Number((a.prereq_gpa * 10 + a.teas_score * 0.4 + (a.in_district ? 5 : 0)).toFixed(2)),
    }))
    .sort((x, y) => y.points - x.points)
    .map((item, idx) => ({ rank: idx + 1, ...item }));
}

export function runCurriculumImpactAnalysis(core: ZthrEduCore, courseCode: string) {
  seedRealisticSisData(core);
  const sections = core.gov
    .prepare(`SELECT crn, term, course_code, section_no, enrolled_count FROM sis_section WHERE course_code = ? OR prereq_code = ?`)
    .all(courseCode, courseCode);
  return {
    course_code: courseCode,
    affected_sections_count: sections.length,
    affected_sections: sections,
    default_safe_action: sections.length > 0 ? 'Apply effective-term dating for future catalog year; preserve active sections.' : 'Safe to modify.',
  };
}

export function rollForwardTermSchedule(core: ZthrEduCore, ctx: CallerContext, fromTerm: string, toTerm: string) {
  seedRealisticSisData(core);
  const src = core.gov.prepare(`SELECT * FROM sis_section WHERE term = ?`).all(fromTerm) as Array<Record<string, unknown>>;
  let rolled = 0;
  const ins = core.gov.prepare(
    `INSERT OR IGNORE INTO sis_section (crn, term, course_code, section_no, title, subject, modality, instr_method, credits, contact_hours, lab_fee_cents, flat_fee_cents, days_times, room, campus, instructor, prereq_code, cip_code, capacity, enrolled_count, waitlist_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)`
  );
  for (let i = 0; i < src.length; i++) {
    const r = src[i];
    const newCrn = `${toTerm.slice(2, 4)}${String(r['crn']).slice(2)}`;
    const res = ins.run(
      newCrn,
      toTerm,
      r['course_code'],
      r['section_no'],
      r['title'],
      r['subject'],
      r['modality'],
      r['instr_method'],
      r['credits'],
      r['contact_hours'],
      r['lab_fee_cents'],
      r['flat_fee_cents'],
      r['days_times'],
      r['room'],
      r['campus'],
      r['instructor'],
      r['prereq_code'],
      r['cip_code'],
      r['capacity']
    );
    if (res.changes > 0) rolled++;
  }
  core.recordLedger(ctx, 'schedule.rolled_forward', 'OPS', { fromTerm, toTerm, rolled });
  return { from_term: fromTerm, to_term: toTerm, sections_rolled: rolled };
}

export function issueRegistrationOverride(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; crn: string; override_type: 'prereq' | 'capacity' | 'overload'; rationale: string }
) {
  initParityExtTables(core);
  const overrideId = `ovr:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO sis_override (override_id, student_id, crn, override_type, approved_by, rationale, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(overrideId, args.student_id, args.crn, args.override_type, ctx.user_id, args.rationale, new Date().toISOString());
  core.recordLedger(ctx, 'registrar.override_issued', 'FERPA', { override_id: overrideId, ...args });
  return { override_id: overrideId, issued: true, ...args };
}

export function computeStopOutRisk(core: ZthrEduCore, studentId: string) {
  const rec = getSisStudentRecord(core, studentId);
  if (!rec) return { error: 'Student not found' };
  const holds = JSON.parse(String(rec.student['holds_json'] || '[]')) as string[];
  let score = 0;
  if (rec.academic.gpa < 2.2) score += 40;
  if (rec.student['sap_status'] !== 'GOOD') score += 30;
  if (holds.length > 0) score += 20;
  if (rec.bursar.balance_cents > 0) score += 10;
  const tier = score >= 50 ? 'HIGH_SUPPORT_NEEDED' : score >= 25 ? 'MODERATE_CHECKIN' : 'ON_TRACK';
  return {
    student_id: studentId,
    risk_score: score,
    tier,
    default_action: tier === 'ON_TRACK' ? 'Continue Guided Pathway' : 'Assign Proactive Advisor Outreach & Resource Match',
  };
}

export function approveSapAppeal(core: ZthrEduCore, ctx: CallerContext, studentId: string) {
  initParityExtTables(core);
  const appealId = `sap:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO sap_appeal (appeal_id, student_id, target_gpa, target_pace_pct, status, created_at) VALUES (?, ?, 2.0, 75, 'PROBATION_APPROVED', ?)`)
    .run(appealId, studentId, new Date().toISOString());
  core.gov.prepare(`UPDATE sis_student SET sap_status = 'PROBATION' WHERE student_id = ?`).run(studentId);
  core.recordLedger(ctx, 'finaid.sap_appeal_approved', 'FERPA', { appeal_id: appealId, student_id: studentId });
  return { appeal_id: appealId, new_sap_status: 'PROBATION', academic_plan: 'Maintain >=2.0 term GPA & >=75% pace' };
}

export function issueTitleIvCreditBalanceRefund(core: ZthrEduCore, ctx: CallerContext, studentId: string) {
  const bal = getStudentBursarBalance(core, studentId);
  if (bal.balance_cents >= 0) {
    return { refunded: false, reason: 'No negative Title IV credit balance eligible for refund.' };
  }
  const refundCents = Math.abs(bal.balance_cents);
  const post = postDoubleEntry(core, ctx, `Title IV 14-Day Credit Balance Refund for ${studentId}`, [
    { account: `AR:STUDENT:${studentId}`, debit_cents: refundCents, credit_cents: 0, fund: 'TITLE_IV', campus_id: ctx.campus_id },
    { account: `CASH:STUDENT_REFUND:ACH`, debit_cents: 0, credit_cents: refundCents, fund: 'TITLE_IV', campus_id: ctx.campus_id },
  ]);
  core.gov
    .prepare(`INSERT INTO bursar_transaction (tx_id, student_id, enrollment_id, tx_type, source, amount_cents, journal_id, created_at) VALUES (?, ?, null, 'charge', 'title_iv_refund', ?, ?, ?)`)
    .run(`tx:${randomUUID().slice(0, 8)}`, studentId, refundCents, post.journal_id, new Date().toISOString());
  return { refunded: true, refund_cents: refundCents, journal_id: post.journal_id, balance_after_cents: 0 };
}

export function get250FeatureManifest() {
  return JSON.parse(readFileSync(new URL('../intent/TOP_250_INTENT_MANIFEST.json', import.meta.url), 'utf8')) as {
    schema: string;
    total_features: number;
    features: Array<{ id: number; tier: string; name: string; description: string; parent_intent: string; bound_blocks: string[]; default_to_success: string }>;
  };
}
