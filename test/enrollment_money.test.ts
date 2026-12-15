import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyPaymentOrAid, awardCeuCompletion, enrollLearnerAnyModality, getStudentBursarBalance } from '../src/enrollment_money.ts';
import { ADVISOR_CTX, createSeededNursingCollege } from '../src/seed.ts';

test('MONEY-01: Unified Enrollment (Credit, Continuing Ed, CEU, Workforce) + Pell SAP Gate + Card/Sponsor Payments', () => {
  const core = createSeededNursingCollege();

  // Seeded Maya Lin (stu:1001) starts with Credit + CEU enrollments and $240 open balance after $500 Pell + $250 Sponsor
  const seeded = getStudentBursarBalance(core, 'stu:1001');
  assert.equal(seeded.balance_cents, 24000);
  assert.equal(seeded.enrollments.length, 2);

  // 1. Enroll stu:1002 from $0 in Credit NUR-201 ($740) and Continuing Ed CEU ($250)
  const cr = enrollLearnerAnyModality(core, ADVISOR_CTX, {
    student_id: 'stu:1002',
    offering_code: 'NUR-201',
    offering_title: 'Clinical Pharmacology',
    modality: 'credit',
    campus_id: 'MAIN',
    credits: 4,
    tuition_cents: 74000,
  });
  assert.equal(cr.balance_cents, 74000);

  const ceu = enrollLearnerAnyModality(core, ADVISOR_CTX, {
    student_id: 'stu:1002',
    offering_code: 'CE-IV-20',
    offering_title: 'IV Therapy & Smart-Pump Certification',
    modality: 'ceu_clock_hour',
    campus_id: 'SAT-NORTH',
    contact_hours: 20,
    tuition_cents: 25000,
  });
  assert.equal(ceu.ceu_potential, 2.0);
  assert.equal(ceu.balance_cents, 99000);

  const ceuDone = awardCeuCompletion(core, ADVISOR_CTX, ceu.enrollment_id);
  assert.equal(ceuDone.ceu_awarded, 2.0);

  // 2. Pell blocked when SAP is SUSPENSION (>600% LEU or prior suspension)
  const pellBlocked = applyPaymentOrAid(core, ADVISOR_CTX, {
    student_id: 'stu:1002',
    source: 'pell_title_iv',
    amount_cents: 50000,
    sap_check: { gpa: 1.5, attempted_credits: 95, earned_credits: 40, pell_leu_pct: 600, prior_status: 'SUSPENSION' },
  });
  assert.equal(pellBlocked.applied, false);

  // 3. Valid Pell ($500) + Workforce Sponsor ($250) + Card/ACH ($240) -> $0 balance
  assert.equal(applyPaymentOrAid(core, ADVISOR_CTX, { student_id: 'stu:1002', source: 'pell_title_iv', amount_cents: 50000 }).applied, true);
  assert.equal(applyPaymentOrAid(core, ADVISOR_CTX, { student_id: 'stu:1002', source: 'workforce_sponsor', amount_cents: 25000 }).applied, true);
  const paid = applyPaymentOrAid(core, ADVISOR_CTX, { student_id: 'stu:1002', source: 'tuition_card_ach', amount_cents: 24000 });
  assert.equal(paid.applied, true);
  assert.equal(paid.balance_after_cents, 0);

  const ledger = core.verifyLedgerIntegrity();
  assert.equal(ledger.valid, true);
  assert.equal(getStudentBursarBalance(core, 'stu:1002').enrollments.length, 2);
});
