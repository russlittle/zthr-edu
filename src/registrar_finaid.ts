import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { initGovernanceAndOrgTables } from './governance_purchasing_exec.ts';
import { postDoubleEntry } from './ledger_infra.ts';

export const GRADE_POINTS: Readonly<Record<string, number | null>> = {
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  D: 1.0,
  F: 0.0,
  W: null, // Attempted, not in GPA
  I: null, // Incomplete, lapses to F if unresolved after deadline
  P: null, // Pass, earned credit, excluded from GPA
};

export interface CourseAttempt {
  readonly course_id: string;
  readonly term: string;
  readonly credits: number;
  readonly grade: string;
  readonly repeat_policy?: 'use_highest' | 'average';
  readonly fresh_start_masked?: boolean;
}

/**
 * Deterministic Registrar GPA & Repeat-Forgiveness Engine:
 * Computes attempted credits, earned credits, and GPA respecting W/P/I, Fresh Start masking,
 * and repeat-course highest-grade replacement.
 */
export function evaluateAcademicRecord(attempts: readonly CourseAttempt[]): {
  attempted_credits: number;
  earned_credits: number;
  gpa_credits: number;
  gpa: number;
} {
  const bestByCourse = new Map<string, CourseAttempt>();
  let attempted = 0;
  let earned = 0;

  for (const a of attempts) {
    attempted += a.credits;
    if (a.grade !== 'F' && a.grade !== 'W' && a.grade !== 'I') earned += a.credits;
    if (a.fresh_start_masked) continue;
    const pts = GRADE_POINTS[a.grade];
    if (pts === null || pts === undefined) continue;

    const prev = bestByCourse.get(a.course_id);
    if (!prev || pts >= (GRADE_POINTS[prev.grade] ?? -1)) {
      bestByCourse.set(a.course_id, a);
    }
  }

  let gpaCredits = 0;
  let qualityPoints = 0;
  for (const chosen of bestByCourse.values()) {
    const pts = GRADE_POINTS[chosen.grade] ?? 0;
    gpaCredits += chosen.credits;
    qualityPoints += pts * chosen.credits;
  }

  return {
    attempted_credits: attempted,
    earned_credits: earned,
    gpa_credits: gpaCredits,
    gpa: gpaCredits > 0 ? Number((qualityPoints / gpaCredits).toFixed(3)) : 0,
  };
}

/**
 * Incomplete (I) Auto-Lapse Check: converts unresolved Incompletes past deadline to F in ledger.
 */
export function resolveIncompleteGrade(args: {
  grade: string;
  deadline_iso: string;
  as_of_iso: string;
}): { effective_grade: string; lapsed: boolean } {
  if (args.grade === 'I' && args.as_of_iso > args.deadline_iso) {
    return { effective_grade: 'F', lapsed: true };
  }
  return { effective_grade: args.grade, lapsed: false };
}

/**
 * Federal Title IV Satisfactory Academic Progress (SAP) 3-Check Oracle + Pell LEU:
 * 1. Qualitative: GPA >= 2.0
 * 2. Quantitative (Pace): earned / attempted >= 67% (0.6667)
 * 3. Maximum Timeframe: attempted <= 150% of published program credits (e.g. 90 for 60-cr ADN)
 * 4. Pell Lifetime Eligibility Used (LEU) <= 600%
 */
export function evaluateTitleIvSap(args: {
  gpa: number;
  attempted_credits: number;
  earned_credits: number;
  program_published_credits: number;
  pell_leu_pct: number;
  prior_status: 'GOOD' | 'WARNING' | 'SUSPENSION';
  approved_appeal_plan?: boolean;
}): {
  eligible: boolean;
  new_status: 'GOOD' | 'WARNING' | 'PROBATION' | 'SUSPENSION';
  pace_pct: number;
  max_timeframe_credits: number;
  failures: readonly string[];
} {
  const maxTimeframe = Math.floor(args.program_published_credits * 1.5);
  const pace = args.attempted_credits > 0 ? Number((args.earned_credits / args.attempted_credits).toFixed(4)) : 1;
  const failures: string[] = [];

  if (args.gpa < 2.0) failures.push(`Qualitative GPA ${args.gpa} < 2.0`);
  if (pace < 0.6667) failures.push(`Quantitative Pace ${(pace * 100).toFixed(1)}% < 66.7%`);
  if (args.attempted_credits > maxTimeframe) failures.push(`Max Timeframe exceeded: ${args.attempted_credits} > ${maxTimeframe} (150%)`);
  if (args.pell_leu_pct >= 600) failures.push(`Pell LEU ${args.pell_leu_pct}% >= 600% cap`);

  if (failures.length === 0) {
    return { eligible: true, new_status: 'GOOD', pace_pct: Number((pace * 100).toFixed(1)), max_timeframe_credits: maxTimeframe, failures };
  }

  // Max timeframe or Pell LEU hard-stops without warning; GPA/Pace first miss gets WARNING
  const hardStop = args.attempted_credits > maxTimeframe || args.pell_leu_pct >= 600;
  if (!hardStop && args.prior_status === 'GOOD') {
    return { eligible: true, new_status: 'WARNING', pace_pct: Number((pace * 100).toFixed(1)), max_timeframe_credits: maxTimeframe, failures };
  }
  if (args.approved_appeal_plan && args.pell_leu_pct < 600) {
    return { eligible: true, new_status: 'PROBATION', pace_pct: Number((pace * 100).toFixed(1)), max_timeframe_credits: maxTimeframe, failures };
  }
  return { eligible: false, new_status: 'SUSPENSION', pace_pct: Number((pace * 100).toFixed(1)), max_timeframe_credits: maxTimeframe, failures };
}

/**
 * Three-Way Match Purchasing Gate (PO === Receiving === Vendor Invoice):
 * Blocks AP cash disbursement unless quantity & cents match received inspection.
 */
export function settleThreeWayMatchInvoice(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { po_id: string; budget_id: string; unit_id: string; po_cents: number; received_cents: number; invoice_cents: number }
): { paid: boolean; journal_id?: string; reason: string } {
  initGovernanceAndOrgTables(core);
  if (args.received_cents !== args.po_cents || args.invoice_cents !== args.received_cents) {
    core.recordLedger(ctx, 'purchasing.three_way_match_failed', 'LEDGER', args);
    return {
      paid: false,
      reason: `Three-Way Match blocked: PO=${args.po_cents}¢, Received=${args.received_cents}¢, Invoice=${args.invoice_cents}¢.`,
    };
  }
  core.gov
    .prepare(`UPDATE dept_budget SET encumbered_cents = MAX(0, encumbered_cents - ?), spent_cents = spent_cents + ? WHERE budget_id = ?`)
    .run(args.po_cents, args.invoice_cents, args.budget_id);
  core.gov.prepare(`UPDATE purchase_order SET status = 'received_posted' WHERE po_id = ?`).run(args.po_id);

  const post = postDoubleEntry(core, ctx, `AP Three-Way Match Settlement ${args.po_id}`, [
    { account: `EXP:${args.unit_id}:SUPPLIES`, debit_cents: args.invoice_cents, credit_cents: 0, fund: 'GENERAL', campus_id: ctx.campus_id },
    { account: `CASH:AP:DISBURSEMENT`, debit_cents: 0, credit_cents: args.invoice_cents, fund: 'GENERAL', campus_id: ctx.campus_id },
  ]);
  return { paid: true, journal_id: post.journal_id, reason: `Three-way match verified and paid (${args.invoice_cents}¢).` };
}
