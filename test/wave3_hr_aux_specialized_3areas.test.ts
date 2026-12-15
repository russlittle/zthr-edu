import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateFederalGainfulEmploymentFvt,
  mapHlcAssuranceEvidence,
  matchFoundationScholarships,
  postSgaClubAgencyExpense,
  recordBasicNeedsPantryVisit,
  recordFoundationGiftAndEndowmentPayout,
  verifyNjcaaAthleticEligibility,
} from '../src/cc_missing_areas_ext.ts';
import {
  catalogLibraryMarc21AndIll,
  computeStatePensionAndTaxWithholding,
  evaluateAca1095CLookback,
  reclaimIdleSoftwareSeats,
  scheduleRecurringPmWorkOrder,
  submitBlindAtsApplication,
} from '../src/hr_aux_worldclass_ext.ts';
import { ADVISOR_CTX, COMMITTEE_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';
import {
  applyFoiaRapidReviewRedaction,
  dispatchCampusPoliceCadAndClery,
  recordSbdcCounselingAndCapital,
  settleConsortiumConcurrentEnrollment,
  trackMediaCaptioningSla,
} from '../src/specialized_wave3_ext.ts';

test('WAVE3-UNIT6-7-HR-AUX: Blind ATS, ACA 1095-C, STRS/PERS, Recurring PM, MARC21/ILL & License Reclamation', () => {
  const core = createSeededNursingCollege();

  assert.throws(
    () => submitBlindAtsApplication(core, COMMITTEE_CTX, { requisition_id: 'REQ-1', applicant_alias: 'A1', masked_pii: false, rubric_score: 90 }),
    /Blind Screening Policy/
  );
  const ats = submitBlindAtsApplication(core, COMMITTEE_CTX, { requisition_id: 'REQ-1', applicant_alias: 'A1', masked_pii: true, rubric_score: 90 });
  assert.equal(ats.status, 'COMMITTEE_SHORTLIST_READY');

  const aca = evaluateAca1095CLookback({ adjunct_id: 'fac:adj-1', avg_weekly_hours: 31 });
  assert.equal(aca.aca_1095c_offer_required, true);

  const pay = computeStatePensionAndTaxWithholding({ gross_cents: 300000, pension_system: 'STRS' });
  assert.equal(pay.employee_pension_cents, 42000);

  const pm = scheduleRecurringPmWorkOrder(core, FACULTY_CTX, {
    campus_id: 'MAIN',
    room_id: 'rm-main-sim1',
    asset_tag: 'HVAC-01',
    interval_days: 30,
    summary: 'Filter check',
  });
  assert.equal(pm.interval_days, 30);

  const bib = catalogLibraryMarc21AndIll(core, ADVISOR_CTX, {
    isbn: '978-0-1234',
    title: 'Dosage Math',
    marc_tag_245: '245 10 $a Dosage Math',
    ill_partner_college: 'Sinclair-Partner',
  });
  assert.ok(bib.bib_id.startsWith('bib:'));

  const lic = reclaimIdleSoftwareSeats(core, COMMITTEE_CTX, {
    license_id: 'lic-ati-dosage-nclex-sim-suite',
    software_name: 'ATI Dosage & NCLEX Sim Suite',
    campus_id: 'MAIN',
    room_type: 'SIM_LAB',
    reclaim_count: 6,
  });
  assert.equal(lic.assigned_seats, 80);
});

test('WAVE3-UNIT8-SPECIALIZED: SBDC 641/Capital, Police CAD/Clery, FOIA RapidReview, Media SLA & Consortium', () => {
  const core = createSeededNursingCollege();

  assert.throws(
    () =>
      recordSbdcCounselingAndCapital(core, ADVISOR_CTX, {
        client_alias: 'Shop LLC',
        form_641_signed: false,
        counseling_hours: 2,
        capital_type: 'SBA_7A',
        capital_cents: 100000,
        jobs_created: 2,
      }),
    /Form 641/
  );
  const sbdc = recordSbdcCounselingAndCapital(core, ADVISOR_CTX, {
    client_alias: 'Shop LLC',
    form_641_signed: true,
    counseling_hours: 3,
    capital_type: 'SBA_7A',
    capital_cents: 15000000,
    jobs_created: 4,
  });
  assert.ok(sbdc.sbdc_id.startsWith('sbdc:'));

  const cad = dispatchCampusPoliceCadAndClery(core, COMMITTEE_CTX, {
    unit_id: 'U-1',
    parcel_type: 'ON_CAMPUS',
    offense: 'Safety Escort',
    victim_pii_redacted: true,
  });
  assert.equal(cad.status, 'DISPATCHED_AND_CLERY_LOGGED');

  const foia = applyFoiaRapidReviewRedaction({ request_id: 'FOIA-9', exemption_code: 'FERPA', pii_patterns_found: 8, source_isolated: true });
  assert.equal(foia.release_bundle_ready, true);

  const sla = trackMediaCaptioningSla({ video_id: 'V-1', course_has_ada_student: true, turnaround_hours: 12 });
  assert.equal(sla.sla_met, true);

  const con = settleConsortiumConcurrentEnrollment(core, ADVISOR_CTX, {
    student_id: 'stu:1001',
    home_college: 'ZTHR-MAIN',
    host_college: 'HOST-CC',
    credits: 3,
    aid_transfer_cents: 40500,
  });
  assert.equal(con.status, 'CONSORTIUM_AGREEMENT_SETTLED');
});

test('WAVE3-3AREAS: 2-Yr CC Basic Needs/NJCAA, 501(c)(3) Foundation/Scholarships & IR FVT/HLC', () => {
  const core = createSeededNursingCollege();

  const bnp = recordBasicNeedsPantryVisit(core, ADVISOR_CTX, { anonymous_token: 'ANON-1', item_category: 'FOOD_PANTRY' });
  assert.equal(bnp.dignity_preserved_anonymous, true);

  const njcaa = verifyNjcaaAthleticEligibility(core, { student_id: 'stu:1001', sport: 'Soccer', physical_valid: true });
  assert.equal(njcaa.eligible, false); // stu:1001 has 4 in-progress credits < 12 full-time floor

  const sga = postSgaClubAgencyExpense(core, ADVISOR_CTX, { club_name: 'Nursing Club', amount_cents: 7500, advisor_approved: true });
  assert.ok(sga.journal_id.startsWith('gl:'));

  const fnd = recordFoundationGiftAndEndowmentPayout(core, COMMITTEE_CTX, {
    donor_name: 'Alumni Fund',
    fund_name: 'STEM Endowment',
    gift_cents: 1000000,
    endowment_principal_cents: 20000000,
    spending_rate_pct: 4.5,
  });
  assert.equal(fnd.endowment_spendable_cents, 900000);

  const sch = matchFoundationScholarships({
    student_id: 'stu:1001',
    gpa: 3.8,
    county: 'MONTGOMERY',
    first_gen: true,
    thank_you_submitted: false,
  });
  assert.equal(sch.matched_scholarships.length, 3);
  assert.equal(sch.disbursement_unlocked, false);

  const fvt = evaluateFederalGainfulEmploymentFvt({ median_annual_debt_cents: 400000, median_annual_earnings_cents: 6000000 });
  assert.equal(fvt.passes_federal_fvt_ge, true);

  const hlc = mapHlcAssuranceEvidence(core, COMMITTEE_CTX, {
    criterion_code: '4.B',
    artifact_title: 'NUR-201 Mastery Defense',
    verified_digest: 'sha256:abc',
  });
  assert.ok(hlc.ev_id.startsWith('hlc:'));
});
