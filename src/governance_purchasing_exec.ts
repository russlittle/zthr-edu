import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { initLedgerAndInfraTables, postDoubleEntry } from './ledger_infra.ts';

export function initGovernanceAndOrgTables(core: ZthrEduCore): void {
  initLedgerAndInfraTables(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS org_unit (
      unit_id TEXT PRIMARY KEY,
      parent_unit_id TEXT,
      unit_type TEXT NOT NULL, -- college | division | department | committee | senate
      name TEXT NOT NULL,
      campus_id TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS org_position (
      position_id TEXT PRIMARY KEY,
      unit_id TEXT NOT NULL,
      title TEXT NOT NULL,
      rank TEXT NOT NULL, -- instructor | assistant_prof | associate_prof | professor | staff | dean
      holder_id TEXT,
      holder_name TEXT,
      fte REAL NOT NULL DEFAULT 1.0
    );

    CREATE TABLE IF NOT EXISTS dept_budget (
      budget_id TEXT PRIMARY KEY,
      unit_id TEXT NOT NULL,
      fiscal_year TEXT NOT NULL,
      allocated_cents INTEGER NOT NULL,
      encumbered_cents INTEGER NOT NULL DEFAULT 0,
      spent_cents INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS purchase_order (
      po_id TEXT PRIMARY KEY,
      unit_id TEXT NOT NULL,
      vendor TEXT NOT NULL,
      description TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      status TEXT NOT NULL, -- encumbered | received_posted | rejected
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS governance_case (
      case_id TEXT PRIMARY KEY,
      case_type TEXT NOT NULL, -- faculty_senate | committee | promotion_tenure | arbitration_ombudsman | discipline | fresh_start
      subject_id TEXT NOT NULL,
      summary TEXT NOT NULL,
      status TEXT NOT NULL, -- open | approved | denied
      created_at TEXT NOT NULL
    );
  `);
}

// 1. Purchasing & Departmental Budget Encumbrance -> Receiving GL Posting
export function submitPurchaseOrder(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { budget_id: string; unit_id: string; vendor: string; description: string; amount_cents: number }
): { approved: boolean; po_id?: string; available_after_cents: number; reason: string } {
  initGovernanceAndOrgTables(core);
  const b = core.gov.prepare(`SELECT * FROM dept_budget WHERE budget_id = ?`).get(args.budget_id) as
    | { budget_id: string; allocated_cents: number; encumbered_cents: number; spent_cents: number }
    | undefined;
  if (!b) return { approved: false, available_after_cents: 0, reason: `Unknown budget ${args.budget_id}` };

  const available = b.allocated_cents - b.encumbered_cents - b.spent_cents;
  if (args.amount_cents <= 0 || args.amount_cents > available) {
    return {
      approved: false,
      available_after_cents: available,
      reason: `Insufficient department budget: requested ${args.amount_cents}¢, available ${available}¢`,
    };
  }

  const poId = `po:${randomUUID()}`;
  core.gov.prepare(`UPDATE dept_budget SET encumbered_cents = encumbered_cents + ? WHERE budget_id = ?`).run(args.amount_cents, args.budget_id);
  core.gov
    .prepare(`INSERT INTO purchase_order (po_id, unit_id, vendor, description, amount_cents, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(poId, args.unit_id, args.vendor, args.description, args.amount_cents, 'encumbered', new Date().toISOString());

  postDoubleEntry(core, ctx, `PO ${poId} (${args.vendor})`, [
    { account: `ENC:${args.unit_id}:PURCHASING`, debit_cents: args.amount_cents, credit_cents: 0, fund: 'GENERAL', campus_id: ctx.campus_id },
    { account: `RES:ENCUMBRANCE:${args.unit_id}`, debit_cents: 0, credit_cents: args.amount_cents, fund: 'GENERAL', campus_id: ctx.campus_id },
  ]);

  return {
    approved: true,
    po_id: poId,
    available_after_cents: available - args.amount_cents,
    reason: `PO ${poId} encumbered cleanly.`,
  };
}

// 2. Fresh Start (Academic Renewal): Deterministic policy check preserving immutable transcript history
export function evaluateFreshStartPetition(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; years_away: number; subsequent_credits: number; subsequent_gpa: number }
): { eligible: boolean; case_id: string; reason: string } {
  initGovernanceAndOrgTables(core);
  const eligible = args.years_away >= 2 && args.subsequent_credits >= 12 && args.subsequent_gpa >= 2.0;
  const caseId = `gov:${randomUUID()}`;
  const status = eligible ? 'approved' : 'denied';
  const reason = eligible
    ? 'Fresh Start approved: prior non-passing grades masked from GPA while preserving immutable transcript audit record.'
    : 'Fresh Start denied: requires >= 2 years away, >= 12 subsequent credits, and >= 2.0 subsequent GPA.';

  core.gov
    .prepare(`INSERT INTO governance_case (case_id, case_type, subject_id, summary, status, created_at) VALUES (?, 'fresh_start', ?, ?, ?, ?)`)
    .run(caseId, args.student_id, reason, status, new Date().toISOString());
  core.recordLedger(ctx, 'governance.fresh_start_ruled', 'FERPA', { case_id: caseId, student_id: args.student_id, eligible });
  return { eligible, case_id: caseId, reason };
}

// 3. Shared Governance, Faculty Senate, Promotion/Rank, Ombudsman & Discipline
export function fileGovernanceAction(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    case_type: 'faculty_senate' | 'committee' | 'promotion_tenure' | 'arbitration_ombudsman' | 'discipline';
    subject_id: string;
    summary: string;
    quorum_met: boolean;
  }
): { case_id: string; status: 'approved' | 'open' } {
  initGovernanceAndOrgTables(core);
  const caseId = `gov:${randomUUID()}`;
  const status = args.quorum_met ? 'approved' : 'open';
  core.gov
    .prepare(`INSERT INTO governance_case (case_id, case_type, subject_id, summary, status, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(caseId, args.case_type, args.subject_id, args.summary, status, new Date().toISOString());
  core.recordLedger(ctx, `governance.${args.case_type}`, 'CANON', { case_id: caseId, status, subject_id: args.subject_id });
  return { case_id: caseId, status };
}

// 4. Org Chart, Directory & Intranet
export function getOrgChartAndDirectory(core: ZthrEduCore) {
  initGovernanceAndOrgTables(core);
  const units = core.gov.prepare(`SELECT * FROM org_unit ORDER BY unit_type, name`).all();
  const positions = core.gov.prepare(`SELECT * FROM org_position ORDER BY unit_id, rank`).all();
  return { units, positions };
}

// 5. Executive & Board of Trustees Packet
export function getExecutiveBoardPacket(core: ZthrEduCore) {
  initGovernanceAndOrgTables(core);
  const budgets = core.gov.prepare(`SELECT * FROM dept_budget`).all() as {
    allocated_cents: number;
    encumbered_cents: number;
    spent_cents: number;
  }[];
  const allocated = budgets.reduce((s, b) => s + b.allocated_cents, 0);
  const encumbered = budgets.reduce((s, b) => s + b.encumbered_cents, 0);
  const spent = budgets.reduce((s, b) => s + b.spent_cents, 0);

  const students = (core.gov.prepare(`SELECT COUNT(*) as c FROM student`).get() as { c: number }).c;
  const actionPlans = (core.work.prepare(`SELECT COUNT(*) as c FROM action_plan`).get() as { c: number }).c;
  const govCases = (core.gov.prepare(`SELECT COUNT(*) as c FROM governance_case`).get() as { c: number }).c;
  const ledger = core.verifyLedgerIntegrity();

  return {
    schema: 'zthr.edu.executive_board/1',
    generated_at: new Date().toISOString(),
    financial_stewardship: {
      allocated_cents: allocated,
      encumbered_cents: encumbered,
      spent_cents: spent,
      available_cents: allocated - encumbered - spent,
      saas_license_elimination_model: 'Apache-2.0 Zero Enterprise SaaS Seat Fees',
    },
    student_and_academic_health: {
      enrolled_students: students,
      beacon_action_plans_active: actionPlans,
      governance_cases_tracked: govCases,
    },
    ledger_integrity: ledger,
  };
}
