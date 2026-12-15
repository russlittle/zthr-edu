import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { getStudentBursarBalance } from './enrollment_money.ts';
import { seedRealisticSisData } from './sis_engine.ts';

export function initFinAidBursarExtTables(core: ZthrEduCore): void {
  seedRealisticSisData(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS payment_plan (
      plan_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      total_cents INTEGER NOT NULL,
      installments INTEGER NOT NULL,
      per_installment_cents INTEGER NOT NULL,
      schedule_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

export function packageFinancialAidFromIsir(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; sai_cents: number; residency: 'in_district' | 'out_of_district' | 'out_of_state' }
) {
  initFinAidBursarExtTables(core);
  const coaCents = args.residency === 'in_district' ? 1480000 : args.residency === 'out_of_district' ? 1680000 : 1960000;
  const financialNeed = Math.max(0, coaCents - Math.max(0, args.sai_cents));
  const pellCents = args.sai_cents <= 600000 ? Math.min(739500, Math.max(75000, 739500 - Math.max(0, args.sai_cents))) : 0;
  const stateGrantCents = financialNeed > 300000 ? 180000 : 0;
  const totalAidCents = pellCents + stateGrantCents;

  if (pellCents > 0) {
    core.gov
      .prepare(`INSERT OR REPLACE INTO sis_finaid_award (award_id, student_id, term, fund_name, source_code, offered_cents, disbursed_cents, status) VALUES (?, ?, '2026FA', 'Federal Pell Grant (ISIR)', 'pell_title_iv', ?, 0, 'offered')`)
      .run(`aid:${args.student_id}-isir-pell`, args.student_id, pellCents);
  }
  if (stateGrantCents > 0) {
    core.gov
      .prepare(`INSERT OR REPLACE INTO sis_finaid_award (award_id, student_id, term, fund_name, source_code, offered_cents, disbursed_cents, status) VALUES (?, ?, '2026FA', 'State Need-Based Grant', 'scholarship_grant', ?, 0, 'offered')`)
      .run(`aid:${args.student_id}-state`, args.student_id, stateGrantCents);
  }

  core.recordLedger(ctx, 'finaid.isir_packaged', 'LEDGER', { student_id: args.student_id, coa_cents: coaCents, sai_cents: args.sai_cents, total_aid_cents: totalAidCents });
  return { coa_cents: coaCents, sai_cents: args.sai_cents, financial_need_cents: financialNeed, pell_offered_cents: pellCents, state_grant_cents: stateGrantCents, total_offered_cents: totalAidCents };
}

export function createInstallmentPaymentPlan(core: ZthrEduCore, ctx: CallerContext, studentId: string, installments: 3 | 4 | 5) {
  initFinAidBursarExtTables(core);
  const bal = getStudentBursarBalance(core, studentId);
  if (bal.balance_cents <= 0) {
    return { created: false, reason: 'No open balance requires an installment payment plan.' };
  }
  const base = Math.floor(bal.balance_cents / installments);
  const rem = bal.balance_cents - base * installments;
  const schedule = Array.from({ length: installments }, (_, idx) => ({
    installment: idx + 1,
    due_month_offset: idx,
    amount_cents: idx === 0 ? base + rem : base,
  }));
  const planId = `pp:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO payment_plan (plan_id, student_id, total_cents, installments, per_installment_cents, schedule_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(planId, studentId, bal.balance_cents, installments, base, JSON.stringify(schedule), new Date().toISOString());
  core.recordLedger(ctx, 'bursar.payment_plan_created', 'LEDGER', { plan_id: planId, student_id: studentId, total_cents: bal.balance_cents, installments });
  return { created: true, plan_id: planId, total_cents: bal.balance_cents, schedule };
}

export function generate1098TStatement(core: ZthrEduCore, studentId: string, taxYear = 2026) {
  initFinAidBursarExtTables(core);
  const bal = getStudentBursarBalance(core, studentId);
  const txs = bal.transactions as Array<{ tx_type: string; source: string; amount_cents: number }>;
  let box1PaymentsReceived = 0;
  let box5ScholarshipsGrants = 0;
  for (const t of txs) {
    if (t.tx_type !== 'payment') continue;
    box1PaymentsReceived += t.amount_cents;
    if (t.source === 'pell_title_iv' || t.source === 'scholarship_grant' || t.source === 'workforce_sponsor') {
      box5ScholarshipsGrants += t.amount_cents;
    }
  }
  return {
    form: 'IRS-1098-T',
    tax_year: taxYear,
    student_id: studentId,
    box1_payments_received_cents: Math.min(box1PaymentsReceived, bal.charges_cents),
    box5_scholarships_grants_cents: box5ScholarshipsGrants,
  };
}
