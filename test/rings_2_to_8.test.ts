import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allocateSoftwareSeat, calculateTitleIvR2t4, postDoubleEntry } from '../src/ledger_infra.ts';
import { triggerSupportEarlyAlert } from '../src/pathway_beacon.ts';
import { bridgeK12OrApprenticeship, issueLearningPassport, publishToOpenCommons, settleConsortiumCrossEnrollment, verifyLearningPassport } from '../src/rings_2_to_5.ts';
import { aggregateObservatoryTelemetry, dispatchCivicReferral, simulatePolicyTwin } from '../src/rings_6_to_8.ts';
import { ADVISOR_CTX, COMMITTEE_CTX, createSeededNursingCollege } from '../src/seed.ts';

test('RING1-LEDGER-INFRA: Double-entry rejects unbalanced lines, Title IV R2T4 oracle & software seat caps', () => {
  const core = createSeededNursingCollege();

  assert.throws(
    () =>
      postDoubleEntry(core, ADVISOR_CTX, 'Bad Entry', [
        { account: 'AR:1', debit_cents: 1000, credit_cents: 0, fund: 'GENERAL', campus_id: 'MAIN' },
        { account: 'REV:1', debit_cents: 0, credit_cents: 900, fund: 'GENERAL', campus_id: 'MAIN' },
      ]),
    /Unbalanced/
  );

  // Title IV >60% rule -> 100% earned
  const over60 = calculateTitleIvR2t4({ days_completed: 65, total_term_days: 100, title_iv_disbursed_cents: 300000 });
  assert.equal(over60.pct_earned, 1);
  assert.equal(over60.return_required_cents, 0);

  // <=60% -> pro-rata return
  const under60 = calculateTitleIvR2t4({ days_completed: 40, total_term_days: 100, title_iv_disbursed_cents: 300000 });
  assert.equal(under60.earned_cents, 120000);
  assert.equal(under60.return_required_cents, 180000);

  // Software license cap (12 total, 2 assigned -> 10 remaining)
  const okAlloc = allocateSoftwareSeat(core, ADVISOR_CTX, 'lic-ehr-sim', 10);
  assert.equal(okAlloc.allocated, true);
  assert.equal(okAlloc.remaining_seats, 0);
  const overAlloc = allocateSoftwareSeat(core, ADVISOR_CTX, 'lic-ehr-sim', 1);
  assert.equal(overAlloc.allocated, false);
});

test('RINGS 2-5: Consortium settlement, K12/Apprenticeship Bridge, Signed Passport & Open Commons gate', () => {
  const core = createSeededNursingCollege();

  const r2 = settleConsortiumCrossEnrollment(core, ADVISOR_CTX, {
    home_college: 'NORTH-CC',
    host_college: 'SOUTH-CC',
    student_id: 'stu:1001',
    course_id: 'NUR-201',
    credits: 4,
    rate_per_credit_cents: 18500,
  });
  assert.equal(r2.settled, true);
  assert.equal(r2.amount_cents, 74000);

  const r3 = bridgeK12OrApprenticeship(core, COMMITTEE_CTX, {
    student_id: 'stu:1001',
    partner_name: 'Miami Valley Hospital',
    partner_type: 'employer_apprenticeship',
    target_course_id: 'NUR-101',
    ojt_hours: 90,
    outcome_verified: true,
  });
  assert.equal(r3.mapped, true);
  assert.equal(r3.credits_articulated, 6);

  const passport = issueLearningPassport(core, ADVISOR_CTX, 'stu:1001', 'secret-key-123');
  assert.equal(verifyLearningPassport(passport, 'secret-key-123'), true);
  assert.equal(verifyLearningPassport({ ...passport, credits_earned: 99 }, 'secret-key-123'), false);

  const commonsFail = publishToOpenCommons(core, COMMITTEE_CTX, 'NUR-201', [
    [4, 1, 2],
    [1, 4, 3],
  ]);
  assert.equal(commonsFail.published, false);

  const commonsOk = publishToOpenCommons(core, COMMITTEE_CTX, 'NUR-201', [
    [4, 4, 4],
    [3, 3, 3],
    [2, 2, 2],
  ]);
  assert.equal(commonsOk.published, true);
});

test('RINGS 6-8: Observatory PII-free telemetry, Policy Twin simulation & Civic referral consent gate', () => {
  const core = createSeededNursingCollege();
  triggerSupportEarlyAlert(core, ADVISOR_CTX, {
    student_id: 'stu:1001',
    campus_id: 'MAIN',
    barrier: 'childcare',
    missed_count: 1,
    observable_signal: 'Missed Lab 1',
  });

  const obs = aggregateObservatoryTelemetry(core);
  assert.equal(obs.pii_stripped, true);
  assert.equal(obs.total_interventions, 1);

  const twin = simulatePolicyTwin(core, {
    additional_evening_sim_sections: 2,
    seats_per_section: 12,
    microgrant_budget_cents: 500000,
    avg_grant_cents: 25000,
  });
  assert.equal(twin.mutated_live_store, false);
  assert.equal(twin.baseline_sim_seats, 22);
  assert.equal(twin.projected_sim_seats, 46);
  assert.equal(twin.estimated_retention_microgrants_funded, 20);

  const noConsent = dispatchCivicReferral({ target_sector: 'workforce_board', barrier_category: 'transport', student_consent_signed: false });
  assert.equal(noConsent.status, 'blocked_missing_consent');

  const consented = dispatchCivicReferral({ target_sector: 'workforce_board', barrier_category: 'transport', student_consent_signed: true });
  assert.equal(consented.status, 'dispatched');
});
