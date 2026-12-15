import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';

export interface JournalLine {
  readonly account: string;
  readonly debit_cents: number;
  readonly credit_cents: number;
  readonly fund: 'GENERAL' | 'TITLE_IV' | 'GRANT_2CFR200' | 'CHARGEBACK' | 'AUXILIARY';
  readonly campus_id: string;
}

export function initLedgerAndInfraTables(core: ZthrEduCore): void {
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS gl_journal (
      journal_id TEXT PRIMARY KEY,
      description TEXT NOT NULL,
      lines_json TEXT NOT NULL,
      total_cents INTEGER NOT NULL,
      posted_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TRIGGER IF NOT EXISTS trg_gl_no_update BEFORE UPDATE ON gl_journal
    BEGIN
      SELECT RAISE(ABORT, 'gl_journal is immutable double-entry; post a reversing entry');
    END;

    CREATE TABLE IF NOT EXISTS software_license (
      license_id TEXT PRIMARY KEY,
      software_name TEXT NOT NULL,
      campus_id TEXT NOT NULL,
      room_type TEXT NOT NULL,
      total_seats INTEGER NOT NULL,
      assigned_seats INTEGER NOT NULL DEFAULT 0
    );
  `);
}

/**
 * Deterministic Double-Entry Posting (Bursar, Grants, Payroll, Departmental Chargebacks):
 * Rejects any unbalanced entry (sum(debits) !== sum(credits)) or negative amounts.
 */
export function postDoubleEntry(
  core: ZthrEduCore,
  ctx: CallerContext,
  description: string,
  lines: readonly JournalLine[]
): { journal_id: string; total_cents: number } {
  initLedgerAndInfraTables(core);
  if (lines.length < 2) throw new Error('Double-entry requires at least 2 journal lines');
  let debits = 0;
  let credits = 0;
  for (const l of lines) {
    if (!Number.isInteger(l.debit_cents) || !Number.isInteger(l.credit_cents) || l.debit_cents < 0 || l.credit_cents < 0) {
      throw new Error('Journal line amounts must be non-negative integer cents');
    }
    debits += l.debit_cents;
    credits += l.credit_cents;
  }
  if (debits === 0 || debits !== credits) {
    throw new Error(`Unbalanced double-entry rejected: debits=${debits} !== credits=${credits}`);
  }

  const journalId = `gl:${randomUUID()}`;
  core.gov
    .prepare(`INSERT INTO gl_journal (journal_id, description, lines_json, total_cents, posted_by, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(journalId, description, JSON.stringify(lines), debits, ctx.user_id, new Date().toISOString());
  core.recordLedger(ctx, 'ledger.double_entry_posted', 'LEDGER', { journal_id: journalId, total_cents: debits, description });
  return { journal_id: journalId, total_cents: debits };
}

/**
 * Deterministic Title IV Return of Funds (R2T4) Oracle:
 * Computes earned vs. unearned percentage (<= 60% earned = pro-rata; > 60% = 100% earned).
 */
export function calculateTitleIvR2t4(args: {
  days_completed: number;
  total_term_days: number;
  title_iv_disbursed_cents: number;
}): { pct_earned: number; earned_cents: number; return_required_cents: number } {
  if (args.total_term_days <= 0 || args.days_completed < 0) throw new Error('Invalid R2T4 term day inputs');
  const rawPct = Math.min(1, args.days_completed / args.total_term_days);
  const pctEarned = rawPct > 0.6 ? 1 : Number(rawPct.toFixed(4));
  const earnedCents = Math.round(args.title_iv_disbursed_cents * pctEarned);
  const returnCents = Math.max(0, args.title_iv_disbursed_cents - earnedCents);
  return { pct_earned: pctEarned, earned_cents: earnedCents, return_required_cents: returnCents };
}

/**
 * Ring 1 Infra — Software Inventory & Seat License Control:
 * Prevents license over-allocation across main & satellite campus labs.
 */
export function allocateSoftwareSeat(
  core: ZthrEduCore,
  ctx: CallerContext,
  licenseId: string,
  seatsRequested = 1
): { allocated: boolean; remaining_seats: number; reason: string } {
  initLedgerAndInfraTables(core);
  const row = core.gov.prepare(`SELECT * FROM software_license WHERE license_id = ?`).get(licenseId) as
    | { license_id: string; software_name: string; total_seats: number; assigned_seats: number }
    | undefined;
  if (!row) return { allocated: false, remaining_seats: 0, reason: `Unknown license ${licenseId}` };
  const remainingBefore = row.total_seats - row.assigned_seats;
  if (seatsRequested <= 0 || seatsRequested > remainingBefore) {
    return {
      allocated: false,
      remaining_seats: remainingBefore,
      reason: `License cap reached for ${row.software_name}: requested ${seatsRequested}, remaining ${remainingBefore}`,
    };
  }
  core.gov.prepare(`UPDATE software_license SET assigned_seats = assigned_seats + ? WHERE license_id = ?`).run(seatsRequested, licenseId);
  core.recordLedger(ctx, 'infra.license_allocated', 'OPS', { license_id: licenseId, seats: seatsRequested });
  return {
    allocated: true,
    remaining_seats: remainingBefore - seatsRequested,
    reason: `Allocated ${seatsRequested} seat(s) of ${row.software_name}.`,
  };
}
