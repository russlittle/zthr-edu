import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  evaluateFreshStartPetition,
  fileGovernanceAction,
  getExecutiveBoardPacket,
  getOrgChartAndDirectory,
  submitPurchaseOrder,
} from '../src/governance_purchasing_exec.ts';
import { detectRepeatedProcesses, diagnoseStuckGitWork, generateHookedDocsAndTraining, verifyHookFreshness } from '../src/hooks_and_flow.ts';
import { ADVISOR_CTX, COMMITTEE_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';

test('GOV-01: Departmental Purchasing & Budget Encumbrance, Fresh Start, Shared Governance & Executive Board Packet', () => {
  const core = createSeededNursingCollege();

  // Purchasing: Nursing budget is $25,000 (2,500,000 cents)
  const poOk = submitPurchaseOrder(core, FACULTY_CTX, {
    budget_id: 'BUD-NUR-FY27',
    unit_id: 'DEPT-NURSING',
    vendor: 'Laerdal Medical',
    description: 'Sim-Man IV Arm Replacement Kit',
    amount_cents: 450000,
  });
  assert.equal(poOk.approved, true);
  assert.equal(poOk.available_after_cents, 2050000);

  const poOver = submitPurchaseOrder(core, FACULTY_CTX, {
    budget_id: 'BUD-NUR-FY27',
    unit_id: 'DEPT-NURSING',
    vendor: 'Overbudget Co',
    description: 'Too expensive',
    amount_cents: 3000000,
  });
  assert.equal(poOver.approved, false);

  // Fresh Start (Academic Renewal)
  const fsDenied = evaluateFreshStartPetition(core, ADVISOR_CTX, { student_id: 'stu:1001', years_away: 1, subsequent_credits: 15, subsequent_gpa: 3.1 });
  assert.equal(fsDenied.eligible, false);
  const fsOk = evaluateFreshStartPetition(core, ADVISOR_CTX, { student_id: 'stu:1001', years_away: 3, subsequent_credits: 15, subsequent_gpa: 3.2 });
  assert.equal(fsOk.eligible, true);

  // Faculty Senate, Promotion/Tenure, Ombudsman, Discipline
  const promo = fileGovernanceAction(core, COMMITTEE_CTX, {
    case_type: 'promotion_tenure',
    subject_id: 'fac:keller',
    summary: 'Promotion to Associate Professor',
    quorum_met: true,
  });
  assert.equal(promo.status, 'approved');

  const ombuds = fileGovernanceAction(core, ADVISOR_CTX, {
    case_type: 'arbitration_ombudsman',
    subject_id: 'stu:1002',
    summary: 'Clinical placement schedule appeal',
    quorum_met: false,
  });
  assert.equal(ombuds.status, 'open');

  // Org chart & Executive Board packet
  const org = getOrgChartAndDirectory(core);
  assert.ok(org.units.length >= 3);
  assert.ok(org.positions.length >= 1);

  const board = getExecutiveBoardPacket(core);
  assert.equal(board.schema, 'zthr.edu.executive_board/1');
  assert.equal(board.financial_stewardship.encumbered_cents, 450000);
  assert.equal(board.ledger_integrity.valid, true);
});

test('HOOK-01: Mandatory Doc/Training Hooks reject human edits, fail on stale source, and Flow mines repeated processes + Git unsticking', () => {
  const core = createSeededNursingCollege();

  // Manual human edits to hooked docs/training MUST be rejected (403)
  assert.throws(() => generateHookedDocsAndTraining('canon-nursing', 'v1 spec', 'human'), /403 FORBIDDEN/);

  const hook = generateHookedDocsAndTraining('canon-nursing', 'v1 spec', 'generator');
  assert.equal(verifyHookFreshness(hook, 'v1 spec').fresh, true);

  // Changing source spec without regenerating MUST FAIL the freshness test
  const stale = verifyHookFreshness(hook, 'v2 spec updated clinical hours');
  assert.equal(stale.fresh, false);
  assert.ok(stale.reason.includes('STALE HOOK FAILURE'));

  // Flow process mining detects repeated manual working events
  for (let i = 0; i < 4; i++) {
    core.appendWorking(FACULTY_CTX, 'manual.syllabus_export', { section: `S-${i}` });
  }
  const mined = detectRepeatedProcesses(core, 3);
  assert.ok(mined.some((m) => m.event_type === 'manual.syllabus_export' && m.count === 4));

  // Native Git/Gate unsticking
  const fixDocs = diagnoseStuckGitWork({ branch: 'feat/nur-201', failing_check: 'stale_docs' });
  assert.equal(fixDocs.auto_fixable, true);
  assert.equal(fixDocs.action, 'REGENERATE_HOOKED_DOCS');

  const quorumHold = diagnoseStuckGitWork({ branch: 'feat/relax-std', failing_check: 'tier2_human_quorum' });
  assert.equal(quorumHold.auto_fixable, false);
});
