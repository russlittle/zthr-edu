import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createScheduleSection, listPurchaseOrders, manageStudentHold, queryAuditLedger } from '../src/admin_controls.ts';
import { getCourseModulesAndSubmissions, gradeCourseSubmission, submitCourseAssignment } from '../src/course_content.ts';
import { submitPurchaseOrder } from '../src/governance_purchasing_exec.ts';
import {
  approveSapAppeal,
  computeStopOutRisk,
  get250FeatureManifest,
  issueRegistrationOverride,
  issueTitleIvCreditBalanceRefund,
  rankSelectiveNursingCohort,
  rollForwardTermSchedule,
  runCurriculumImpactAnalysis,
} from '../src/parity_core_ops.ts';
import { ADVISOR_CTX, COMMITTEE_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';
import { disburseStudentAidAward } from '../src/sis_engine.ts';

test('PARITY-250-01: All 250 Factory-locked features + Admin Controls, LMS Content/Grading, Selective Ranking, Roll-Forward, Overrides, SAP Appeal & 14-Day Refund', () => {
  const core = createSeededNursingCollege();

  // 1. Verify all 250 features in Factory-locked manifest
  const manifest = get250FeatureManifest();
  assert.equal(manifest.total_features, 250);
  assert.equal(manifest.features.length, 250);

  // 2. Admin Controls: CRN Builder, Hold Manager, PO Queue, Audit Ledger
  const sec = createScheduleSection(core, COMMITTEE_CTX, {
    crn: '41299',
    term: '2026FA',
    course_code: 'NUR-215',
    section_no: '01',
    title: 'Pediatric Nursing Clinical',
    modality: 'credit',
    instr_method: 'CLI',
    credits: 4,
    contact_hours: 8,
    days_times: 'MW 08:00-12:00',
    room: 'HS-220',
    campus: 'Main Campus',
    instructor: 'Prof. Okafor',
    capacity: 12,
  });
  assert.equal(sec.created, true);
  submitPurchaseOrder(core, FACULTY_CTX, { budget_id: 'BUD-NUR-FY27', unit_id: 'DEPT-NURSING', vendor: 'Laerdal Medical', description: 'Sim-Lab IV Arms', amount_cents: 120000 });
  assert.ok(listPurchaseOrders(core).length >= 1);
  const clr = manageStudentHold(core, ADVISOR_CTX, { student_id: 'stu:1003', action: 'clear', hold_code: 'HOLD_ADV_SAP', reason: 'Advisor plan signed' });
  assert.equal(clr.updated, true);
  assert.equal(clr.holds!.length, 0);
  assert.ok(queryAuditLedger(core, 20).length > 0);

  // 3. Real Course Modules & Student Submission -> Faculty Grading
  const lms = getCourseModulesAndSubmissions(core, 'NUR-201', 'stu:1001');
  assert.equal(lms.modules.length, 3);
  const sub = submitCourseAssignment(core, ADVISOR_CTX, {
    course_id: 'NUR-201',
    module_id: 'mod:nur201-w1',
    student_id: 'stu:1001',
    submission_text: 'CrCl = 28 mL/min -> extend vancomycin dosing interval to q24h and check trough.',
  });
  assert.equal(sub.submitted, true);
  const grd = gradeCourseSubmission(core, FACULTY_CTX, { submission_id: sub.submission_id!, score: 96, feedback: 'Accurate renal adjustment' });
  assert.equal(grd.graded, true);

  // 4. Selective Cohort, Impact Analysis, Term Roll-Forward, Override, Stop-Out Risk, SAP Appeal & 14-Day Refund
  const ranked = rankSelectiveNursingCohort([
    { name: 'Applicant A', prereq_gpa: 3.2, teas_score: 78, in_district: false },
    { name: 'Applicant B', prereq_gpa: 3.8, teas_score: 86, in_district: true },
  ]);
  assert.equal(ranked[0].name, 'Applicant B');
  assert.ok(runCurriculumImpactAnalysis(core, 'NUR-201').affected_sections_count >= 2);
  assert.ok(rollForwardTermSchedule(core, COMMITTEE_CTX, '2026FA', '2027SP').sections_rolled >= 10);
  assert.equal(issueRegistrationOverride(core, ADVISOR_CTX, { student_id: 'stu:1002', crn: '41201', override_type: 'prereq', rationale: 'Dean approval' }).issued, true);
  assert.equal(computeStopOutRisk(core, 'stu:1003').tier, 'HIGH_SUPPORT_NEEDED');
  assert.equal(approveSapAppeal(core, ADVISOR_CTX, 'stu:1003').new_sap_status, 'PROBATION');

  // Disburse excess Pell to Maya Lin ($1300 - $240 = -$1060 credit balance) -> 14-day refund brings balance to $0
  disburseStudentAidAward(core, ADVISOR_CTX, 'aid:1001-pell');
  const ref = issueTitleIvCreditBalanceRefund(core, ADVISOR_CTX, 'stu:1001');
  assert.equal(ref.refunded, true);
  assert.equal(ref.balance_after_cents, 0);
});
