import assert from 'node:assert/strict';
import test from 'node:test';
import {
  findStopOutReengagementCandidates,
  matchStudentToApprenticeship,
  recordCompartmentedCaseNote,
  sendTwoWayStudentSmsNudge,
} from '../src/advising_career_ext.ts';
import {
  calculateFafsaSimplificationPell,
  computeGasbFundTrialBalance,
  generateCodXmlBatch,
  processFwsPayrollSplit,
  verifyVendorW9AndSamCompliance,
} from '../src/finaid_gasb_ext.ts';
import {
  applyAdaQuizMultiplier,
  checkWcagUploadAccessibility,
  computeExamPsychometricsKr20,
  propagateBlueprintShellUpdate,
  registerLti13Tool,
} from '../src/lms_worldclass_ext.ts';
import { ADVISOR_CTX, COMMITTEE_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';

test('WAVE2-UNIT3-LMS: LTI 1.3, WCAG 2.1 AA gate, ADA 1.5x timer, Blueprint Sync & KR-20', () => {
  const core = createSeededNursingCollege();

  const lti = registerLti13Tool(core, FACULTY_CTX, {
    tool_name: 'ATI Dosage Lab',
    target_link_uri: 'https://lti.atitesting.com/launch',
    course_id: 'NUR-201',
  });
  assert.ok(lti.deployment_id.startsWith('lti:'));

  const badWcag = checkWcagUploadAccessibility({
    asset_name: 'Scan.pdf',
    has_alt_text: false,
    has_captions: true,
    contrast_ratio: 3.1,
    tagged_pdf: false,
  });
  assert.equal(badWcag.wcag_21_aa_passed, false);
  assert.equal(badWcag.issues.length, 3);

  const ada = applyAdaQuizMultiplier(core, ADVISOR_CTX, {
    student_id: 'stu:1001',
    multiplier: 1.5,
    base_minutes: 60,
    approved_by_sas: 'SAS-Office',
  });
  assert.equal(ada.effective_minutes, 90);

  const bp = propagateBlueprintShellUpdate(core, COMMITTEE_CTX, {
    master_course_id: 'NUR-201-MASTER',
    target_sections: ['NUR-201-01', 'NUR-201-02'],
    change_summary: 'Updated rubric anchor',
  });
  assert.equal(bp.sections_updated, 2);

  const kr = computeExamPsychometricsKr20([
    [1, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 1, 0, 0],
    [0, 0, 0, 0],
  ]);
  assert.ok(kr.kr20_reliability > 0.7);
});

test('WAVE2-UNIT4-FINAID-GASB: FAFSA Simplification Pell, COD XML, FWS 75/25 Split, GASB Trial Balance & SAM.gov Block', () => {
  const core = createSeededNursingCollege();

  const pell = calculateFafsaSimplificationPell({ max_pell_cents: 739500, sai_cents: 150000, enrolled_credits: 9 });
  assert.equal(pell.enrollment_intensity_pct, 75);
  assert.ok(pell.term_disbursable_pell_cents > 0);

  const cod = generateCodXmlBatch(core, ADVISOR_CTX, { student_ids: ['stu:1001', 'stu:1002'] });
  assert.ok(cod.xml_preview.includes('<COD:CommonRecord'));

  const fws = processFwsPayrollSplit(core, ADVISOR_CTX, { student_id: 'stu:1001', gross_cents: 40000, is_community_service: true });
  assert.equal(fws.federal_share_cents, 30000);
  assert.equal(fws.inst_share_cents, 10000);

  const tb = computeGasbFundTrialBalance(core);
  let totalDebits = 0;
  let totalCredits = 0;
  for (const fund of Object.values(tb.funds)) {
    totalDebits += fund.debits_cents;
    totalCredits += fund.credits_cents;
  }
  assert.equal(totalDebits, totalCredits);
  assert.ok(tb.funds['TITLE_IV'] && tb.funds['GENERAL'] && tb.funds['AUXILIARY']);

  assert.throws(
    () => verifyVendorW9AndSamCompliance(core, COMMITTEE_CTX, { vendor_id: 'VND-BAD', tin_masked: '***-**-1111', sam_excluded: true }),
    /SAM\.gov debarment block/
  );
});

test('WAVE2-UNIT5-ADVISING-CAREER: SMS Opt-In Guard, Compartment RBAC Wall, Stop-Outs & Apprenticeship Match', () => {
  const core = createSeededNursingCollege();

  assert.throws(
    () => sendTwoWayStudentSmsNudge(core, ADVISOR_CTX, { student_id: 'stu:1003', campaign: 'Nudge', message_body: 'Hi', opted_in: false }),
    /SMS opt-in required/
  );
  const sms = sendTwoWayStudentSmsNudge(core, ADVISOR_CTX, { student_id: 'stu:1003', campaign: 'Nudge', message_body: 'Hi', opted_in: true });
  assert.equal(sms.status, 'DELIVERED');

  assert.throws(
    () => recordCompartmentedCaseNote(core, FACULTY_CTX, { student_id: 'stu:1003', compartment: 'COUNSELING_CONFIDENTIAL', note_text: 'Private' }),
    /RBAC compartment wall/
  );

  const stopOuts = findStopOutReengagementCandidates(core);
  assert.ok(stopOuts.length >= 1);

  const match = matchStudentToApprenticeship(core, ADVISOR_CTX, {
    student_id: 'stu:1001',
    program_code: 'AAS-NURS',
    employer_name: 'Kettering Health',
    wage_cents_hr: 2700,
  });
  assert.ok(match.match_id.startsWith('job:'));
});
