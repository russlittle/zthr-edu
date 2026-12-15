import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';

export function initSpecializedWave3Tables(core: ZthrEduCore): void {
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS sbdc_impact_record (
      sbdc_id TEXT PRIMARY KEY,
      client_alias TEXT NOT NULL,
      counseling_hours REAL NOT NULL,
      capital_type TEXT NOT NULL,
      capital_cents INTEGER NOT NULL,
      jobs_created INTEGER NOT NULL,
      recorded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS police_cad_clery (
      cad_id TEXT PRIMARY KEY,
      unit_id TEXT NOT NULL,
      parcel_type TEXT NOT NULL,
      offense TEXT NOT NULL,
      public_log_redacted INTEGER NOT NULL,
      dispatched_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS consortium_settlement (
      settle_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      home_college TEXT NOT NULL,
      host_college TEXT NOT NULL,
      credits REAL NOT NULL,
      aid_transfer_cents INTEGER NOT NULL,
      settled_at TEXT NOT NULL
    );
  `);
}

export function recordSbdcCounselingAndCapital(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { client_alias: string; form_641_signed: boolean; counseling_hours: number; capital_type: string; capital_cents: number; jobs_created: number }
) {
  initSpecializedWave3Tables(core);
  if (!args.form_641_signed) throw new Error('SBA Form 641 digital signature required before reportable SBDC counseling');
  const sbdcId = `sbdc:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO sbdc_impact_record (sbdc_id, client_alias, counseling_hours, capital_type, capital_cents, jobs_created, recorded_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(sbdcId, args.client_alias, args.counseling_hours, args.capital_type, args.capital_cents, args.jobs_created, new Date().toISOString());
  core.recordLedger(ctx, 'sbdc.capital_impact_recorded', 'OPS', { sbdc_id: sbdcId, capital_cents: args.capital_cents, jobs_created: args.jobs_created });
  return { sbdc_id: sbdcId, ...args };
}

export function dispatchCampusPoliceCadAndClery(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { unit_id: string; parcel_type: 'ON_CAMPUS' | 'NON_CAMPUS' | 'PUBLIC_PROPERTY'; offense: string; victim_pii_redacted: boolean }
) {
  initSpecializedWave3Tables(core);
  if (!args.victim_pii_redacted) throw new Error('Clery Daily Crime Log requires victim PII redaction');
  const cadId = `cad:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO police_cad_clery (cad_id, unit_id, parcel_type, offense, public_log_redacted, dispatched_at) VALUES (?, ?, ?, ?, 1, ?)`)
    .run(cadId, args.unit_id, args.parcel_type, args.offense, new Date().toISOString());
  core.recordLedger(ctx, 'police.cad_clery_dispatched', 'OPS', { cad_id: cadId, parcel_type: args.parcel_type });
  return { cad_id: cadId, status: 'DISPATCHED_AND_CLERY_LOGGED' };
}

export function applyFoiaRapidReviewRedaction(args: { request_id: string; exemption_code: string; pii_patterns_found: number; source_isolated: boolean }) {
  if (!args.source_isolated) throw new Error('FOIA RapidReview requires cryptographic separation of unredacted source and public release bundle');
  return {
    request_id: args.request_id,
    exemption_code: args.exemption_code,
    redactions_applied: args.pii_patterns_found,
    release_bundle_ready: true,
  };
}

export function trackMediaCaptioningSla(args: { video_id: string; course_has_ada_student: boolean; turnaround_hours: number }) {
  const slaLimit = args.course_has_ada_student ? 24 : 72;
  const met = args.turnaround_hours <= slaLimit;
  return { video_id: args.video_id, sla_limit_hours: slaLimit, sla_met: met };
}

export function settleConsortiumConcurrentEnrollment(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; home_college: string; host_college: string; credits: number; aid_transfer_cents: number }
) {
  initSpecializedWave3Tables(core);
  const settleId = `con:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO consortium_settlement (settle_id, student_id, home_college, host_college, credits, aid_transfer_cents, settled_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(settleId, args.student_id, args.home_college, args.host_college, args.credits, args.aid_transfer_cents, new Date().toISOString());
  core.recordLedger(ctx, 'consortium.enrollment_settled', 'LEDGER', { settle_id: settleId, ...args });
  return { settle_id: settleId, status: 'CONSORTIUM_AGREEMENT_SETTLED' };
}
