import { randomUUID } from 'node:crypto';
import { allocate, money } from '../blocks/money/index.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { initLedgerAndInfraTables, postDoubleEntry } from './ledger_infra.ts';

export function initFinaidGasbTables(core: ZthrEduCore): void {
  initLedgerAndInfraTables(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS cod_batch_export (
      batch_id TEXT PRIMARY KEY,
      award_count INTEGER NOT NULL,
      xml_preview TEXT NOT NULL,
      exported_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS fws_payroll_log (
      fws_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      gross_cents INTEGER NOT NULL,
      federal_share_cents INTEGER NOT NULL,
      inst_share_cents INTEGER NOT NULL,
      is_community_service INTEGER NOT NULL,
      journal_id TEXT NOT NULL,
      paid_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS vendor_w9_compliance (
      vendor_id TEXT PRIMARY KEY,
      tin_masked TEXT NOT NULL,
      sam_excluded INTEGER NOT NULL,
      verified_at TEXT NOT NULL
    );
  `);
}

export function calculateFafsaSimplificationPell(args: { max_pell_cents: number; sai_cents: number; enrolled_credits: number }) {
  const scheduledAnnual = Math.max(0, args.max_pell_cents - Math.max(0, args.sai_cents));
  const intensityPct = Math.min(1, Math.max(0, args.enrolled_credits / 12));
  const termAwardCents = Math.round((scheduledAnnual / 2) * intensityPct);
  return {
    enrollment_intensity_pct: Number((intensityPct * 100).toFixed(1)),
    annual_scheduled_pell_cents: scheduledAnnual,
    term_disbursable_pell_cents: termAwardCents,
  };
}

export function generateCodXmlBatch(core: ZthrEduCore, ctx: CallerContext, args: { student_ids: readonly string[] }) {
  initFinaidGasbTables(core);
  const batchId = `COD-${randomUUID().slice(0, 8).toUpperCase()}`;
  const xmlPreview = `<COD:CommonRecord xmlns:COD="http://www.ed.gov/FSA/COD"><BatchID>${batchId}</BatchID><StudentCount>${args.student_ids.length}</StudentCount></COD:CommonRecord>`;
  core.gov
    .prepare(`INSERT INTO cod_batch_export (batch_id, award_count, xml_preview, exported_at) VALUES (?, ?, ?, ?)`)
    .run(batchId, args.student_ids.length, xmlPreview, new Date().toISOString());
  core.recordLedger(ctx, 'finaid.cod_xml_exported', 'OPS', { batch_id: batchId, award_count: args.student_ids.length });
  return { batch_id: batchId, award_count: args.student_ids.length, xml_preview: xmlPreview };
}

export function processFwsPayrollSplit(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; gross_cents: number; is_community_service: boolean }
) {
  initFinaidGasbTables(core);
  if (args.gross_cents <= 0) throw new Error('gross_cents must be positive');
  const [fedMoney, instMoney] = allocate(money(args.gross_cents, 'USD'), [75, 25]);
  const fedCents = Number(fedMoney.minor);
  const instCents = Number(instMoney.minor);
  const gl = postDoubleEntry(core, ctx, `FWS 75/25 Payroll Split (${args.student_id})`, [
    { account: 'FWS_FEDERAL_75_EXP', debit_cents: fedCents, credit_cents: 0, fund: 'TITLE_IV', campus_id: ctx.campus_id },
    { account: 'DUE_TO_GENERAL_FUND', debit_cents: 0, credit_cents: fedCents, fund: 'TITLE_IV', campus_id: ctx.campus_id },
    { account: 'DUE_FROM_TITLE_IV_FUND', debit_cents: fedCents, credit_cents: 0, fund: 'GENERAL', campus_id: ctx.campus_id },
    { account: 'FWS_INST_MATCH_25_EXP', debit_cents: instCents, credit_cents: 0, fund: 'GENERAL', campus_id: ctx.campus_id },
    { account: 'PAYROLL_CASH_CLEARING', debit_cents: 0, credit_cents: args.gross_cents, fund: 'GENERAL', campus_id: ctx.campus_id },
  ]);
  const fwsId = `fws:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(
      `INSERT INTO fws_payroll_log (fws_id, student_id, gross_cents, federal_share_cents, inst_share_cents, is_community_service, journal_id, paid_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(fwsId, args.student_id, args.gross_cents, fedCents, instCents, args.is_community_service ? 1 : 0, gl.journal_id, new Date().toISOString());
  return { fws_id: fwsId, federal_share_cents: fedCents, inst_share_cents: instCents, journal_id: gl.journal_id };
}

export function computeGasbFundTrialBalance(core: ZthrEduCore) {
  initFinaidGasbTables(core);
  const rows = core.gov.prepare(`SELECT lines_json FROM gl_journal`).all() as Array<{ lines_json: string }>;
  const byFund: Record<string, { debits_cents: number; credits_cents: number }> = {};
  for (const r of rows) {
    const lines = JSON.parse(r.lines_json) as Array<{ fund: string; debit_cents: number; credit_cents: number }>;
    for (const l of lines) {
      if (!byFund[l.fund]) byFund[l.fund] = { debits_cents: 0, credits_cents: 0 };
      byFund[l.fund].debits_cents += l.debit_cents;
      byFund[l.fund].credits_cents += l.credit_cents;
    }
  }
  return { funds: byFund, total_journals: rows.length };
}

export function verifyVendorW9AndSamCompliance(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { vendor_id: string; tin_masked: string; sam_excluded: boolean }
) {
  initFinaidGasbTables(core);
  if (args.sam_excluded) {
    throw new Error(`SAM.gov debarment block: vendor ${args.vendor_id} is excluded from federal/college awards`);
  }
  if (!args.tin_masked.trim()) throw new Error('W-9 TIN is required before vendor AP activation');
  core.gov
    .prepare(`INSERT OR REPLACE INTO vendor_w9_compliance (vendor_id, tin_masked, sam_excluded, verified_at) VALUES (?, ?, 0, ?)`)
    .run(args.vendor_id, args.tin_masked, new Date().toISOString());
  core.recordLedger(ctx, 'purchasing.w9_sam_verified', 'OPS', { vendor_id: args.vendor_id });
  return { vendor_id: args.vendor_id, cleared_for_ap: true };
}
