import { createHash, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { CallerContext, ZthrEduCore } from './core.ts';

export type EmployeeLeaveType =
  | 'sick'
  | 'vacation'
  | 'personal'
  | 'fmla'
  | 'sabbatical'
  | 'military_userra'
  | 'jury_duty'
  | 'bereavement'
  | 'union_release';

export type StudentLeaveType = 'medical_withdrawal' | 'military_deployment' | 'bereavement_incomplete';

export interface EmployeeLeaveRequest {
  employee_id: string;
  employee_type: 'full_time_faculty' | 'adjunct_faculty' | 'classified_staff' | 'admin';
  years_of_service: number;
  leave_type: EmployeeLeaveType;
  hours_requested: number;
  balances_hours: { sick: number; vacation: number; personal: number; fmla_remaining: number };
  has_medical_cert?: boolean;
  substitute_covered?: boolean;
}

export interface StudentLeaveRequest {
  student_id: string;
  leave_type: StudentLeaveType;
  has_documentation: boolean;
  term_progress_pct: number;
  tuition_paid_cents: number;
}

export function initLeaveTables(core: ZthrEduCore): void {
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS leave_ledger (
      leave_id TEXT PRIMARY KEY,
      subject_id TEXT NOT NULL,
      subject_kind TEXT NOT NULL,
      leave_type TEXT NOT NULL,
      hours_or_pct REAL NOT NULL,
      status TEXT NOT NULL,
      rule_citation TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

/**
 * Deterministic Community College CBA & Statutory Time-Off / Leave Gate.
 * Covers sick, vacation, personal, FMLA (12 wks = 480h), sabbatical (>=6 yrs FT faculty),
 * military (USERRA), jury duty, bereavement, and union release time.
 */
export function evaluateEmployeeLeave(
  core: ZthrEduCore,
  ctx: CallerContext,
  req: EmployeeLeaveRequest
): { approved: boolean; paid: boolean; job_protected: boolean; remaining_hours: number; rule_citation: string; reason: string } {
  initLeaveTables(core);
  if (req.hours_requested <= 0) {
    return { approved: false, paid: false, job_protected: false, remaining_hours: 0, rule_citation: 'CBA-INVALID-0', reason: 'Hours requested must be > 0.' };
  }

  let approved = false;
  let paid = false;
  let job_protected = false;
  let remaining = 0;
  let rule = '';
  let reason = '';

  switch (req.leave_type) {
    case 'sabbatical': {
      const eligible = req.employee_type === 'full_time_faculty' && req.years_of_service >= 6;
      approved = eligible;
      paid = eligible;
      job_protected = eligible;
      remaining = 0;
      rule = 'CBA-ART-14-SABBATICAL';
      reason = eligible
        ? `Sabbatical approved (${req.years_of_service} yrs FT service >= 6 yr CBA threshold).`
        : 'BLOCKED: Sabbatical requires Full-Time Faculty with >= 6 years continuous service.';
      break;
    }
    case 'fmla': {
      const eligible = req.years_of_service >= 1 && req.hours_requested <= req.balances_hours.fmla_remaining;
      approved = eligible && Boolean(req.has_medical_cert);
      paid = false; // Concurrent sick/vacation may pay separately
      job_protected = approved;
      remaining = approved ? req.balances_hours.fmla_remaining - req.hours_requested : req.balances_hours.fmla_remaining;
      rule = 'FED-FMLA-29CFR825';
      reason = approved
        ? `FMLA job-protected leave approved (${req.hours_requested}h; ${remaining}h remaining in 480h rolling year).`
        : 'BLOCKED: FMLA requires >= 1 yr service, medical certification, and remaining 480h entitlement.';
      break;
    }
    case 'military_userra':
      approved = true;
      paid = req.hours_requested <= 176; // 22 workdays paid military leave under typical public college statute
      job_protected = true;
      remaining = Math.max(0, 176 - req.hours_requested);
      rule = 'FED-USERRA-38USC4301';
      reason = `Military leave approved & job-protected under USERRA (${paid ? 'paid statutory allowance' : 'unpaid job-protected'}).`;
      break;
    case 'jury_duty':
    case 'bereavement':
      approved = req.leave_type === 'jury_duty' || req.hours_requested <= 40;
      paid = approved;
      job_protected = approved;
      remaining = req.leave_type === 'bereavement' ? Math.max(0, 40 - req.hours_requested) : 0;
      rule = req.leave_type === 'jury_duty' ? 'CBA-JURY-CIVIC' : 'CBA-BEREAVEMENT-5DAY';
      reason = approved ? `${req.leave_type} approved (paid, job-protected).` : 'BLOCKED: Standard bereavement cap is 40h (5 days) per occurrence.';
      break;
    case 'union_release':
      approved = req.employee_type === 'full_time_faculty' || req.employee_type === 'classified_staff';
      paid = approved;
      job_protected = approved;
      remaining = 0;
      rule = 'CBA-UNION-RELEASE';
      reason = approved ? 'Union release time approved and charged to CBA release pool.' : 'BLOCKED: Union release applies to bargaining-unit members.';
      break;
    case 'sick':
    case 'vacation':
    case 'personal': {
      const bal = req.balances_hours[req.leave_type];
      approved = req.hours_requested <= bal;
      paid = approved;
      job_protected = approved;
      remaining = approved ? bal - req.hours_requested : bal;
      rule = `CBA-ACCRUAL-${req.leave_type.toUpperCase()}`;
      reason = approved
        ? `Approved ${req.hours_requested}h ${req.leave_type} leave (${remaining}h remaining).`
        : `BLOCKED: Insufficient ${req.leave_type} balance (${bal}h available < ${req.hours_requested}h requested).`;
      break;
    }
  }

  if (approved) {
    const leaveId = `lv:${req.employee_id}:${randomUUID().slice(0, 8)}`;
    core.gov
      .prepare(`INSERT INTO leave_ledger (leave_id, subject_id, subject_kind, leave_type, hours_or_pct, status, rule_citation, created_at) VALUES (?, ?, 'employee', ?, ?, 'APPROVED', ?, ?)`)
      .run(leaveId, req.employee_id, req.leave_type, req.hours_requested, rule, new Date().toISOString());
    core.recordLedger(ctx, 'employee_leave', 'OPS', { leaveId, ...req, rule, remaining });
  }
  return { approved, paid, job_protected, remaining_hours: remaining, rule_citation: rule, reason };
}

/**
 * Deterministic Student Leave of Absence / Medical Withdrawal / Military Deployment Leave.
 */
export function evaluateStudentLeave(
  core: ZthrEduCore,
  ctx: CallerContext,
  req: StudentLeaveRequest
): { approved: boolean; seat_return_guaranteed: boolean; refund_cents: number; grade_action: string; rule_citation: string; reason: string } {
  initLeaveTables(core);
  if (!req.has_documentation) {
    return {
      approved: false,
      seat_return_guaranteed: false,
      refund_cents: 0,
      grade_action: 'NONE',
      rule_citation: 'POL-STU-LEAVE-DOC',
      reason: 'BLOCKED: Official medical, military orders, or bereavement documentation required.',
    };
  }
  const refund_cents =
    req.leave_type === 'military_deployment'
      ? req.tuition_paid_cents
      : req.term_progress_pct <= 60
        ? Math.round(req.tuition_paid_cents * ((100 - req.term_progress_pct) / 100))
        : 0;
  const grade_action =
    req.leave_type === 'bereavement_incomplete' || req.term_progress_pct >= 75
      ? 'INCOMPLETE_EXTENSION_90D'
      : 'NON_PUNITIVE_W_EXCUSED';
  const rule =
    req.leave_type === 'military_deployment'
      ? 'FED-HEA-MILITARY-READMIT'
      : req.leave_type === 'medical_withdrawal'
        ? 'POL-MEDICAL-WITHDRAWAL'
        : 'POL-BEREAVEMENT-INCOMPLETE';

  const leaveId = `stulv:${req.student_id}:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO leave_ledger (leave_id, subject_id, subject_kind, leave_type, hours_or_pct, status, rule_citation, created_at) VALUES (?, ?, 'student', ?, ?, 'APPROVED', ?, ?)`)
    .run(leaveId, req.student_id, req.leave_type, req.term_progress_pct, rule, new Date().toISOString());
  core.recordLedger(ctx, 'student_leave', 'FERPA', { leaveId, ...req, refund_cents, grade_action, rule });

  return {
    approved: true,
    seat_return_guaranteed: true,
    refund_cents,
    grade_action,
    rule_citation: rule,
    reason: `Approved ${req.leave_type}: ${grade_action}, refund $${(refund_cents / 100).toFixed(2)}, seat-return guaranteed.`,
  };
}

export function getIntentStudioLockStatus() {
  const personasRaw = readFileSync(new URL('../intent/PERSONAS_AND_INTENTS.json', import.meta.url), 'utf8');
  const reqRaw = readFileSync(new URL('../intent/REQUIREMENTS_SPEC.json', import.meta.url), 'utf8');
  const personas = JSON.parse(personasRaw) as { personas: Array<{ persona_id: string; registered_intent: { intent_id: string } }> };
  const reqSpec = JSON.parse(reqRaw) as { intent_id: string; factory_coupling: { registered_persona_intents: string[] } };
  const lockSha256 = createHash('sha256').update(personasRaw).update('\n').update(reqRaw).digest('hex');
  return {
    locked: true,
    intent_studio_repo: 'russlittle/zthr-factory',
    root_intent_id: reqSpec.intent_id,
    persona_count: personas.personas.length,
    registered_intent_count: reqSpec.factory_coupling.registered_persona_intents.length,
    lock_sha256: lockSha256,
  };
}
