import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluateTransferEquivalency, processDualEnrollmentConsent, submitAdmissionApplication } from '../src/admissions_transfer.ts';
import { advanceReferralStatus, approveCourseSubstitution, createClosedLoopReferral, runWhatIfProgramAudit } from '../src/advising_whatif.ts';
import { createInstallmentPaymentPlan, generate1098TStatement, packageFinancialAidFromIsir } from '../src/finaid_packaging_1098t.ts';
import { ADVISOR_CTX, createSeededNursingCollege } from '../src/seed.ts';

test('CORE-CLUSTERS-01: Admissions/Transfer/Dual-Enroll, What-If/Substitution/Referrals & ISIR/PaymentPlan/1098-T', () => {
  const core = createSeededNursingCollege();

  // Cluster 1: Selective Nursing Admissions, Transfer Equivalency & 4-Party Dual Enrollment
  const selHold = submitAdmissionApplication(core, ADVISOR_CTX, { full_name: 'Sam LowGPA', residency: 'in_district', program_code: 'AAS-NURS', hs_gpa: 2.3 });
  assert.equal(selHold.decision, 'selective_review');
  const admitted = submitAdmissionApplication(core, ADVISOR_CTX, { full_name: 'Avery Brooks', residency: 'in_district', program_code: 'AAS-NURS', hs_gpa: 3.5 });
  assert.equal(admitted.decision, 'admitted');

  const trBad = evaluateTransferEquivalency(core, ADVISOR_CTX, { student_id: admitted.student_id, source_institution: 'Regional State Univ', source_course: 'BIOL-1113', source_grade: 'D' });
  assert.equal(trBad.accepted, false);
  const trOk = evaluateTransferEquivalency(core, ADVISOR_CTX, { student_id: admitted.student_id, source_institution: 'Regional State Univ', source_course: 'BIOL-1113', source_grade: 'B' });
  assert.equal(trOk.accepted, true);
  assert.equal(trOk.target_course_id, 'BIO-151');

  const ccpBlocked = processDualEnrollmentConsent(core, ADVISOR_CTX, { student_id: admitted.student_id, high_school: 'Centerville HS', course_id: 'ENG-101', credits: 3, student_signed: true, parent_signed: false, counselor_signed: true, college_signed: true });
  assert.equal(ccpBlocked.approved, false);
  const ccpOk = processDualEnrollmentConsent(core, ADVISOR_CTX, { student_id: admitted.student_id, high_school: 'Centerville HS', course_id: 'ENG-101', credits: 3, student_signed: true, parent_signed: true, counselor_signed: true, college_signed: true });
  assert.equal(ccpOk.approved, true);

  // Cluster 2: What-If Audit, Substitution & Closed-Loop Referrals
  const wiBefore = runWhatIfProgramAudit(core, 'stu:1002', 'AA-GENED');
  approveCourseSubstitution(core, ADVISOR_CTX, { student_id: 'stu:1002', required_course_id: 'PSY-110', substitute_course_id: 'BIO-151', rationale: 'Honors waiver' });
  const wiAfter = runWhatIfProgramAudit(core, 'stu:1002', 'AA-GENED');
  assert.ok(wiAfter.satisfied > wiBefore.satisfied);

  const ref = createClosedLoopReferral(core, ADVISOR_CTX, 'stu:1001', 'Campus Food Pantry', 'Outreach sent');
  assert.equal(ref.status, 'referred');
  const res = advanceReferralStatus(core, ADVISOR_CTX, ref.referral_id, 'resolved');
  assert.equal(res.status, 'resolved');

  // Cluster 3: ISIR Packaging, Installment Payment Plan & 1098-T
  const pkg = packageFinancialAidFromIsir(core, ADVISOR_CTX, { student_id: 'stu:1001', sai_cents: 150000, residency: 'in_district' });
  assert.ok(pkg.pell_offered_cents > 0);
  assert.ok(pkg.state_grant_cents > 0);

  const pp = createInstallmentPaymentPlan(core, ADVISOR_CTX, 'stu:1001', 4);
  assert.equal(pp.created, true);
  assert.equal(pp.schedule!.length, 4);

  const f1098 = generate1098TStatement(core, 'stu:1001', 2026);
  assert.equal(f1098.form, 'IRS-1098-T');
  assert.ok(f1098.box1_payments_received_cents > 0);
  assert.ok(f1098.box5_scholarships_grants_cents > 0);
});
