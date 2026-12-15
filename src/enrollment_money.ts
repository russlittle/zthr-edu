import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { initLedgerAndInfraTables, postDoubleEntry } from './ledger_infra.ts';
import { evaluateTitleIvSap } from './registrar_finaid.ts';

export type EnrollmentModality = 'credit' | 'continuing_ed' | 'ceu_clock_hour' | 'workforce_apprenticeship';
export type PaymentSource = 'tuition_card_ach' | 'pell_title_iv' | 'workforce_sponsor' | 'scholarship_grant';

export function initEnrollmentAndMoneyTables(core: ZthrEduCore): void {
  initLedgerAndInfraTables(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS unified_enrollment (
      enrollment_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      offering_code TEXT NOT NULL,
      offering_title TEXT NOT NULL,
      modality TEXT NOT NULL, -- credit | continuing_ed | ceu_clock_hour | workforce_apprenticeship
      campus_id TEXT NOT NULL,
      credits REAL NOT NULL DEFAULT 0,
      contact_hours REAL NOT NULL DEFAULT 0,
      ceu_awarded REAL NOT NULL DEFAULT 0,
      tuition_cents INTEGER NOT NULL,
      status TEXT NOT NULL, -- enrolled | completed_ceu | dropped
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bursar_transaction (
      tx_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      enrollment_id TEXT,
      tx_type TEXT NOT NULL, -- charge | payment
      source TEXT NOT NULL, -- tuition_assessment | tuition_card_ach | pell_title_iv | workforce_sponsor | scholarship_grant
      amount_cents INTEGER NOT NULL,
      journal_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

/**
 * Enroll any learner in Credit, Continuing Ed, CEU/Clock-Hour, or Workforce offerings
 * and immediately post balanced Bursar AR / Revenue double-entry lines.
 */
export function enrollLearnerAnyModality(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    student_id: string;
    offering_code: string;
    offering_title: string;
    modality: EnrollmentModality;
    campus_id: string;
    credits?: number;
    contact_hours?: number;
    tuition_cents: number;
  }
): { enrollment_id: string; ceu_potential: number; journal_id: string; balance_cents: number } {
  initEnrollmentAndMoneyTables(core);
  const enrollmentId = `enr:${randomUUID().slice(0, 8)}`;
  const credits = args.credits ?? 0;
  const contactHours = args.contact_hours ?? 0;
  // Standard IACET formula: 1.0 CEU per 10 contact hours
  const ceuPotential = args.modality === 'ceu_clock_hour' || args.modality === 'continuing_ed' ? Number((contactHours / 10).toFixed(2)) : 0;

  core.gov
    .prepare(
      `INSERT INTO unified_enrollment (enrollment_id, student_id, offering_code, offering_title, modality, campus_id, credits, contact_hours, ceu_awarded, tuition_cents, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'enrolled', ?)`
    )
    .run(enrollmentId, args.student_id, args.offering_code, args.offering_title, args.modality, args.campus_id, credits, contactHours, 0, args.tuition_cents, new Date().toISOString());

  let journalId = 'gl:zero-fee';
  if (args.tuition_cents > 0) {
    const revAccount =
      args.modality === 'continuing_ed' || args.modality === 'ceu_clock_hour'
        ? 'REV:CONT_ED:TUITION'
        : args.modality === 'workforce_apprenticeship'
          ? 'REV:WORKFORCE:TUITION'
          : 'REV:CREDIT:TUITION';
    const post = postDoubleEntry(core, ctx, `Tuition Charge ${args.offering_code} (${args.modality})`, [
      { account: `AR:STUDENT:${args.student_id}`, debit_cents: args.tuition_cents, credit_cents: 0, fund: 'GENERAL', campus_id: args.campus_id },
      { account: revAccount, debit_cents: 0, credit_cents: args.tuition_cents, fund: 'GENERAL', campus_id: args.campus_id },
    ]);
    journalId = post.journal_id;
    core.gov
      .prepare(`INSERT INTO bursar_transaction (tx_id, student_id, enrollment_id, tx_type, source, amount_cents, journal_id, created_at) VALUES (?, ?, ?, 'charge', 'tuition_assessment', ?, ?, ?)`)
      .run(`tx:${randomUUID().slice(0, 8)}`, args.student_id, enrollmentId, args.tuition_cents, journalId, new Date().toISOString());
  }

  return {
    enrollment_id: enrollmentId,
    ceu_potential: ceuPotential,
    journal_id: journalId,
    balance_cents: getStudentBursarBalance(core, args.student_id).balance_cents,
  };
}

/**
 * Process Tuition Payment (Card/ACH), Pell Title IV Disbursement (SAP/LEU-gated),
 * Workforce Sponsor Payment, or Scholarship Grant onto unified gl_journal.
 */
export function applyPaymentOrAid(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    student_id: string;
    enrollment_id?: string;
    source: PaymentSource;
    amount_cents: number;
    sap_check?: { gpa: number; attempted_credits: number; earned_credits: number; pell_leu_pct: number; prior_status: 'GOOD' | 'WARNING' | 'SUSPENSION' };
  }
): { applied: boolean; journal_id?: string; balance_after_cents: number; reason: string } {
  initEnrollmentAndMoneyTables(core);
  if (args.amount_cents <= 0) {
    return { applied: false, balance_after_cents: getStudentBursarBalance(core, args.student_id).balance_cents, reason: 'Payment amount must be > 0' };
  }

  if (args.source === 'pell_title_iv') {
    const sap = evaluateTitleIvSap({
      gpa: args.sap_check?.gpa ?? 2.5,
      attempted_credits: args.sap_check?.attempted_credits ?? 24,
      earned_credits: args.sap_check?.earned_credits ?? 24,
      program_published_credits: 60,
      pell_leu_pct: args.sap_check?.pell_leu_pct ?? 100,
      prior_status: args.sap_check?.prior_status ?? 'GOOD',
    });
    if (!sap.eligible) {
      core.recordLedger(ctx, 'finaid.pell_disbursement_blocked', 'LEDGER', { student_id: args.student_id, failures: sap.failures });
      return {
        applied: false,
        balance_after_cents: getStudentBursarBalance(core, args.student_id).balance_cents,
        reason: `Pell disbursement blocked (${sap.new_status}): ${sap.failures.join('; ')}`,
      };
    }
  }

  const debitAccount =
    args.source === 'pell_title_iv'
      ? 'CASH:TITLE_IV:PELL_DRAWDOWN'
      : args.source === 'workforce_sponsor'
        ? 'AR:WORKFORCE_SPONSOR:VOUCHER'
        : args.source === 'scholarship_grant'
          ? 'FUND:SCHOLARSHIP:DISBURSE'
          : 'CASH:BURSAR:CARD_ACH';

  const fund = args.source === 'pell_title_iv' ? 'TITLE_IV' : 'GENERAL';
  const post = postDoubleEntry(core, ctx, `Bursar Payment (${args.source}) for ${args.student_id}`, [
    { account: debitAccount, debit_cents: args.amount_cents, credit_cents: 0, fund, campus_id: ctx.campus_id },
    { account: `AR:STUDENT:${args.student_id}`, debit_cents: 0, credit_cents: args.amount_cents, fund, campus_id: ctx.campus_id },
  ]);

  core.gov
    .prepare(`INSERT INTO bursar_transaction (tx_id, student_id, enrollment_id, tx_type, source, amount_cents, journal_id, created_at) VALUES (?, ?, ?, 'payment', ?, ?, ?, ?)`)
    .run(`tx:${randomUUID().slice(0, 8)}`, args.student_id, args.enrollment_id ?? null, args.source, args.amount_cents, post.journal_id, new Date().toISOString());

  return {
    applied: true,
    journal_id: post.journal_id,
    balance_after_cents: getStudentBursarBalance(core, args.student_id).balance_cents,
    reason: `Applied ${args.source} ($${(args.amount_cents / 100).toFixed(2)}) cleanly.`,
  };
}

/**
 * Award Continuing Education Units (CEUs) & Clock Hours on completion.
 */
export function awardCeuCompletion(core: ZthrEduCore, ctx: CallerContext, enrollmentId: string): { ceu_awarded: number; contact_hours: number } {
  initEnrollmentAndMoneyTables(core);
  const row = core.gov.prepare(`SELECT * FROM unified_enrollment WHERE enrollment_id = ?`).get(enrollmentId) as
    | { student_id: string; offering_code: string; contact_hours: number }
    | undefined;
  if (!row) throw new Error(`404 NOT FOUND: Unknown enrollment ${enrollmentId}`);
  const ceu = Number((row.contact_hours / 10).toFixed(2));
  core.gov.prepare(`UPDATE unified_enrollment SET ceu_awarded = ?, status = 'completed_ceu' WHERE enrollment_id = ?`).run(ceu, enrollmentId);
  core.recordLedger(ctx, 'continuing_ed.ceu_awarded', 'CANON', {
    enrollment_id: enrollmentId,
    student_id: row.student_id,
    offering_code: row.offering_code,
    contact_hours: row.contact_hours,
    ceu_awarded: ceu,
  });
  return { ceu_awarded: ceu, contact_hours: row.contact_hours };
}

export function getStudentBursarBalance(core: ZthrEduCore, studentId: string) {
  initEnrollmentAndMoneyTables(core);
  const charges = (core.gov.prepare(`SELECT COALESCE(SUM(amount_cents),0) as s FROM bursar_transaction WHERE student_id = ? AND tx_type = 'charge'`).get(studentId) as { s: number }).s;
  const payments = (core.gov.prepare(`SELECT COALESCE(SUM(amount_cents),0) as s FROM bursar_transaction WHERE student_id = ? AND tx_type = 'payment'`).get(studentId) as { s: number }).s;
  const enrollments = core.gov.prepare(`SELECT * FROM unified_enrollment WHERE student_id = ? ORDER BY created_at DESC`).all(studentId);
  const transactions = core.gov.prepare(`SELECT * FROM bursar_transaction WHERE student_id = ? ORDER BY created_at DESC`).all(studentId);
  return {
    student_id: studentId,
    charges_cents: charges,
    payments_cents: payments,
    balance_cents: charges - payments,
    enrollments,
    transactions,
  };
}
