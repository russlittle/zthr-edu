import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { initGovernanceAndOrgTables } from './governance_purchasing_exec.ts';

export function initBoardAndAdvisoryTables(core: ZthrEduCore): void {
  initGovernanceAndOrgTables(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS advisory_recommendation (
      rec_id TEXT PRIMARY KEY,
      program_id TEXT NOT NULL,
      employer_partner TEXT NOT NULL,
      skill_gap TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS public_board_agenda (
      agenda_id TEXT PRIMARY KEY,
      meeting_date TEXT NOT NULL,
      title TEXT NOT NULL,
      fiscal_impact_cents INTEGER NOT NULL,
      vote_result TEXT NOT NULL,
      public_summary TEXT NOT NULL
    );
  `);
}

// Program Advisory Board (Employers & Clinical Partners -> Canon Gap Feed)
export function submitAdvisoryRecommendation(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { program_id: string; employer_partner: string; skill_gap: string }
): { rec_id: string; status: 'queued_for_canon' } {
  initBoardAndAdvisoryTables(core);
  const recId = `adv:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO advisory_recommendation (rec_id, program_id, employer_partner, skill_gap, status, created_at) VALUES (?, ?, ?, ?, 'queued_for_canon', ?)`)
    .run(recId, args.program_id, args.employer_partner, args.skill_gap, new Date().toISOString());
  core.recordLedger(ctx, 'advisory.skill_gap_logged', 'CANON', { rec_id: recId, program_id: args.program_id, employer: args.employer_partner });
  return { rec_id: recId, status: 'queued_for_canon' };
}

// Public BoardDocs Agenda + Voter/Taxpayer ROI Transparency Packet
export function getPublicCommunityAndVoterPortal(core: ZthrEduCore, args?: { avg_out_of_pocket_cents?: number; grad_median_wage_cents?: number; high_school_median_wage_cents?: number }) {
  initBoardAndAdvisoryTables(core);
  const agendas = core.gov.prepare(`SELECT * FROM public_board_agenda ORDER BY meeting_date DESC LIMIT 20`).all();
  const advisory = core.gov.prepare(`SELECT * FROM advisory_recommendation ORDER BY created_at DESC LIMIT 20`).all();
  const budgets = core.gov.prepare(`SELECT COALESCE(SUM(allocated_cents),0) as alloc, COALESCE(SUM(spent_cents),0) as spent FROM dept_budget`).get() as {
    alloc: number;
    spent: number;
  };

  const cost = args?.avg_out_of_pocket_cents ?? 720000; // $7,200 ADN net out-of-pocket
  const gradWage = args?.grad_median_wage_cents ?? 7400000; // $74,000 RN starting median
  const hsWage = args?.high_school_median_wage_cents ?? 3600000; // $36,000
  const wagePremium = Math.max(1, gradWage - hsWage);
  const paybackYears = Number((cost / wagePremium).toFixed(2));

  return {
    schema: 'zthr.edu.community_voter_portal/1',
    taxpayer_roi: {
      net_tuition_out_of_pocket_cents: cost,
      median_graduate_wage_cents: gradWage,
      annual_earnings_premium_cents: wagePremium,
      tuition_payback_years: paybackYears,
      saas_licensing_saved_model: 'Apache-2.0 ($0 commercial ERP/LMS/Advising seat licenses)',
      budget_allocated_cents: budgets.alloc,
      budget_spent_cents: budgets.spent,
    },
    board_docs_agendas: agendas,
    workforce_advisory_feed: advisory,
  };
}
