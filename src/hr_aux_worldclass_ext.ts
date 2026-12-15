import { randomUUID } from 'node:crypto';
import { money, sub, times } from '../blocks/money/index.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { createWorkOrder, registerOrAllocateLicenseSeat } from './campus_aux_ops.ts';

export function initHrAuxWorldclassTables(core: ZthrEduCore): void {
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS ats_blind_application (
      app_id TEXT PRIMARY KEY,
      requisition_id TEXT NOT NULL,
      applicant_alias TEXT NOT NULL,
      masked_pii INTEGER NOT NULL,
      rubric_score REAL NOT NULL,
      submitted_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS library_marc_ill (
      bib_id TEXT PRIMARY KEY,
      isbn TEXT NOT NULL,
      title TEXT NOT NULL,
      marc_tag_245 TEXT NOT NULL,
      ill_partner_college TEXT,
      created_at TEXT NOT NULL
    );
  `);
}

export function submitBlindAtsApplication(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { requisition_id: string; applicant_alias: string; masked_pii: boolean; rubric_score: number }
) {
  initHrAuxWorldclassTables(core);
  if (!args.masked_pii) throw new Error('ATS Blind Screening Policy requires masked_pii=true during committee review');
  const appId = `ats:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO ats_blind_application (app_id, requisition_id, applicant_alias, masked_pii, rubric_score, submitted_at) VALUES (?, ?, ?, 1, ?, ?)`)
    .run(appId, args.requisition_id, args.applicant_alias, args.rubric_score, new Date().toISOString());
  core.recordLedger(ctx, 'hr.ats_blind_application_scored', 'OPS', { app_id: appId, requisition_id: args.requisition_id, rubric_score: args.rubric_score });
  return { app_id: appId, status: 'COMMITTEE_SHORTLIST_READY' };
}

export function evaluateAca1095CLookback(args: { adjunct_id: string; avg_weekly_hours: number }) {
  const acaFullTime = args.avg_weekly_hours >= 30;
  return {
    adjunct_id: args.adjunct_id,
    avg_weekly_hours: args.avg_weekly_hours,
    aca_1095c_offer_required: acaFullTime,
    alert: acaFullTime ? 'ACA 30-hr threshold reached: 1095-C health coverage offer required.' : 'Within part-time ACA safe harbor.',
  };
}

export function computeStatePensionAndTaxWithholding(args: { gross_cents: number; pension_system: 'STRS' | 'PERS'; state_tax_rate?: number }) {
  const gross = money(args.gross_cents, 'USD');
  const empBps = args.pension_system === 'STRS' ? 1400n : 1000n;
  const taxBps = BigInt(Math.round((args.state_tax_rate ?? 0.035) * 10000));
  const empPen = times(gross, empBps, 10000n);
  const erPen = times(gross, 1400n, 10000n);
  const stTax = times(gross, taxBps, 10000n);
  const net = sub(sub(gross, empPen), stTax);
  return {
    pension_system: args.pension_system,
    employee_pension_cents: Number(empPen.minor),
    employer_pension_cents: Number(erPen.minor),
    state_tax_cents: Number(stTax.minor),
    net_pay_cents: Number(net.minor),
  };
}

export function scheduleRecurringPmWorkOrder(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { campus_id: string; room_id: string; asset_tag: string; interval_days: number; summary: string }
) {
  const wo = createWorkOrder(core, ctx, {
    campus_id: args.campus_id,
    room_id: args.room_id,
    asset_tag: args.asset_tag,
    priority: 'NORMAL',
    summary: `[PM-${args.interval_days}d] ${args.summary}`,
  });
  return { ...wo, interval_days: args.interval_days };
}

export function catalogLibraryMarc21AndIll(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { isbn: string; title: string; marc_tag_245: string; ill_partner_college?: string }
) {
  initHrAuxWorldclassTables(core);
  const bibId = `bib:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO library_marc_ill (bib_id, isbn, title, marc_tag_245, ill_partner_college, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(bibId, args.isbn, args.title, args.marc_tag_245, args.ill_partner_college ?? null, new Date().toISOString());
  core.recordLedger(ctx, 'library.marc21_ill_cataloged', 'OPS', { bib_id: bibId, isbn: args.isbn, ill_partner: args.ill_partner_college ?? null });
  return { bib_id: bibId, ...args };
}

export function reclaimIdleSoftwareSeats(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { license_id: string; software_name: string; campus_id: string; room_type: string; reclaim_count: number }
) {
  return registerOrAllocateLicenseSeat(core, ctx, {
    license_id: args.license_id,
    software_name: args.software_name,
    campus_id: args.campus_id,
    room_type: args.room_type,
    allocate_delta: -Math.abs(args.reclaim_count),
  });
}
