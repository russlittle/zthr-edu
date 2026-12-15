import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeCurriculumChangeImpact,
  mapArticulationAndStackablePath,
  runProgramReviewViability,
  tagCourseOerAndTransferModule,
  validateFederalCreditHourRatio,
} from '../src/curriculum_cmt_ext.ts';
import { ADVISOR_CTX, COMMITTEE_CTX, createSeededNursingCollege } from '../src/seed.ts';
import {
  certifyVaGiBillEnrollment,
  checkScheduleTimeAndTravelConflict,
  evaluateMultipleMeasuresPlacement,
  runReverseTransferSweep,
  scoreSelectiveAdmissionCandidate,
  submitAndApproveGradeChange,
  verifySevisCourseLoad,
  verifyTaxDistrictResidency,
} from '../src/sis_worldclass_ext.ts';

test('WAVE1-UNIT1-SIS: Multiple-Measures, Tax-District Residency, VA SCO, SEVIS, Selective Rank, Reverse Transfer, Grade Change & Travel Buffer', () => {
  const core = createSeededNursingCollege();

  const mm = evaluateMultipleMeasuresPlacement(core, ADVISOR_CTX, { student_id: 'stu:1003', hs_gpa: 3.1 });
  assert.equal(mm.math_level, 'college_ready');
  assert.equal(mm.eng_level, 'college_ready');

  const res = verifyTaxDistrictResidency(core, ADVISOR_CTX, {
    student_id: 'stu:1002',
    county: 'MONTGOMERY',
    tax_parcel_id: 'R72-104-08',
    months_in_district: 18,
    in_state: true,
  });
  assert.equal(res.residency, 'in_district');

  const va = certifyVaGiBillEnrollment(core, ADVISOR_CTX, { student_id: 'stu:1001', chapter: 'CH33_POST911', term: '2026FA' });
  assert.equal(va.status, 'CERTIFIED_SCO');
  assert.ok(va.certified_credits >= 0);

  const sevisBad = verifySevisCourseLoad({ sevis_id: 'N009911', total_credits: 12, online_credits: 6 });
  assert.equal(sevisBad.compliant, false);
  const sevisOk = verifySevisCourseLoad({ sevis_id: 'N009911', total_credits: 12, online_credits: 3 });
  assert.equal(sevisOk.compliant, true);

  const rank = scoreSelectiveAdmissionCandidate(core, ADVISOR_CTX, {
    student_id: 'stu:1001',
    program_code: 'AAS-NURS',
    teas_score: 88,
    gpa: 3.8,
    healthcare_hours: 300,
    in_district: true,
  });
  assert.equal(rank.decision, 'ADMIT_COHORT');

  const rev = runReverseTransferSweep(core, ADVISOR_CTX);
  assert.ok(rev.scanned >= 1);

  const row = core.gov.prepare(`SELECT attempt_id FROM sis_transcript LIMIT 1`).get() as { attempt_id: string };
  assert.throws(
    () =>
      submitAndApproveGradeChange(core, COMMITTEE_CTX, {
        attempt_id: row.attempt_id,
        new_grade: 'W',
        reason: 'Retroactive withdrawal',
        dean_approved: true,
        registrar_approved: false,
      }),
    /dual electronic sign-off/
  );
  const gch = submitAndApproveGradeChange(core, COMMITTEE_CTX, {
    attempt_id: row.attempt_id,
    new_grade: 'W',
    reason: 'Retroactive medical withdrawal',
    dean_approved: true,
    registrar_approved: true,
  });
  assert.equal(gch.r2t4_recheck_needed, true);

  const travel = checkScheduleTimeAndTravelConflict({
    section_a: { campus: 'MAIN', days: 'MW', start_min: 540, end_min: 620 },
    section_b: { campus: 'SAT-NORTH', days: 'MW', start_min: 640, end_min: 720 },
  });
  assert.equal(travel.conflict, true);
});

test('WAVE1-UNIT2-CMT: Ripple Impact, 34 CFR 600.2 Credit Hour, 5-Yr Program Review, 2+2 Articulation & OER Tag', () => {
  const core = createSeededNursingCollege();

  const impact = analyzeCurriculumChangeImpact(core, 'NUR-201');
  assert.equal(impact.cpos_aid_impact_warning, true);

  const crBad = validateFederalCreditHourRatio({ credits: 4, lecture_hours_per_week: 2, lab_hours_per_week: 1, clinical_hours_per_week: 0 });
  assert.equal(crBad.compliant, false);
  const crOk = validateFederalCreditHourRatio({ credits: 4, lecture_hours_per_week: 3, lab_hours_per_week: 2, clinical_hours_per_week: 0 });
  assert.equal(crOk.compliant, true);

  const pr = runProgramReviewViability(core, COMMITTEE_CTX, {
    program_code: 'AAS-NURS',
    five_yr_completers: 160,
    instructional_cost_cents: 40000000,
    tuition_rev_cents: 55000000,
    regional_job_placement_pct: 95,
  });
  assert.equal(pr.viability_tier, 'STRONG_GROWTH');

  const art = mapArticulationAndStackablePath(core, COMMITTEE_CTX, {
    cert_code: 'CERT-PN',
    associate_code: 'AAS-NURS',
    university_partner: 'State University',
    bachelor_code: 'BSN-ONLINE',
    credits_transferred: 64,
  });
  assert.equal(art.credits_transferred, 64);

  const tag = tagCourseOerAndTransferModule(core, COMMITTEE_CTX, {
    course_code: 'ENG-101',
    ztc_oer: true,
    state_transfer_tag: 'OT36-TME001',
  });
  assert.equal(tag.ztc_oer, true);
});
