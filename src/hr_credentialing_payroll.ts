import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { initGovernanceAndOrgTables } from './governance_purchasing_exec.ts';
import { postDoubleEntry } from './ledger_infra.ts';

export interface FacultyCredentialCheck {
  faculty_id: string;
  discipline: string;
  highest_degree: 'PhD' | 'MSN' | 'MA' | 'BSN' | 'AAS';
  grad_discipline_credits: number;
  tested_experience_years: number;
}

export function initHrPayrollTables(core: ZthrEduCore): void {
  initGovernanceAndOrgTables(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS payroll_run (
      pay_id TEXT PRIMARY KEY,
      employee_id TEXT NOT NULL,
      pay_period TEXT NOT NULL,
      hours_worked REAL NOT NULL,
      gross_cents INTEGER NOT NULL,
      tax_withheld_cents INTEGER NOT NULL,
      retirement_cents INTEGER NOT NULL,
      net_cents INTEGER NOT NULL,
      journal_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

/**
 * HLC / SACSCOC Faculty Qualification Gate:
 * Requires Masters+ with >=18 graduate credits in discipline, OR technical/clinical tested-experience exception.
 */
export function verifyHlcFacultyCredential(input: FacultyCredentialCheck): { qualified: boolean; pathway: string; reason: string } {
  const mastersPlus = input.highest_degree === 'PhD' || input.highest_degree === 'MSN' || input.highest_degree === 'MA';
  if (mastersPlus && input.grad_discipline_credits >= 18) {
    return {
      qualified: true,
      pathway: 'HLC_ACADEMIC_CREDENTIALS',
      reason: `Qualified (${input.highest_degree} with ${input.grad_discipline_credits} grad credits in ${input.discipline}).`,
    };
  }
  if (input.tested_experience_years >= 5 && (input.highest_degree === 'BSN' || input.highest_degree === 'AAS')) {
    return {
      qualified: true,
      pathway: 'HLC_TESTED_EXPERIENCE',
      reason: `Qualified via HLC Tested Experience (${input.tested_experience_years} yrs clinical/industry + ${input.highest_degree}).`,
    };
  }
  return {
    qualified: false,
    pathway: 'BLOCKED_UNCREDENTIALED',
    reason: `BLOCKED: ${input.faculty_id} lacks >=18 graduate credits in ${input.discipline} and <5 yrs tested experience.`,
  };
}

export function runBiweeklyPayroll(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { employee_id: string; pay_period: string; hours_worked: number; hourly_rate_cents: number; unit_id: string }
) {
  initHrPayrollTables(core);
  if (args.hours_worked <= 0 || args.hourly_rate_cents <= 0) {
    return { processed: false, reason: 'Hours and hourly rate must be > 0.' };
  }
  const gross = Math.round(args.hours_worked * args.hourly_rate_cents);
  const tax = Math.round(gross * 0.18); // Federal/State/FICA composite withholding
  const retirement = Math.round(gross * 0.10); // State public-college retirement (e.g. OPERS/STRS)
  const net = gross - tax - retirement;

  const post = postDoubleEntry(core, ctx, `Payroll ${args.pay_period} for ${args.employee_id}`, [
    { account: `EXP:${args.unit_id}:PAYROLL`, debit_cents: gross, credit_cents: 0, fund: 'GENERAL', campus_id: ctx.campus_id },
    { account: `LIAB:TAX_WITHHOLDING`, debit_cents: 0, credit_cents: tax, fund: 'GENERAL', campus_id: ctx.campus_id },
    { account: `LIAB:RETIREMENT_SYSTEM`, debit_cents: 0, credit_cents: retirement, fund: 'GENERAL', campus_id: ctx.campus_id },
    { account: `CASH:PAYROLL:ACH`, debit_cents: 0, credit_cents: net, fund: 'GENERAL', campus_id: ctx.campus_id },
  ]);

  const payId = `pay:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(
      `INSERT INTO payroll_run (pay_id, employee_id, pay_period, hours_worked, gross_cents, tax_withheld_cents, retirement_cents, net_cents, journal_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(payId, args.employee_id, args.pay_period, args.hours_worked, gross, tax, retirement, net, post.journal_id, new Date().toISOString());

  return { processed: true, pay_id: payId, gross_cents: gross, tax_withheld_cents: tax, retirement_cents: retirement, net_cents: net, journal_id: post.journal_id };
}
