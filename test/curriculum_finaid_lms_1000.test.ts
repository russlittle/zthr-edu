import assert from 'node:assert/strict';
import { test } from 'node:test';
import { proposeCurriculumAction, ratifyCurriculumProposal } from '../src/curriculum_engine.ts';
import { evaluateCposEligibility, ingestIsirRecord, originateDirectLoanAndCheckG5 } from '../src/finaid_engine_ext.ts';
import { recordQrAttendanceAndSyncLda, scoreDosageQuizAndAdaptivePath } from '../src/lms_engine_ext.ts';
import { ADVISOR_CTX, COMMITTEE_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';

test('SUITE-1000-01: Curriculum DAG/Quorum/Propagation, FinAid ISIR/CPoS/DirectLoan-G5 & LMS Adaptive Mastery/Psychometrics/LDA Sync', () => {
  const core = createSeededNursingCollege();

  // 1. Curriculum Management (Upstream Driver)
  const loopBlock = proposeCurriculumAction(core, COMMITTEE_CTX, {
    course_code: 'BIO-151',
    title: 'Circular Cycle Test',
    credits: 4,
    prereq_code: 'NUR-201', // NUR-201 -> NUR-101 -> BIO-151
    bloom_level: 'Analyze',
  });
  assert.equal(loopBlock.docketed, false);

  const prop = proposeCurriculumAction(core, COMMITTEE_CTX, {
    course_code: 'NUR-230',
    title: 'Maternal & Newborn Nursing',
    credits: 4,
    prereq_code: 'NUR-101',
    bloom_level: 'Evaluate',
  });
  assert.equal(prop.docketed, true);

  const badVote = ratifyCurriculumProposal(core, COMMITTEE_CTX, { proposal_id: prop.proposal_id!, votes_for: 1, votes_against: 3 });
  assert.equal(badVote.ratified, false);

  // Re-propose and ratify with 4-1 quorum -> auto-propagates CRN to sis_section
  const prop2 = proposeCurriculumAction(core, COMMITTEE_CTX, {
    course_code: 'NUR-230',
    title: 'Maternal & Newborn Nursing',
    credits: 4,
    prereq_code: 'NUR-101',
    bloom_level: 'Evaluate',
  });
  const goodVote = ratifyCurriculumProposal(core, COMMITTEE_CTX, { proposal_id: prop2.proposal_id!, votes_for: 4, votes_against: 1 });
  assert.equal(goodVote.ratified, true);
  assert.ok(goodVote.propagated_crn);

  // 2. Financial Aid (ISIR Verification Gate, CPoS, Direct Loan + COD/G5)
  ingestIsirRecord(core, ADVISOR_CTX, { student_id: 'stu:1001', sai_cents: 120000, verification_group: 'V1' });
  const loanBlocked = originateDirectLoanAndCheckG5(core, ADVISOR_CTX, { student_id: 'stu:1001', loan_type: 'subsidized', amount_cents: 350000, grade_level: 2 });
  assert.equal(loanBlocked.originated, false);

  ingestIsirRecord(core, ADVISOR_CTX, { student_id: 'stu:1001', sai_cents: 120000, verification_group: 'NONE' });
  const cpos = evaluateCposEligibility(core, 'stu:1001');
  assert.ok(cpos.eligible_credits >= 4);
  const loanOk = originateDirectLoanAndCheckG5(core, ADVISOR_CTX, { student_id: 'stu:1001', loan_type: 'subsidized', amount_cents: 350000, grade_level: 2 });
  assert.equal(loanOk.originated, true);
  assert.equal(loanOk.cod_g5_variance_cents, 0);

  // 3. LMS Adaptive Mastery, Psychometrics & QR Attendance -> SIS LDA Sync
  const lowQuiz = scoreDosageQuizAndAdaptivePath(core, FACULTY_CTX, { course_id: 'NUR-201', student_id: 'stu:1001', correct_items: [true, false, true, false] });
  assert.equal(lowQuiz.passed, false);
  assert.ok(lowQuiz.remediation_micro_lesson);
  assert.equal(lowQuiz.early_alert_triggered, true);

  const highQuiz = scoreDosageQuizAndAdaptivePath(core, FACULTY_CTX, { course_id: 'NUR-201', student_id: 'stu:1001', correct_items: [true, true, true, true] });
  assert.equal(highQuiz.passed, true);
  assert.equal(highQuiz.item_p_values.length, 4);

  const att = recordQrAttendanceAndSyncLda(core, FACULTY_CTX, { crn: '41201', student_id: 'stu:1001', session_date: '2026-12-15', present: true });
  assert.equal(att.lda_synced_to_sis, true);
});
