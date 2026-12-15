import { computeKrippendorffAlpha } from './bench.ts';
import type { ZthrEduCore } from './core.ts';
import { getIntentStudioLockStatus } from './leave_timeoff.ts';
import { getPortfolioSummary } from './work_engine.ts';

export function measureCollegeHealth(core: ZthrEduCore, irrMatrix: readonly (readonly number[])[]) {
  const ledger = core.verifyLedgerIntegrity();
  const journals = core.gov.prepare(`SELECT lines_json FROM gl_journal`).all() as Array<{ lines_json: string }>;
  let totalDebits = 0;
  let totalCredits = 0;
  for (const j of journals) {
    const lines = JSON.parse(j.lines_json) as Array<{ debit_cents: number; credit_cents: number }>;
    for (const l of lines) {
      totalDebits += l.debit_cents || 0;
      totalCredits += l.credit_cents || 0;
    }
  }

  const enrRows = core.gov
    .prepare(`SELECT modality, COUNT(*) as cnt FROM unified_enrollment GROUP BY modality`)
    .all() as Array<{ modality: string; cnt: number }>;
  const byModality: Record<string, number> = {};
  let totalEnrollments = 0;
  for (const r of enrRows) {
    byModality[r.modality] = r.cnt;
    totalEnrollments += r.cnt;
  }

  return {
    measured_at: new Date().toISOString(),
    ledger,
    double_entry_gl: {
      journal_count: journals.length,
      total_debits_cents: totalDebits,
      total_credits_cents: totalCredits,
      balanced: totalDebits === totalCredits,
    },
    enrollments: {
      total: totalEnrollments,
      by_modality: byModality,
    },
    metrology_irr: computeKrippendorffAlpha(irrMatrix),
    intent_lock: getIntentStudioLockStatus(),
    portfolio: getPortfolioSummary(core),
  };
}
