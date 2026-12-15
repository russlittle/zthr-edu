import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { postDoubleEntry } from './ledger_infra.ts';

export type SectorMode = 'community_college' | 'workforce_board' | 'apprenticeship_consortium';

export function initWorkforceTables(core: ZthrEduCore): void {
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS workforce_track (
      track_id TEXT PRIMARY KEY,
      sector_mode TEXT NOT NULL,
      title TEXT NOT NULL,
      industry_credential TEXT NOT NULL,
      required_ojt_hours INTEGER NOT NULL,
      stackable_canon_course_id TEXT NOT NULL,
      employer_sponsor TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS apprenticeship_log (
      log_id TEXT PRIMARY KEY,
      track_id TEXT NOT NULL,
      learner_id TEXT NOT NULL,
      ojt_hours_completed INTEGER NOT NULL,
      preceptor_id TEXT NOT NULL,
      competency_verified INTEGER NOT NULL,
      placed_wage_cents INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `);
}

export function registerWorkforceTrack(
  core: ZthrEduCore,
  ctx: CallerContext,
  track: {
    track_id: string;
    sector_mode: SectorMode;
    title: string;
    industry_credential: string;
    required_ojt_hours: number;
    stackable_canon_course_id: string;
    employer_sponsor: string;
  }
) {
  initWorkforceTables(core);
  core.gov
    .prepare(
      `INSERT OR REPLACE INTO workforce_track (track_id, sector_mode, title, industry_credential, required_ojt_hours, stackable_canon_course_id, employer_sponsor)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(track.track_id, track.sector_mode, track.title, track.industry_credential, track.required_ojt_hours, track.stackable_canon_course_id, track.employer_sponsor);
  core.recordLedger(ctx, 'workforce.track_registered', 'CANON', track);
  return track;
}

export function logApprenticeshipProgress(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    track_id: string;
    learner_id: string;
    hours_added: number;
    preceptor_id: string;
    competency_verified: boolean;
    placed_wage_cents?: number;
  }
): {
  total_ojt_hours: number;
  required_ojt_hours: number;
  credential_ready: boolean;
  cpl_bridge_eligible: boolean;
} {
  initWorkforceTables(core);
  const track = core.gov.prepare(`SELECT * FROM workforce_track WHERE track_id = ?`).get(args.track_id) as
    | { track_id: string; required_ojt_hours: number }
    | undefined;
  if (!track) throw new Error(`404 NOT FOUND: Unknown workforce track ${args.track_id}`);

  const logId = `ojt:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(
      `INSERT INTO apprenticeship_log (log_id, track_id, learner_id, ojt_hours_completed, preceptor_id, competency_verified, placed_wage_cents, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(logId, args.track_id, args.learner_id, args.hours_added, args.preceptor_id, args.competency_verified ? 1 : 0, args.placed_wage_cents ?? 0, new Date().toISOString());

  const totals = core.gov
    .prepare(`SELECT COALESCE(SUM(ojt_hours_completed), 0) as hrs, MIN(competency_verified) as all_ok FROM apprenticeship_log WHERE track_id = ? AND learner_id = ?`)
    .get(args.track_id, args.learner_id) as { hrs: number; all_ok: number };

  const ready = totals.hrs >= track.required_ojt_hours && totals.all_ok === 1;
  core.recordLedger(ctx, 'workforce.ojt_logged', 'OPS', {
    track_id: args.track_id,
    learner_id: args.learner_id,
    total_ojt_hours: totals.hrs,
    credential_ready: ready,
  });

  return {
    total_ojt_hours: totals.hrs,
    required_ojt_hours: track.required_ojt_hours,
    credential_ready: ready,
    cpl_bridge_eligible: ready,
  };
}

export function billEmployerSponsor(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { employer_sponsor: string; track_id: string; learner_count: number; fee_per_learner_cents: number }
): { journal_id: string; total_cents: number } {
  const total = args.learner_count * args.fee_per_learner_cents;
  return postDoubleEntry(core, ctx, `Employer Sponsor Billing: ${args.employer_sponsor} (${args.track_id})`, [
    { account: `AR:SPONSOR:${args.employer_sponsor}`, debit_cents: total, credit_cents: 0, fund: 'GENERAL', campus_id: ctx.campus_id },
    { account: `REV:WORKFORCE:${args.track_id}`, debit_cents: 0, credit_cents: total, fund: 'GENERAL', campus_id: ctx.campus_id },
  ]);
}

export function getWorkforceSummary(core: ZthrEduCore) {
  initWorkforceTables(core);
  const tracks = core.gov.prepare(`SELECT * FROM workforce_track ORDER BY track_id`).all();
  const logs = core.gov.prepare(`SELECT * FROM apprenticeship_log ORDER BY created_at DESC LIMIT 20`).all();
  return { schema: 'zthr.edu.workforce/1', tracks, logs };
}
