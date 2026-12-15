import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { getPlatformGlassBoxSnapshot, recordAdoptionProgress } from './product_enablement.ts';
import { PERSONAS_100, PRODUCT_GUIDE, reprocessFactoryLayoutFromPersonas } from './personas_100.ts';
import { getTestingAndFeedsSnapshot, recordTestScore, resolveQuarantinedFeedRecord, syncExternalFeed, type ExamFamily } from './testing_and_feeds.ts';
import { getSystemAdminSnapshot, rotateConnectorSecret, updateCutScoreRule, updateInstitutionConfig, updateRolePolicy } from './system_admin.ts';
import { computeKrippendorffAlpha, evaluateGenericCpl, getThreeCourseVariants, runStudentCompanion } from './bench.ts';
import { generateCatalogFromCanon, getCanonCourses, validateConstructiveAlignment, type BloomCognitive } from './canon.ts';
import { getPublicCommunityAndVoterPortal } from './boards_community.ts';
import { applyPaymentOrAid, enrollLearnerAnyModality, getStudentBursarBalance, type EnrollmentModality, type PaymentSource } from './enrollment_money.ts';
import { buildCredentialDefenseDossier, recordBlindRaterVerdict, submitLearningArtifact } from './evidence_defense.ts';
import { getExecutiveBoardPacket, getOrgChartAndDirectory, submitPurchaseOrder } from './governance_purchasing_exec.ts';
import { generateHookedDocsAndTraining, verifyHookFreshness } from './hooks_and_flow.ts';
import { auditPathwayPlan, scheduleSectionToFacility, triggerSupportEarlyAlert } from './pathway_beacon.ts';
import { generateAccreditationAndStatutoryPacket } from './pulse.ts';
import { evaluateAcademicRecord, evaluateTitleIvSap, settleThreeWayMatchInvoice, type CourseAttempt } from './registrar_finaid.ts';
import { issueLearningPassport } from './rings_2_to_5.ts';
import { aggregateObservatoryTelemetry, simulatePolicyTwin } from './rings_6_to_8.ts';
import { ADVISOR_CTX, COMMITTEE_CTX, createSeededNursingCollege, FACULTY_CTX } from './seed.ts';
import { evaluateFacultyUnionLoad } from './union_flac.ts';
import { createWorkTask, getPortfolioSummary, transitionWorkTask, type WorkStatus } from './work_engine.ts';
import { getWorkforceSummary } from './workforce.ts';
import { evaluateEmployeeLeave, evaluateStudentLeave, getIntentStudioLockStatus, type EmployeeLeaveType, type StudentLeaveType } from './leave_timeoff.ts';
import { verifyClinicalRotationPlacement } from './clinicals_scheduling_testing.ts';
import { calculateTitleIvR2t4 } from './ledger_infra.ts';
import { measureCollegeHealth } from './measure.ts';
import {
  disburseStudentAidAward,
  dropStudentByCrn,
  getSectionRoster,
  getSisSchedule,
  getSisStudentRecord,
  getSisStudents,
  postSectionGrade,
  registerStudentByCrn,
  type ResidencyCode,
} from './sis_engine.ts';
import { evaluateTransferEquivalency, processDualEnrollmentConsent, submitAdmissionApplication } from './admissions_transfer.ts';
import { advanceReferralStatus, approveCourseSubstitution, createClosedLoopReferral, listStudentReferrals, runWhatIfProgramAudit } from './advising_whatif.ts';
import { createInstallmentPaymentPlan, generate1098TStatement, packageFinancialAidFromIsir } from './finaid_packaging_1098t.ts';
import { runBiweeklyPayroll, verifyHlcFacultyCredential, type FacultyCredentialCheck } from './hr_credentialing_payroll.ts';
import { evaluateStandingAndConferral, generateNscVerificationExport, postDepartmentalChargeback, runCensusNonAttendancePurge } from './registrar_census_graduation.ts';
import { createScheduleSection, listPurchaseOrders, manageStudentHold, queryAuditLedger } from './admin_controls.ts';
import { getCourseModulesAndSubmissions, gradeCourseSubmission, submitCourseAssignment } from './course_content.ts';
import { listCurriculumProposals, proposeCurriculumAction, ratifyCurriculumProposal } from './curriculum_engine.ts';
import { evaluateCposEligibility, ingestIsirRecord, originateDirectLoanAndCheckG5 } from './finaid_engine_ext.ts';
import { recordQrAttendanceAndSyncLda, scoreDosageQuizAndAdaptivePath } from './lms_engine_ext.ts';
import {
  assignAndCloseWorkOrder,
  checkoutLibraryItem,
  createWorkOrder,
  getCampusAuxSnapshot,
  processBookstorePurchaseOrOptOut,
  registerOrAllocateLicenseSeat,
  returnOrFineToBursar,
  submitPrintJobAndChargeback,
} from './campus_aux_ops.ts';
import {
  bookAndSettleClinicAppointment,
  checkInChildcareWithRatioGuard,
  deleteDirectoryEntry,
  getSpecializedOpsSnapshot,
  issueBoxOfficeTicket,
  logAcademySkillHours,
  logFoiaOrCleryEvent,
  recordAbeNrsAssessment,
  upsertDirectoryEntry,
  upsertOrToggleSupportResource,
} from './specialized_college_ops.ts';
import { generateAndVerifyComplianceHooks, getComplianceHookStatus } from './ipeds_compliance_hooks.ts';
import {
  certifyVaGiBillEnrollment,
  checkScheduleTimeAndTravelConflict,
  evaluateMultipleMeasuresPlacement,
  runReverseTransferSweep,
  scoreSelectiveAdmissionCandidate,
  submitAndApproveGradeChange,
  verifySevisCourseLoad,
  verifyTaxDistrictResidency,
} from './sis_worldclass_ext.ts';
import {
  analyzeCurriculumChangeImpact,
  mapArticulationAndStackablePath,
  runProgramReviewViability,
  tagCourseOerAndTransferModule,
  validateFederalCreditHourRatio,
} from './curriculum_cmt_ext.ts';
import {
  applyAdaQuizMultiplier,
  checkWcagUploadAccessibility,
  computeExamPsychometricsKr20,
  propagateBlueprintShellUpdate,
  registerLti13Tool,
} from './lms_worldclass_ext.ts';
import {
  calculateFafsaSimplificationPell,
  computeGasbFundTrialBalance,
  generateCodXmlBatch,
  processFwsPayrollSplit,
  verifyVendorW9AndSamCompliance,
} from './finaid_gasb_ext.ts';
import {
  findStopOutReengagementCandidates,
  matchStudentToApprenticeship,
  recordCompartmentedCaseNote,
  sendTwoWayStudentSmsNudge,
} from './advising_career_ext.ts';
import {
  catalogLibraryMarc21AndIll,
  computeStatePensionAndTaxWithholding,
  evaluateAca1095CLookback,
  reclaimIdleSoftwareSeats,
  scheduleRecurringPmWorkOrder,
  submitBlindAtsApplication,
} from './hr_aux_worldclass_ext.ts';
import {
  applyFoiaRapidReviewRedaction,
  dispatchCampusPoliceCadAndClery,
  recordSbdcCounselingAndCapital,
  settleConsortiumConcurrentEnrollment,
  trackMediaCaptioningSla,
} from './specialized_wave3_ext.ts';
import {
  evaluateFederalGainfulEmploymentFvt,
  mapHlcAssuranceEvidence,
  matchFoundationScholarships,
  postSgaClubAgencyExpense,
  recordBasicNeedsPantryVisit,
  recordFoundationGiftAndEndowmentPayout,
  verifyNjcaaAthleticEligibility,
} from './cc_missing_areas_ext.ts';
import { generateAndVerifySystemDocsAndTraining, getSystemDocsTrainingStatus } from './docs_training_engine.ts';
import {
  runCurriculumToClassroomToBookstoreFlow,
  runFacilityIssueToGlToBoardFlow,
  runStudentEnrollmentToAidToClassroomFlow,
} from './cohesive_workflows.ts';
import { getBannerWorkdayLaunchpad, getUnifiedCollegeSpineSnapshot } from './spine.ts';
import {
  awardFoundationScholarshipToStudent,
  bookFacilityRoomSlot,
  exportIpedsCsvBundle,
  getWave4OperationsSnapshot,
  resolvePoliceCadIncident,
  restockOrDispensePantryItem,
} from './wave4_full_depth.ts';
import {
  approveSapAppeal,
  computeStopOutRisk,
  get250FeatureManifest,
  issueRegistrationOverride,
  issueTitleIvCreditBalanceRefund,
  rollForwardTermSchedule,
  runCurriculumImpactAnalysis,
} from './parity_core_ops.ts';
import { HTML } from './ui.ts';

const core = createSeededNursingCollege(
  process.env['ZTHR_EDU_DATA_DIR'] ? `${process.env['ZTHR_EDU_DATA_DIR']}/governing.db` : ':memory:',
  process.env['ZTHR_EDU_DATA_DIR'] ? `${process.env['ZTHR_EDU_DATA_DIR']}/working.db` : ':memory:'
);
const SAMPLE_IRR_MATRIX = [
  [4, 4, 4],
  [3, 3, 3],
  [2, 2, 2],
  [4, 3, 4],
] as const;

let PERSONAS_DATA: { personas: Array<Record<string, unknown>> } = { personas: [] };
try {
  PERSONAS_DATA = JSON.parse(readFileSync(new URL('../intent/PERSONAS_AND_INTENTS.json', import.meta.url), 'utf8')) as {
    personas: Array<Record<string, unknown>>;
  };
} catch {
  PERSONAS_DATA = { personas: [] };
}

// UI HTML served from ./ui.ts

export function createEduServer(port = Number(process.env['PORT'] || 3080)) {
  const srv = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const json = (status: number, data: unknown) =>
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(data));
    try {

    if (url.pathname === '/' || url.pathname === '/index.html') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(HTML);
      return;
    }
    if (url.pathname === '/health') return json(200, { status: 'ok', ledger: core.verifyLedgerIntegrity() });
    if (url.pathname === '/api/personas') return json(200, PERSONAS_DATA);
    if (url.pathname === '/api/intent/lock') return json(200, getIntentStudioLockStatus());
    if (url.pathname === '/api/measure') return json(200, measureCollegeHealth(core, SAMPLE_IRR_MATRIX));
    if (url.pathname === '/api/sis/students') return json(200, { students: getSisStudents(core) });
    if (url.pathname === '/api/sis/student') {
      const rec = getSisStudentRecord(core, url.searchParams.get('student') || 'stu:1001');
      return rec ? json(200, rec) : json(404, { error: 'Student not found' });
    }
    if (url.pathname === '/api/sis/schedule') {
      return json(200, { sections: getSisSchedule(core, url.searchParams.get('q') || '', url.searchParams.get('modality') || 'all') });
    }
    if (url.pathname === '/api/sis/roster') {
      return json(200, getSectionRoster(core, url.searchParams.get('crn') || '41201'));
    }
    if (url.pathname === '/api/advising/whatif') {
      return json(200, runWhatIfProgramAudit(core, url.searchParams.get('student') || 'stu:1001', url.searchParams.get('program') || 'AA-GENED'));
    }
    if (req.method === 'GET' && url.pathname === '/api/advising/referrals') {
      return json(200, { referrals: listStudentReferrals(core, url.searchParams.get('student') || 'stu:1001') });
    }
    if (url.pathname === '/api/bursar/1098t') {
      return json(200, generate1098TStatement(core, url.searchParams.get('student') || 'stu:1001'));
    }
    if (url.pathname === '/api/registrar/nsc') {
      return json(200, { records: generateNscVerificationExport(core, url.searchParams.get('term') || '2026FA') });
    }
    if (url.pathname === '/api/admin/pos') return json(200, { purchase_orders: listPurchaseOrders(core) });
    if (url.pathname === '/api/admin/ledger') return json(200, { entries: queryAuditLedger(core, 40) });
    if (url.pathname === '/api/lms/course') {
      return json(200, getCourseModulesAndSubmissions(core, url.searchParams.get('course') || 'NUR-201', url.searchParams.get('student') || undefined));
    }
    if (url.pathname === '/api/parity/250') return json(200, get250FeatureManifest());
    if (url.pathname === '/api/advising/risk') return json(200, computeStopOutRisk(core, url.searchParams.get('student') || 'stu:1001'));
    if (url.pathname === '/api/canon/impact') return json(200, runCurriculumImpactAnalysis(core, url.searchParams.get('course') || 'NUR-201'));
    if (url.pathname === '/api/curriculum/proposals') return json(200, { proposals: listCurriculumProposals(core) });
    if (url.pathname === '/api/finaid/cpos') return json(200, evaluateCposEligibility(core, url.searchParams.get('student') || 'stu:1001'));
    if (url.pathname === '/api/work/portfolio') return json(200, getPortfolioSummary(core));
    if (url.pathname === '/api/canon/catalog') return json(200, generateCatalogFromCanon(core));
    if (url.pathname === '/api/evidence/defense') {
      return json(200, buildCredentialDefenseDossier(core, url.searchParams.get('student') || 'stu:1001', url.searchParams.get('course') || 'NUR-201'));
    }
    if (url.pathname === '/api/bench/variants') return json(200, getThreeCourseVariants(core, url.searchParams.get('course') || 'NUR-201'));
    if (url.pathname === '/api/bench/irr') return json(200, computeKrippendorffAlpha(SAMPLE_IRR_MATRIX));
    if (url.pathname === '/api/pathway/audit') {
      const courses = (url.searchParams.get('courses') || 'BIO-151,NUR-101,NUR-201').split(',').filter(Boolean);
      return json(200, auditPathwayPlan(core, url.searchParams.get('student') || 'stu:1001', courses));
    }
    if (url.pathname === '/api/pulse/packet') return json(200, generateAccreditationAndStatutoryPacket(core, SAMPLE_IRR_MATRIX));
    if (url.pathname === '/api/rings/passport') {
      return json(200, issueLearningPassport(core, ADVISOR_CTX, url.searchParams.get('student') || 'stu:1001', process.env['ZTHR_PASSPORT_SECRET'] || 'dev-passport-secret'));
    }
    if (url.pathname === '/api/rings/observatory') return json(200, aggregateObservatoryTelemetry(core));
    if (req.method === 'GET' && url.pathname === '/api/rings/twin') {
      return json(200, simulatePolicyTwin(core, { additional_evening_sim_sections: 2, seats_per_section: 12, microgrant_budget_cents: 500000, avg_grant_cents: 25000 }));
    }
    if (url.pathname === '/api/exec/board') return json(200, getExecutiveBoardPacket(core));
    if (url.pathname === '/api/bursar/account') return json(200, getStudentBursarBalance(core, url.searchParams.get('student') || 'stu:1001'));
    if (url.pathname === '/api/student/holds') {
      const sid = url.searchParams.get('student') || 'stu:1001';
      const bal = getStudentBursarBalance(core, sid);
      const clin = core.getClinicalClearance({ user_id: 'clin:coord', role: 'clinical_coordinator', campus_id: 'MAIN' }, sid);
      const aud = auditPathwayPlan(core, sid, ['MATH-090', 'NUR-201']);
      const holds: Array<{ code: string; severity: 'block' | 'advisory'; title: string; resolution: string }> = [];
      if (bal.balance_cents > 0) {
        holds.push({ code: 'HOLD_BURSAR_BAL', severity: 'block', title: `Open Bursar Balance ($${(bal.balance_cents / 100).toFixed(2)})`, resolution: 'Pay balance, apply Pell (if SAP-eligible), or attach Workforce Sponsor voucher.' });
      }
      if (clin.clearance !== 'cleared') {
        holds.push({ code: 'HOLD_CLINICAL_HIPAA', severity: 'block', title: 'Clinical Immunization / CPR Clearance Pending', resolution: 'Upload immunization & BLS/CPR card in HIPAA-isolated Clinical Portal.' });
      }
      for (const f of aud.flags) {
        holds.push({ code: f.code, severity: 'advisory', title: f.message, resolution: f.recommendation });
      }
      return json(200, { student_id: sid, hold_count: holds.length, holds });
    }
    if (url.pathname === '/api/gov/org') return json(200, getOrgChartAndDirectory(core));
    if (url.pathname === '/api/union/load') {
      return json(
        200,
        evaluateFacultyUnionLoad({
          faculty_id: 'fac:keller',
          faculty_type: 'full_time',
          base_load_hours: 15,
          release_time_hours: 3,
          max_adjunct_aca_hours: 11.9,
          lab_factor: 0.75,
          overload_rate_cents: 95000,
          over_cap_stipend_per_student_cents: 15000,
          assignments: [
            { section_id: 'NUR-201-01', department: 'NURSING', campus_id: 'MAIN', lecture_hours: 6, lab_hours: 8, enrolled: 13, contract_cap: 12 },
            { section_id: 'NUR-101-02', department: 'NURSING', campus_id: 'SAT-NORTH', lecture_hours: 3, lab_hours: 0, enrolled: 18, contract_cap: 20 },
          ],
        })
      );
    }
    if (url.pathname === '/api/community/portal') return json(200, getPublicCommunityAndVoterPortal(core));
    if (url.pathname === '/api/workforce') return json(200, getWorkforceSummary(core));
    if (req.method === 'GET' && url.pathname === '/api/hooks/verify') {
      const hook = generateHookedDocsAndTraining('canon-nursing', 'NUR-201 Evaluate dosage safety', 'generator');
      return json(200, verifyHookFreshness(hook, 'NUR-201 Evaluate dosage safety'));
    }
    if (req.method === 'GET' && url.pathname === '/api/campus-aux/snapshot') {
      return json(200, getCampusAuxSnapshot(core));
    }
    if (req.method === 'GET' && url.pathname === '/api/specialized-ops/snapshot') {
      return json(200, getSpecializedOpsSnapshot(core));
    }
    if (req.method === 'GET' && url.pathname === '/api/uncovered/500') {
      const raw = readFileSync(new URL('../intent/UNCOVERED_500_MANIFEST.json', import.meta.url), 'utf8');
      return json(200, JSON.parse(raw));
    }
    if (req.method === 'GET' && url.pathname === '/api/compliance/ipeds-hooks') {
      return json(200, getComplianceHookStatus(core));
    }
    if (req.method === 'GET' && url.pathname === '/api/curriculum/impact') {
      const code = url.searchParams.get('course_code') || 'NUR-201';
      return json(200, analyzeCurriculumChangeImpact(core, code));
    }
    if (req.method === 'GET' && url.pathname === '/api/sis/reverse-transfer') {
      return json(200, runReverseTransferSweep(core, ADVISOR_CTX));
    }
    if (req.method === 'GET' && url.pathname === '/api/finance/gasb-trial-balance') {
      return json(200, computeGasbFundTrialBalance(core));
    }
    if (req.method === 'GET' && url.pathname === '/api/advising/stop-outs') {
      return json(200, { candidates: findStopOutReengagementCandidates(core) });
    }
    if (req.method === 'GET' && url.pathname === '/api/docs/system-training') {
      return json(200, getSystemDocsTrainingStatus(core));
    }
    if (req.method === 'GET' && url.pathname === '/api/spine/snapshot') {
      const sid = url.searchParams.get('student_id') || 'stu:1001';
      return json(200, getUnifiedCollegeSpineSnapshot(core, sid));
    }
    if (req.method === 'GET' && url.pathname === '/api/launchpad') {
      const sid = url.searchParams.get('student_id') || 'stu:1001';
      return json(200, getBannerWorkdayLaunchpad(core, sid));
    }
    if (req.method === 'GET' && url.pathname === '/api/compliance/ipeds-csv') {
      const csv = exportIpedsCsvBundle(core);
      res.writeHead(200, { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="zthr-edu-ipeds.csv"' });
      res.end(csv);
      return;
    }
    if (req.method === 'GET' && url.pathname === '/api/wave4/snapshot') {
      return json(200, getWave4OperationsSnapshot(core));
    }
    if (req.method === 'GET' && url.pathname === '/api/enablement/glass-box') {
      return json(200, getPlatformGlassBoxSnapshot(core));
    }
    if (req.method === 'GET' && url.pathname === '/api/enablement/product-guide') {
      return json(200, PRODUCT_GUIDE);
    }
    if (req.method === 'GET' && url.pathname === '/api/enablement/personas-100') {
      return json(200, { schema: 'zthr.edu.personas_100/1', layout_reprocess: reprocessFactoryLayoutFromPersonas(PERSONAS_100), personas: PERSONAS_100 });
    }
    if (req.method === 'GET' && url.pathname === '/api/testing-feeds/snapshot') {
      return json(200, getTestingAndFeedsSnapshot(core));
    }
    if (req.method === 'GET' && url.pathname === '/api/admin/setup/snapshot') {
      return json(200, getSystemAdminSnapshot(core));
    }

    if (req.method === 'POST') {
      const chunks: Buffer[] = [];
      let total = 0;
      for await (const c of req) {
        total += (c as Buffer).length;
        if (total > 64 * 1024) return json(413, { error: 'Payload too large' });
        chunks.push(c as Buffer);
      }
      let body: Record<string, unknown> = {};
      try {
        body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') as Record<string, unknown>;
      } catch {
        return json(400, { error: 'Invalid JSON' });
      }
      if (url.pathname === '/api/work/transition') {
        return json(200, transitionWorkTask(core, FACULTY_CTX, String(body['task_id'] || ''), String(body['status'] || 'verified') as WorkStatus));
      }
      if (url.pathname === '/api/enroll') {
        return json(
          200,
          enrollLearnerAnyModality(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            offering_code: String(body['offering_code'] || 'CE-101'),
            offering_title: String(body['offering_title'] || 'Offering'),
            modality: String(body['modality'] || 'continuing_ed') as EnrollmentModality,
            campus_id: String(body['campus_id'] || 'MAIN'),
            credits: Number(body['credits'] || 0),
            contact_hours: Number(body['contact_hours'] || 10),
            tuition_cents: Number(body['tuition_cents'] || 0),
          })
        );
      }
      if (url.pathname === '/api/bursar/pay') {
        return json(
          200,
          applyPaymentOrAid(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            source: String(body['source'] || 'tuition_card_ach') as PaymentSource,
            amount_cents: Number(body['amount_cents'] || 0),
          })
        );
      }
      if (url.pathname === '/api/work/create') {
        return json(
          200,
          createWorkTask(core, FACULTY_CTX, {
            portfolio: 'ADN-NURSING-FALL',
            ring_area: 'Canon',
            title: String(body['title'] || 'New Task'),
            owner_id: String(body['owner_id'] || 'chair:nursing'),
            status: 'planned',
            priority: 'normal',
            due_iso: '2026-08-20',
            est_hours: 2,
            blocked_by: [],
            linked_record_ref: 'canon:adn',
          })
        );
      }
      if (url.pathname === '/api/registrar/sap') {
        return json(
          200,
          evaluateTitleIvSap({
            gpa: Number(body['gpa'] ?? 2.0),
            attempted_credits: Number(body['attempted_credits'] ?? 24),
            earned_credits: Number(body['earned_credits'] ?? 18),
            program_published_credits: 60,
            pell_leu_pct: Number(body['pell_leu_pct'] ?? 150),
            prior_status: 'GOOD',
          })
        );
      }
      if (url.pathname === '/api/canon/alignment-check') {
        const course = getCanonCourses(core).find((c) => c.course_id === String(body['course_id'] || 'NUR-201'));
        if (!course?.outcomes[0]) return json(404, { error: 'Unknown course' });
        return json(
          200,
          validateConstructiveAlignment(course.outcomes[0], {
            assessment_id: 'live-check',
            outcome_id: course.outcomes[0].outcome_id,
            title: String(body['title'] || 'Proposed Assessment'),
            cognitive_level: String(body['cognitive_level'] || 'Remember') as BloomCognitive,
            mode: 'recall_quiz',
            high_stakes: true,
          })
        );
      }
      if (url.pathname === '/api/evidence/submit') {
        const art = submitLearningArtifact(core, FACULTY_CTX, {
          student_id: String(body['student_id'] || 'stu:1001'),
          course_id: String(body['course_id'] || 'NUR-201'),
          outcome_id: String(body['outcome_id'] || 'OUT-NUR201-1'),
          artifact_title: String(body['artifact_title'] || 'Submitted Evidence'),
          artifact_text: String(body['artifact_text'] || ''),
          authorship_provenance: 'sim_lab_observed',
        });
        if (Array.isArray(body['verdicts'])) {
          for (const v of body['verdicts'] as { rater_id: string; rater_family: 'human_faculty' | 'ai_deepseek' | 'ai_gemini' | 'ai_openai'; criterion_scores: number[]; rationale: string }[]) {
            recordBlindRaterVerdict(core, FACULTY_CTX, { artifact_id: art.artifact_id, ...v });
          }
        }
        return json(200, buildCredentialDefenseDossier(core, String(body['student_id'] || 'stu:1001'), String(body['course_id'] || 'NUR-201')));
      }
      if (url.pathname === '/api/purchasing/po') {
        return json(
          200,
          submitPurchaseOrder(core, FACULTY_CTX, {
            budget_id: String(body['budget_id'] || 'BUD-NUR-FY27'),
            unit_id: String(body['unit_id'] || 'DEPT-NURSING'),
            vendor: String(body['vendor'] || 'Vendor'),
            description: String(body['description'] || 'PO'),
            amount_cents: Number(body['amount_cents'] || 0),
          })
        );
      }
      if (url.pathname === '/api/bench/companion') {
        return json(
          200,
          runStudentCompanion(core, { user_id: 'stu:1001', role: 'student', campus_id: 'MAIN' }, {
            course_id: String(body['course_id'] || 'NUR-201'),
            section_id: String(body['section_id'] || 'NUR-201-01'),
            prompt: String(body['prompt'] || ''),
            draft_text: typeof body['draft_text'] === 'string' ? body['draft_text'] : undefined,
          })
        );
      }
      if (url.pathname === '/api/beacon/alert') {
        return json(
          200,
          triggerSupportEarlyAlert(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            campus_id: 'MAIN',
            barrier: String(body['barrier'] || 'dosage math'),
            missed_count: Number(body['missed_count'] || 1),
            observable_signal: 'Missed Assignment 7',
          })
        );
      }
      if (url.pathname === '/api/ops/schedule') {
        return json(
          200,
          scheduleSectionToFacility(core, FACULTY_CTX, {
            course_id: String(body['course_id'] || 'NUR-201'),
            campus_id: String(body['campus_id'] || 'MAIN'),
            enrolled_count: Number(body['enrolled_count'] || 10),
          })
        );
      }
      if (url.pathname === '/api/bench/cpl') {
        return json(
          200,
          evaluateGenericCpl(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            course_id: String(body['course_id'] || 'NUR-201'),
            evidence_source: 'military_jst',
            milestone_scores: Array.isArray(body['milestone_scores']) ? body['milestone_scores'].map(Number) : [4, 3],
          })
        );
      }
      if (url.pathname === '/api/hr/leave') {
        if (body['kind'] === 'student') {
          return json(
            200,
            evaluateStudentLeave(core, ADVISOR_CTX, {
              student_id: String(body['student_id'] || 'stu:1001'),
              leave_type: String(body['leave_type'] || 'medical_withdrawal') as StudentLeaveType,
              has_documentation: body['has_documentation'] !== false,
              term_progress_pct: Number(body['term_progress_pct'] ?? 40),
              tuition_paid_cents: Number(body['tuition_paid_cents'] ?? 74000),
            })
          );
        }
        return json(
          200,
          evaluateEmployeeLeave(core, FACULTY_CTX, {
            employee_id: String(body['employee_id'] || 'fac:keller'),
            employee_type: (String(body['employee_type'] || 'full_time_faculty') as 'full_time_faculty' | 'adjunct_faculty' | 'classified_staff' | 'admin'),
            years_of_service: Number(body['years_of_service'] ?? 7),
            leave_type: String(body['leave_type'] || 'sabbatical') as EmployeeLeaveType,
            hours_requested: Number(body['hours_requested'] ?? 16),
            balances_hours: { sick: 120, vacation: 80, personal: 24, fmla_remaining: 480 },
            has_medical_cert: body['has_medical_cert'] !== false,
          })
        );
      }
      if (url.pathname === '/api/bursar/r2t4') {
        return json(
          200,
          calculateTitleIvR2t4({
            days_completed: Number(body['days_completed'] ?? 30),
            total_term_days: Number(body['total_term_days'] ?? 100),
            title_iv_disbursed_cents: Number(body['title_iv_disbursed_cents'] ?? 300000),
          })
        );
      }
      if (url.pathname === '/api/ops/clinical-gate') {
        const sids = Array.isArray(body['student_ids']) ? body['student_ids'].map(String) : ['stu:1001'];
        return json(
          200,
          verifyClinicalRotationPlacement(
            core,
            { user_id: 'clin:coord', role: 'clinical_coordinator', campus_id: 'MAIN' },
            {
              site_name: String(body['site_name'] || 'Miami Valley Hospital ICU'),
              mou_expires_iso: String(body['mou_expires_iso'] || '2027-06-30'),
              term_end_iso: String(body['term_end_iso'] || '2026-12-18'),
              faculty_count: Number(body['faculty_count'] ?? 1),
              max_ratio_per_faculty: Number(body['max_ratio_per_faculty'] ?? 8),
              student_ids: sids,
            }
          )
        );
      }
      if (url.pathname === '/api/registrar/gpa') {
        const attempts = Array.isArray(body['attempts'])
          ? (body['attempts'] as CourseAttempt[])
          : [
              { course_id: 'BIO-151', term: '2025FA', credits: 4, grade: 'D' },
              { course_id: 'BIO-151', term: '2026SP', credits: 4, grade: 'A', repeat_policy: 'use_highest' },
              { course_id: 'ENG-101', term: '2025FA', credits: 3, grade: 'B' },
            ];
        return json(200, evaluateAcademicRecord(attempts));
      }
      if (url.pathname === '/api/purchasing/match') {
        return json(
          200,
          settleThreeWayMatchInvoice(core, FACULTY_CTX, {
            po_id: String(body['po_id'] || 'po:seed-1'),
            budget_id: String(body['budget_id'] || 'BUD-NUR-FY27'),
            unit_id: String(body['unit_id'] || 'DEPT-NURSING'),
            po_cents: Number(body['po_cents'] ?? 120000),
            received_cents: Number(body['received_cents'] ?? 120000),
            invoice_cents: Number(body['invoice_cents'] ?? 120000),
          })
        );
      }
      if (url.pathname === '/api/rings/twin') {
        return json(
          200,
          simulatePolicyTwin(core, {
            additional_evening_sim_sections: Number(body['additional_evening_sim_sections'] ?? 2),
            seats_per_section: Number(body['seats_per_section'] ?? 12),
            microgrant_budget_cents: Number(body['microgrant_budget_cents'] ?? 500000),
            avg_grant_cents: Number(body['avg_grant_cents'] ?? 25000),
          })
        );
      }
      if (url.pathname === '/api/sis/register') {
        return json(200, registerStudentByCrn(core, ADVISOR_CTX, String(body['student_id'] || 'stu:1001'), String(body['crn'] || '')));
      }
      if (url.pathname === '/api/sis/drop') {
        return json(200, dropStudentByCrn(core, ADVISOR_CTX, String(body['student_id'] || 'stu:1001'), String(body['crn'] || '')));
      }
      if (url.pathname === '/api/sis/grade') {
        return json(200, postSectionGrade(core, FACULTY_CTX, { attempt_id: String(body['attempt_id'] || ''), grade: String(body['grade'] || 'A'), lda_iso: typeof body['lda_iso'] === 'string' ? body['lda_iso'] : undefined }));
      }
      if (url.pathname === '/api/sis/aid/disburse') {
        return json(200, disburseStudentAidAward(core, ADVISOR_CTX, String(body['award_id'] || '')));
      }
      if (url.pathname === '/api/admissions/apply') {
        return json(
          200,
          submitAdmissionApplication(core, ADVISOR_CTX, {
            full_name: String(body['full_name'] || 'New Applicant'),
            residency: (String(body['residency'] || 'in_district') as ResidencyCode),
            program_code: String(body['program_code'] || 'AAS-NURS'),
            hs_gpa: Number(body['hs_gpa'] ?? 3.2),
          })
        );
      }
      if (url.pathname === '/api/admissions/transfer') {
        return json(
          200,
          evaluateTransferEquivalency(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            source_institution: String(body['source_institution'] || 'Regional State Univ'),
            source_course: String(body['source_course'] || 'BIOL-1113'),
            source_grade: String(body['source_grade'] || 'B'),
          })
        );
      }
      if (url.pathname === '/api/admissions/dual-enroll') {
        return json(
          200,
          processDualEnrollmentConsent(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            high_school: String(body['high_school'] || 'Centerville High School'),
            course_id: String(body['course_id'] || 'ENG-101'),
            credits: Number(body['credits'] ?? 3),
            student_signed: body['student_signed'] !== false,
            parent_signed: body['parent_signed'] !== false,
            counselor_signed: body['counselor_signed'] !== false,
            college_signed: body['college_signed'] !== false,
          })
        );
      }
      if (url.pathname === '/api/advising/substitute') {
        return json(
          200,
          approveCourseSubstitution(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            required_course_id: String(body['required_course_id'] || 'PSY-110'),
            substitute_course_id: String(body['substitute_course_id'] || 'BIO-151'),
            rationale: String(body['rationale'] || 'Advisor approved equivalent'),
          })
        );
      }
      if (url.pathname === '/api/advising/referrals') {
        return json(200, createClosedLoopReferral(core, ADVISOR_CTX, String(body['student_id'] || 'stu:1001'), String(body['resource_name'] || 'Campus Food Pantry'), String(body['notes'] || 'Initial outreach')));
      }
      if (url.pathname === '/api/advising/referrals/advance') {
        return json(200, advanceReferralStatus(core, ADVISOR_CTX, String(body['referral_id'] || ''), (String(body['status'] || 'resolved') as 'contacted' | 'resolved')));
      }
      if (url.pathname === '/api/finaid/package') {
        return json(
          200,
          packageFinancialAidFromIsir(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            sai_cents: Number(body['sai_cents'] ?? 150000),
            residency: (String(body['residency'] || 'in_district') as ResidencyCode),
          })
        );
      }
      if (url.pathname === '/api/bursar/payment-plan') {
        return json(200, createInstallmentPaymentPlan(core, ADVISOR_CTX, String(body['student_id'] || 'stu:1001'), (Number(body['installments'] ?? 4) as 3 | 4 | 5)));
      }
      if (url.pathname === '/api/registrar/census-purge') {
        return json(200, runCensusNonAttendancePurge(core, ADVISOR_CTX, String(body['term'] || '2026FA')));
      }
      if (url.pathname === '/api/registrar/confer') {
        return json(200, evaluateStandingAndConferral(core, ADVISOR_CTX, String(body['student_id'] || 'stu:1001'), Number(body['min_credits'] ?? 20)));
      }
      if (url.pathname === '/api/finance/chargeback') {
        return json(
          200,
          postDepartmentalChargeback(core, FACULTY_CTX, {
            from_budget_id: String(body['from_budget_id'] || 'BUD-NUR-FY27'),
            from_unit_id: String(body['from_unit_id'] || 'DEPT-NURSING'),
            to_unit_id: String(body['to_unit_id'] || 'DEPT-IT'),
            service: String(body['service'] || 'Sim-Lab Network & Duplicating'),
            amount_cents: Number(body['amount_cents'] ?? 25000),
          })
        );
      }
      if (url.pathname === '/api/hr/credential-check') {
        return json(
          200,
          verifyHlcFacultyCredential({
            faculty_id: String(body['faculty_id'] || 'fac:keller'),
            discipline: String(body['discipline'] || 'Nursing'),
            highest_degree: (String(body['highest_degree'] || 'MSN') as FacultyCredentialCheck['highest_degree']),
            grad_discipline_credits: Number(body['grad_discipline_credits'] ?? 24),
            tested_experience_years: Number(body['tested_experience_years'] ?? 8),
          })
        );
      }
      if (url.pathname === '/api/hr/payroll') {
        return json(
          200,
          runBiweeklyPayroll(core, FACULTY_CTX, {
            employee_id: String(body['employee_id'] || 'fac:keller'),
            pay_period: String(body['pay_period'] || '2026-PP24'),
            hours_worked: Number(body['hours_worked'] ?? 80),
            hourly_rate_cents: Number(body['hourly_rate_cents'] ?? 5200),
            unit_id: String(body['unit_id'] || 'DEPT-NURSING'),
          })
        );
      }
      if (url.pathname === '/api/admin/section') {
        return json(
          200,
          createScheduleSection(core, COMMITTEE_CTX, {
            crn: String(body['crn'] || '41299'),
            term: String(body['term'] || '2026FA'),
            course_code: String(body['course_code'] || 'NUR-215'),
            section_no: String(body['section_no'] || '01'),
            title: String(body['title'] || 'Pediatric Nursing Clinical'),
            modality: (String(body['modality'] || 'credit') as 'credit' | 'continuing_ed' | 'ceu_clock_hour' | 'workforce_apprenticeship'),
            instr_method: String(body['instr_method'] || 'CLI'),
            credits: Number(body['credits'] ?? 4),
            contact_hours: Number(body['contact_hours'] ?? 8),
            days_times: String(body['days_times'] || 'MW 08:00-12:00'),
            room: String(body['room'] || 'HS-220'),
            campus: String(body['campus'] || 'Main Campus'),
            instructor: String(body['instructor'] || 'Prof. Okafor'),
            prereq_code: body['prereq_code'] ? String(body['prereq_code']) : null,
            capacity: Number(body['capacity'] ?? 12),
          })
        );
      }
      if (url.pathname === '/api/admin/hold') {
        return json(
          200,
          manageStudentHold(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            action: (String(body['action'] || 'clear') as 'place' | 'clear'),
            hold_code: String(body['hold_code'] || 'HOLD_ADV_SAP'),
            reason: String(body['reason'] || 'Admin hold update'),
          })
        );
      }
      if (url.pathname === '/api/lms/submit') {
        return json(
          200,
          submitCourseAssignment(core, ADVISOR_CTX, {
            course_id: String(body['course_id'] || 'NUR-201'),
            module_id: String(body['module_id'] || 'mod:nur201-w1'),
            student_id: String(body['student_id'] || 'stu:1001'),
            submission_text: String(body['submission_text'] || ''),
          })
        );
      }
      if (url.pathname === '/api/lms/grade') {
        return json(
          200,
          gradeCourseSubmission(core, FACULTY_CTX, {
            submission_id: String(body['submission_id'] || ''),
            score: Number(body['score'] ?? 95),
            feedback: String(body['feedback'] || 'Meets clinical standard'),
          })
        );
      }
      if (url.pathname === '/api/admin/roll-forward') {
        return json(200, rollForwardTermSchedule(core, COMMITTEE_CTX, String(body['from_term'] || '2026FA'), String(body['to_term'] || '2027SP')));
      }
      if (url.pathname === '/api/registrar/override') {
        return json(
          200,
          issueRegistrationOverride(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1002'),
            crn: String(body['crn'] || '41201'),
            override_type: (String(body['override_type'] || 'prereq') as 'prereq' | 'capacity' | 'overload'),
            rationale: String(body['rationale'] || 'Advisor/Dean Override'),
          })
        );
      }
      if (url.pathname === '/api/finaid/sap-appeal') {
        return json(200, approveSapAppeal(core, ADVISOR_CTX, String(body['student_id'] || 'stu:1003')));
      }
      if (url.pathname === '/api/bursar/refund') {
        return json(200, issueTitleIvCreditBalanceRefund(core, ADVISOR_CTX, String(body['student_id'] || 'stu:1001')));
      }
      if (url.pathname === '/api/curriculum/propose') {
        return json(
          200,
          proposeCurriculumAction(core, COMMITTEE_CTX, {
            course_code: String(body['course_code'] || 'NUR-230'),
            title: String(body['title'] || 'Maternal & Newborn Nursing'),
            credits: Number(body['credits'] ?? 4),
            prereq_code: body['prereq_code'] ? String(body['prereq_code']) : null,
            bloom_level: String(body['bloom_level'] || 'Evaluate'),
          })
        );
      }
      if (url.pathname === '/api/curriculum/ratify') {
        return json(
          200,
          ratifyCurriculumProposal(core, COMMITTEE_CTX, {
            proposal_id: String(body['proposal_id'] || ''),
            votes_for: Number(body['votes_for'] ?? 4),
            votes_against: Number(body['votes_against'] ?? 1),
          })
        );
      }
      if (url.pathname === '/api/finaid/isir') {
        return json(
          200,
          ingestIsirRecord(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            sai_cents: Number(body['sai_cents'] ?? 150000),
            verification_group: (String(body['verification_group'] || 'NONE') as 'NONE' | 'V1' | 'V4' | 'V5'),
            c_flags: Array.isArray(body['c_flags']) ? body['c_flags'].map(String) : [],
          })
        );
      }
      if (url.pathname === '/api/finaid/loan') {
        return json(
          200,
          originateDirectLoanAndCheckG5(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            loan_type: (String(body['loan_type'] || 'subsidized') as 'subsidized' | 'unsubsidized'),
            amount_cents: Number(body['amount_cents'] ?? 350000),
            grade_level: (Number(body['grade_level'] ?? 2) as 1 | 2),
          })
        );
      }
      if (url.pathname === '/api/lms/quiz') {
        return json(
          200,
          scoreDosageQuizAndAdaptivePath(core, FACULTY_CTX, {
            course_id: String(body['course_id'] || 'NUR-201'),
            student_id: String(body['student_id'] || 'stu:1001'),
            correct_items: Array.isArray(body['correct_items']) ? body['correct_items'].map(Boolean) : [true, true, true, true],
          })
        );
      }
      if (url.pathname === '/api/lms/attendance') {
        return json(
          200,
          recordQrAttendanceAndSyncLda(core, FACULTY_CTX, {
            crn: String(body['crn'] || '41201'),
            student_id: String(body['student_id'] || 'stu:1001'),
            session_date: String(body['session_date'] || new Date().toISOString().slice(0, 10)),
            present: body['present'] !== false,
          })
        );
      }
      if (url.pathname === '/api/campus-aux/work-order') {
        return json(
          200,
          createWorkOrder(core, FACULTY_CTX, {
            campus_id: String(body['campus_id'] || 'MAIN'),
            room_id: String(body['room_id'] || 'rm-main-sim1'),
            asset_tag: String(body['asset_tag'] || 'HVAC-BLDG-A'),
            priority: (String(body['priority'] || 'HIGH') as 'LOW' | 'NORMAL' | 'HIGH' | 'SAFETY_CRITICAL'),
            summary: String(body['summary'] || 'Lab safety valve check'),
          })
        );
      }
      if (url.pathname === '/api/campus-aux/work-order/close') {
        return json(
          200,
          assignAndCloseWorkOrder(core, COMMITTEE_CTX, {
            wo_id: String(body['wo_id'] || ''),
            assigned_to: String(body['assigned_to'] || 'tech:morales'),
            resolution_notes: String(body['resolution_notes'] || 'Calibrated and verified'),
            cost_cents: Number(body['cost_cents'] ?? 4500),
          })
        );
      }
      if (url.pathname === '/api/campus-aux/bookstore') {
        return json(
          200,
          processBookstorePurchaseOrOptOut(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            adoption_id: String(body['adoption_id'] || 'bk:NUR-201:978-0-323-81234-5'),
            action: (String(body['action'] || 'OPT_OUT') as 'PURCHASE' | 'OPT_OUT' | 'VOUCHER'),
          })
        );
      }
      if (url.pathname === '/api/campus-aux/print-job') {
        return json(
          200,
          submitPrintJobAndChargeback(core, FACULTY_CTX, {
            dept_code: String(body['dept_code'] || 'NURSING'),
            requester_id: String(body['requester_id'] || 'fac:keller'),
            job_title: String(body['job_title'] || 'Clinical Packet'),
            pages: Number(body['pages'] ?? 10),
            copies: Number(body['copies'] ?? 20),
            color: Boolean(body['color']),
            binding: Boolean(body['binding']),
          })
        );
      }
      if (url.pathname === '/api/campus-aux/library/checkout') {
        return json(
          200,
          checkoutLibraryItem(core, ADVISOR_CTX, {
            barcode: String(body['barcode'] || 'LIB-BK-204'),
            title: String(body['title'] || 'NCLEX-RN Clinical Prep Reserve'),
            borrower_id: String(body['borrower_id'] || 'stu:1001'),
            item_type: (String(body['item_type'] || 'RESERVE') as 'BOOK' | 'RESERVE' | 'LAPTOP_HOTSPOT'),
          })
        );
      }
      if (url.pathname === '/api/campus-aux/library/resolve') {
        return json(
          200,
          returnOrFineToBursar(core, ADVISOR_CTX, {
            loan_id: String(body['loan_id'] || ''),
            damaged_or_lost: Boolean(body['damaged_or_lost']),
            fine_cents: body['fine_cents'] !== undefined ? Number(body['fine_cents']) : undefined,
          })
        );
      }
      if (url.pathname === '/api/campus-aux/license') {
        return json(
          200,
          registerOrAllocateLicenseSeat(core, COMMITTEE_CTX, {
            license_id: body['license_id'] ? String(body['license_id']) : undefined,
            software_name: String(body['software_name'] || 'ATI Dosage & NCLEX Sim Suite'),
            campus_id: String(body['campus_id'] || 'MAIN'),
            room_type: String(body['room_type'] || 'SIM_LAB'),
            allocate_delta: Number(body['allocate_delta'] ?? 1),
          })
        );
      }
      if (url.pathname === '/api/specialized-ops/clinic') {
        return json(
          200,
          bookAndSettleClinicAppointment(core, FACULTY_CTX, {
            clinic_type: (String(body['clinic_type'] || 'DENTAL_HYGIENE') as 'DENTAL_HYGIENE' | 'COSMETOLOGY' | 'AUTO_LAB' | 'MASSAGE'),
            patient_alias: String(body['patient_alias'] || 'Walk-In Patient'),
            student_id: String(body['student_id'] || 'stu:1004'),
            procedure_code: String(body['procedure_code'] || 'D1110-PROPHY'),
            fee_cents: Number(body['fee_cents'] ?? 2500),
            consent_signed: body['consent_signed'] !== false,
            faculty_signoff: String(body['faculty_signoff'] || 'fac:keller'),
          })
        );
      }
      if (url.pathname === '/api/specialized-ops/academy') {
        return json(
          200,
          logAcademySkillHours(core, FACULTY_CTX, {
            academy_type: (String(body['academy_type'] || 'CDL_ELDT') as 'CDL_ELDT' | 'AVIATION_PART147' | 'POLICE_POST' | 'FIRE_NFPA'),
            cadet_id: String(body['cadet_id'] || 'stu:1006'),
            hour_category: String(body['hour_category'] || 'Range Backing'),
            hours: Number(body['hours'] ?? 4),
            medical_clearance_valid: body['medical_clearance_valid'] !== false,
          })
        );
      }
      if (url.pathname === '/api/specialized-ops/childcare') {
        return json(
          200,
          checkInChildcareWithRatioGuard(core, ADVISOR_CTX, {
            room_name: String(body['room_name'] || 'CCAMPIS-Toddler-A'),
            child_alias: String(body['child_alias'] || 'Child #C-22'),
            parent_student_id: String(body['parent_student_id'] || 'stu:1003'),
            ccampis_eligible: body['ccampis_eligible'] !== false,
            staff_on_duty: Number(body['staff_on_duty'] ?? 2),
            max_ratio_per_staff: Number(body['max_ratio_per_staff'] ?? 4),
          })
        );
      }
      if (url.pathname === '/api/specialized-ops/abe') {
        return json(
          200,
          recordAbeNrsAssessment(core, ADVISOR_CTX, {
            learner_id: String(body['learner_id'] || 'abe:901'),
            instrument: (String(body['instrument'] || 'TABE_11_12') as 'TABE_11_12' | 'CASAS_GOALS' | 'BEST_PLUS'),
            domain: (String(body['domain'] || 'READING') as 'READING' | 'MATH' | 'ESL_SPEAKING'),
            test_stage: (String(body['test_stage'] || 'POST_TEST') as 'PRE_TEST' | 'POST_TEST'),
            scale_score: Number(body['scale_score'] ?? 580),
            instructional_hours: Number(body['instructional_hours'] ?? 40),
          })
        );
      }
      if (url.pathname === '/api/specialized-ops/box-office') {
        return json(
          200,
          issueBoxOfficeTicket(core, ADVISOR_CTX, {
            event_name: String(body['event_name'] || 'Fall Nursing Pinning & Civic Symphony'),
            venue: String(body['venue'] || 'Founders Auditorium'),
            seat_code: String(body['seat_code'] || 'BALC-A' + Math.floor(Math.random() * 90 + 10)),
            patron_name: String(body['patron_name'] || 'Community Guest'),
            price_cents: Number(body['price_cents'] ?? 1500),
          })
        );
      }
      if (url.pathname === '/api/specialized-ops/compliance') {
        return json(
          200,
          logFoiaOrCleryEvent(core, COMMITTEE_CTX, {
            category: (String(body['category'] || 'FOIA_REQUEST') as 'FOIA_REQUEST' | 'CLERY_CRIME_LOG' | 'SBDC_IMPACT'),
            title: String(body['title'] || 'FOIA Request Logged'),
            redaction_reason: body['redaction_reason'] ? String(body['redaction_reason']) : undefined,
          })
        );
      }
      if (url.pathname === '/api/compliance/ipeds-hooks/run') {
        const ak = body['author_kind'] === 'human' ? 'human' : 'system_hook';
        return json(200, generateAndVerifyComplianceHooks(core, COMMITTEE_CTX, ak));
      }
      if (url.pathname === '/api/resources/admin') {
        return json(
          200,
          upsertOrToggleSupportResource(core, COMMITTEE_CTX, {
            resource_id: body['resource_id'] ? String(body['resource_id']) : undefined,
            campus_id: body['campus_id'] ? String(body['campus_id']) : 'ALL',
            name: body['name'] ? String(body['name']) : undefined,
            barrier_tags: Array.isArray(body['barrier_tags']) ? body['barrier_tags'].map(String) : ['support'],
            eligibility_rule: body['eligibility_rule'] ? String(body['eligibility_rule']) : undefined,
            contact_channel: body['contact_channel'] ? String(body['contact_channel']) : undefined,
            provider_type: (body['provider_type'] === 'COMMUNITY_PARTNER' ? 'COMMUNITY_PARTNER' : body['provider_type'] === 'COLLEGE_OPERATED' ? 'COLLEGE_OPERATED' : undefined),
            college_administered: body['college_administered'] !== undefined ? Boolean(body['college_administered']) : undefined,
            toggle_active: Boolean(body['toggle_active']),
          })
        );
      }
      if (url.pathname === '/api/sis/placement') {
        return json(
          200,
          evaluateMultipleMeasuresPlacement(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1003'),
            hs_gpa: Number(body['hs_gpa'] ?? 2.85),
            act_math: Number(body['act_math'] ?? 20),
          })
        );
      }
      if (url.pathname === '/api/sis/va-certify') {
        return json(
          200,
          certifyVaGiBillEnrollment(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            chapter: 'CH33_POST911',
            term: '2026FA',
          })
        );
      }
      if (url.pathname === '/api/sis/selective-score') {
        return json(
          200,
          scoreSelectiveAdmissionCandidate(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            program_code: 'AAS-NURS',
            teas_score: Number(body['teas_score'] ?? 84),
            gpa: Number(body['gpa'] ?? 3.65),
            healthcare_hours: Number(body['healthcare_hours'] ?? 250),
            in_district: true,
          })
        );
      }
      if (url.pathname === '/api/curriculum/program-review') {
        return json(
          200,
          runProgramReviewViability(core, COMMITTEE_CTX, {
            program_code: String(body['program_code'] || 'AAS-NURS'),
            five_yr_completers: Number(body['five_yr_completers'] ?? 140),
            instructional_cost_cents: 42000000,
            tuition_rev_cents: 58000000,
            regional_job_placement_pct: Number(body['job_placement_pct'] ?? 94),
          })
        );
      }
      if (url.pathname === '/api/curriculum/credit-hour-check') {
        return json(
          200,
          validateFederalCreditHourRatio({
            credits: Number(body['credits'] ?? 4),
            lecture_hours_per_week: Number(body['lecture_hours_per_week'] ?? 3),
            lab_hours_per_week: Number(body['lab_hours_per_week'] ?? 2),
            clinical_hours_per_week: Number(body['clinical_hours_per_week'] ?? 0),
          })
        );
      }
      if (url.pathname === '/api/sis/residency-verify') {
        return json(
          200,
          verifyTaxDistrictResidency(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            county: String(body['county'] || 'MONTGOMERY'),
            tax_parcel_id: String(body['tax_parcel_id'] || 'R72-104-08'),
            months_in_district: 24,
            in_state: true,
          })
        );
      }
      if (url.pathname === '/api/sis/sevis-check') {
        return json(200, verifySevisCourseLoad({ sevis_id: 'N00123456', total_credits: Number(body['total_credits'] ?? 12), online_credits: Number(body['online_credits'] ?? 3) }));
      }
      if (url.pathname === '/api/sis/grade-change') {
        return json(
          200,
          submitAndApproveGradeChange(core, COMMITTEE_CTX, {
            attempt_id: String(body['attempt_id'] || ''),
            new_grade: String(body['new_grade'] || 'A'),
            reason: 'Faculty/Dean verified rubric recalculation',
            dean_approved: true,
            registrar_approved: true,
          })
        );
      }
      if (url.pathname === '/api/sis/conflict-check') {
        return json(200, checkScheduleTimeAndTravelConflict({
          section_a: { campus: 'MAIN', days: 'MW', start_min: 540, end_min: 620 },
          section_b: { campus: 'SAT-NORTH', days: 'MW', start_min: 640, end_min: 720 },
        }));
      }
      if (url.pathname === '/api/curriculum/articulation') {
        return json(200, mapArticulationAndStackablePath(core, COMMITTEE_CTX, {
          cert_code: 'CERT-LPN',
          associate_code: 'AAS-NURS',
          university_partner: 'Wright State University',
          bachelor_code: 'BSN-COMPLETION',
          credits_transferred: 64,
        }));
      }
      if (url.pathname === '/api/curriculum/oer-tag') {
        return json(200, tagCourseOerAndTransferModule(core, COMMITTEE_CTX, {
          course_code: String(body['course_code'] || 'ENG-101'),
          ztc_oer: true,
          state_transfer_tag: 'OT36-TME001',
        }));
      }
      if (url.pathname === '/api/lms/lti-register') {
        return json(200, registerLti13Tool(core, FACULTY_CTX, {
          tool_name: String(body['tool_name'] || 'ATI Nursing Virtual Lab'),
          target_link_uri: String(body['target_link_uri'] || 'https://lti.atitesting.com/launch'),
          course_id: String(body['course_id'] || 'NUR-201'),
        }));
      }
      if (url.pathname === '/api/lms/wcag-check') {
        return json(200, checkWcagUploadAccessibility({
          asset_name: String(body['asset_name'] || 'Syllabus-NUR201.pdf'),
          has_alt_text: body['has_alt_text'] !== false,
          has_captions: body['has_captions'] !== false,
          contrast_ratio: Number(body['contrast_ratio'] ?? 7.1),
          tagged_pdf: body['tagged_pdf'] !== false,
        }));
      }
      if (url.pathname === '/api/lms/ada-multiplier') {
        return json(200, applyAdaQuizMultiplier(core, ADVISOR_CTX, {
          student_id: String(body['student_id'] || 'stu:1001'),
          multiplier: Number(body['multiplier'] ?? 1.5),
          base_minutes: Number(body['base_minutes'] ?? 60),
          approved_by_sas: 'SAS-Office',
        }));
      }
      if (url.pathname === '/api/lms/blueprint-sync') {
        return json(200, propagateBlueprintShellUpdate(core, COMMITTEE_CTX, {
          master_course_id: 'NUR-201-MASTER',
          target_sections: ['NUR-201-01', 'NUR-201-02'],
          change_summary: 'Updated Fall 2026 ISMP high-alert med list',
        }));
      }
      if (url.pathname === '/api/lms/kr20') {
        return json(200, computeExamPsychometricsKr20([[1,1,1,0],[1,1,0,0],[1,0,0,0],[0,0,0,0]]));
      }
      if (url.pathname === '/api/finaid/pell-simplification') {
        return json(200, calculateFafsaSimplificationPell({
          max_pell_cents: 739500,
          sai_cents: Number(body['sai_cents'] ?? 150000),
          enrolled_credits: Number(body['enrolled_credits'] ?? 9),
        }));
      }
      if (url.pathname === '/api/finaid/cod-batch') {
        return json(200, generateCodXmlBatch(core, ADVISOR_CTX, { student_ids: ['stu:1001', 'stu:1002'] }));
      }
      if (url.pathname === '/api/finaid/fws-split') {
        return json(200, processFwsPayrollSplit(core, ADVISOR_CTX, {
          student_id: String(body['student_id'] || 'stu:1001'),
          gross_cents: Number(body['gross_cents'] ?? 40000),
          is_community_service: true,
        }));
      }
      if (url.pathname === '/api/purchasing/w9-sam') {
        return json(200, verifyVendorW9AndSamCompliance(core, COMMITTEE_CTX, {
          vendor_id: String(body['vendor_id'] || 'VND-MEDTECH'),
          tin_masked: '***-**-4821',
          sam_excluded: false,
        }));
      }
      if (url.pathname === '/api/advising/sms-nudge') {
        return json(200, sendTwoWayStudentSmsNudge(core, ADVISOR_CTX, {
          student_id: String(body['student_id'] || 'stu:1003'),
          campaign: 'FAFSA-Priority-Nudge',
          message_body: 'Hi Carlos, your advisor has drop-in hours today 2-4pm.',
          opted_in: true,
        }));
      }
      if (url.pathname === '/api/advising/case-note') {
        return json(200, recordCompartmentedCaseNote(core, ADVISOR_CTX, {
          student_id: String(body['student_id'] || 'stu:1003'),
          compartment: 'ADVISING',
          note_text: 'Reviewed corequisite math schedule and transit pass.',
        }));
      }
      if (url.pathname === '/api/advising/apprenticeship-match') {
        return json(200, matchStudentToApprenticeship(core, ADVISOR_CTX, {
          student_id: String(body['student_id'] || 'stu:1001'),
          program_code: 'AAS-NURS',
          employer_name: 'Miami Valley Hospital',
          wage_cents_hr: 2650,
        }));
      }
      if (url.pathname === '/api/hr/ats-blind') {
        return json(200, submitBlindAtsApplication(core, COMMITTEE_CTX, { requisition_id: 'REQ-NUR-2026', applicant_alias: 'Candidate #A-41', masked_pii: true, rubric_score: 92 }));
      }
      if (url.pathname === '/api/hr/aca-check') {
        return json(200, evaluateAca1095CLookback({ adjunct_id: 'fac:adjunct-9', avg_weekly_hours: Number(body['avg_weekly_hours'] ?? 28) }));
      }
      if (url.pathname === '/api/hr/pension') {
        return json(200, computeStatePensionAndTaxWithholding({ gross_cents: 250000, pension_system: 'STRS' }));
      }
      if (url.pathname === '/api/aux/pm-schedule') {
        return json(200, scheduleRecurringPmWorkOrder(core, FACULTY_CTX, { campus_id: 'MAIN', room_id: 'rm-main-sim1', asset_tag: 'HVAC-01', interval_days: 30, summary: 'Monthly HEPA filter inspection' }));
      }
      if (url.pathname === '/api/aux/marc-ill') {
        return json(200, catalogLibraryMarc21AndIll(core, ADVISOR_CTX, { isbn: '978-0-13-5188', title: 'Clinical Nursing Skills', marc_tag_245: '245 10 $a Clinical Nursing Skills', ill_partner_college: 'Columbus State CC' }));
      }
      if (url.pathname === '/api/sbdc/impact') {
        return json(200, recordSbdcCounselingAndCapital(core, ADVISOR_CTX, {
          client_alias: String(body['client_alias'] || 'Dayton Precision CNC LLC'),
          form_641_signed: body['form_641_signed'] !== false,
          counseling_hours: Number(body['counseling_hours'] ?? 4.5),
          capital_type: (String(body['capital_type'] || 'SBA_7A') as 'SBA_7A' | 'SBA_504' | 'EQUITY'),
          capital_cents: Number(body['capital_cents'] ?? 25000000),
          jobs_created: Number(body['jobs_created'] ?? 6),
        }));
      }
      if (url.pathname === '/api/police/cad-clery') {
        return json(200, dispatchCampusPoliceCadAndClery(core, COMMITTEE_CTX, {
          unit_id: String(body['unit_id'] || 'UNIT-04'),
          parcel_type: (String(body['parcel_type'] || 'ON_CAMPUS') as 'ON_CAMPUS' | 'PUBLIC_PROPERTY' | 'NONCAMPUS'),
          offense: String(body['offense'] || 'Medical Assist / Escort'),
          victim_pii_redacted: body['victim_pii_redacted'] !== false,
        }));
      }
      if (url.pathname === '/api/legal/foia-redact') {
        return json(200, applyFoiaRapidReviewRedaction({ request_id: 'FOIA-2026-18', exemption_code: 'FERPA / PII', pii_patterns_found: 14, source_isolated: true }));
      }
      if (url.pathname === '/api/media/caption-sla') {
        return json(200, trackMediaCaptioningSla({ video_id: 'VID-NUR201-03', course_has_ada_student: true, turnaround_hours: 18 }));
      }
      if (url.pathname === '/api/consortium/settle') {
        return json(200, settleConsortiumConcurrentEnrollment(core, ADVISOR_CTX, { student_id: 'stu:1001', home_college: 'ZTHR-MAIN', host_college: 'SISTER-RURAL-CC', credits: 3, aid_transfer_cents: 40500 }));
      }
      if (url.pathname === '/api/studentlife/pantry') {
        return json(200, recordBasicNeedsPantryVisit(core, ADVISOR_CTX, { anonymous_token: 'ANON-882', item_category: 'FOOD_PANTRY' }));
      }
      if (url.pathname === '/api/studentlife/njcaa') {
        return json(200, verifyNjcaaAthleticEligibility(core, { student_id: String(body['student_id'] || 'stu:1001'), sport: 'Women Basketball', physical_valid: true }));
      }
      if (url.pathname === '/api/studentlife/sga-expense') {
        return json(200, postSgaClubAgencyExpense(core, ADVISOR_CTX, { club_name: 'Student Nurses Assoc', amount_cents: 12000, advisor_approved: true }));
      }
      if (url.pathname === '/api/foundation/gift-endowment') {
        return json(200, recordFoundationGiftAndEndowmentPayout(core, COMMITTEE_CTX, {
          donor_name: String(body['donor_name'] || 'Kettering Civic Fund'),
          fund_name: String(body['fund_name'] || 'Nursing First-Gen Endowment'),
          gift_cents: Number(body['gift_cents'] ?? 5000000),
          endowment_principal_cents: Number(body['endowment_principal_cents'] ?? 25000000),
        }));
      }
      if (url.pathname === '/api/foundation/scholarship-match') {
        return json(200, matchFoundationScholarships({ student_id: String(body['student_id'] || 'stu:1001'), gpa: 3.7, county: 'MONTGOMERY', first_gen: true, thank_you_submitted: true }));
      }
      if (url.pathname === '/api/ir/fvt-ge') {
        return json(200, evaluateFederalGainfulEmploymentFvt({ median_annual_debt_cents: 420000, median_annual_earnings_cents: 6800000 }));
      }
      if (url.pathname === '/api/ir/hlc-evidence') {
        return json(200, mapHlcAssuranceEvidence(core, COMMITTEE_CTX, { criterion_code: '4.B', artifact_title: 'NUR-201 Non-Compensatory Rubric IRR', verified_digest: 'sha256:verified' }));
      }
      if (url.pathname === '/api/docs/system-training/run') {
        const ak = body['author_kind'] === 'human' ? 'human' : 'system_hook';
        return json(200, generateAndVerifySystemDocsAndTraining(core, COMMITTEE_CTX, ak));
      }
      if (url.pathname === '/api/workflows/student-lifecycle') {
        return json(200, runStudentEnrollmentToAidToClassroomFlow(core, ADVISOR_CTX, {
          student_id: String(body['student_id'] || 'stu:1002'),
          crn: String(body['crn'] || '41201'),
          hs_gpa: Number(body['hs_gpa'] ?? 3.2),
        }));
      }
      if (url.pathname === '/api/workflows/curriculum-to-lms') {
        return json(200, runCurriculumToClassroomToBookstoreFlow(core, COMMITTEE_CTX, {
          crn: String(body['crn'] || String(42000 + Math.floor(Math.random() * 900))),
          course_code: String(body['course_code'] || 'NUR-240'),
          title: String(body['title'] || 'Community Health Nursing Practicum'),
          isbn: String(body['isbn'] || 'OER-NUR240-OPEN'),
          unit_price_cents: Number(body['unit_price_cents'] ?? 0),
        }));
      }
      if (url.pathname === '/api/workflows/facility-to-board') {
        return json(200, runFacilityIssueToGlToBoardFlow(core, COMMITTEE_CTX, {
          room_id: String(body['room_id'] || 'rm-main-sim1'),
          asset_tag: String(body['asset_tag'] || 'AUTOCLAVE-02'),
          summary: String(body['summary'] || 'Sterilizer gasket replacement & GL reconciliation'),
          cost_cents: Number(body['cost_cents'] ?? 6500),
        }));
      }
      if (url.pathname === '/api/directory/upsert') {
        return json(200, upsertDirectoryEntry(core, COMMITTEE_CTX, {
          entry_id: body['entry_id'] ? String(body['entry_id']) : undefined,
          full_name: String(body['full_name'] || ''),
          title: String(body['title'] || ''),
          department: String(body['department'] || ''),
          campus_id: String(body['campus_id'] || 'MAIN'),
          phone: String(body['phone'] || ''),
          email: String(body['email'] || ''),
        }));
      }
      if (url.pathname === '/api/directory/delete') {
        return json(200, deleteDirectoryEntry(core, COMMITTEE_CTX, String(body['entry_id'] || '')));
      }
      if (url.pathname === '/api/launchpad/active-student') {
        const sid = String(body['student_id'] || 'stu:1001');
        core.recordLedger(ADVISOR_CTX, 'ui.active_student_pushed', 'OPS', { student_id: sid });
        return json(200, getBannerWorkdayLaunchpad(core, sid));
      }
      if (url.pathname === '/api/campus-aux/room-book') {
        try {
          return json(200, bookFacilityRoomSlot(core, FACULTY_CTX, {
            room_id: String(body['room_id'] || 'rm-main-sim1'),
            title: String(body['title'] || 'Nursing Sim Lab'),
            start_iso: String(body['start_iso'] || '2026-10-16T09:00:00Z'),
            end_iso: String(body['end_iso'] || '2026-10-16T11:00:00Z'),
          }));
        } catch (err) {
          return json(400, { error: (err as Error).message });
        }
      }
      if (url.pathname === '/api/foundation/award-scholarship') {
        try {
          return json(200, awardFoundationScholarshipToStudent(core, COMMITTEE_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            fund_name: String(body['fund_name'] || 'Nursing First-Gen Endowment'),
            amount_cents: Number(body['amount_cents'] ?? 50000),
            thank_you_submitted: body['thank_you_submitted'] !== false,
          }));
        } catch (err) {
          return json(400, { error: (err as Error).message });
        }
      }
      if (url.pathname === '/api/studentlife/pantry-inventory') {
        try {
          return json(200, restockOrDispensePantryItem(core, ADVISOR_CTX, {
            item_name: String(body['item_name'] || 'Shelf-Stable Family Meal Box'),
            category: String(body['category'] || 'FOOD_PANTRY'),
            delta_qty: Number(body['delta_qty'] ?? -1),
          }));
        } catch (err) {
          return json(400, { error: (err as Error).message });
        }
      }
      if (url.pathname === '/api/police/cad-resolve') {
        try {
          return json(200, resolvePoliceCadIncident(core, COMMITTEE_CTX, {
            cad_id: String(body['cad_id'] || ''),
            disposition: (String(body['disposition'] || 'CLOSED_CLEARED') as 'CLOSED_CLEARED' | 'REFERRED_CONDUCT' | 'MUTUAL_AID_HANDOFF'),
          }));
        } catch (err) {
          return json(400, { error: (err as Error).message });
        }
      }
      if (url.pathname === '/api/enablement/adoption') {
        try {
          return json(200, recordAdoptionProgress(core, COMMITTEE_CTX, {
            metric_id: String(body['metric_id'] || ''),
            delta_proficient: Number(body['delta_proficient'] ?? 1),
          }));
        } catch (err) {
          return json(400, { error: (err as Error).message });
        }
      }
      if (url.pathname === '/api/testing/record-score') {
        try {
          return json(200, recordTestScore(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            exam_family: String(body['exam_family'] || 'ACT') as ExamFamily,
            subtest: String(body['subtest'] || 'Composite / Math'),
            score_value: Number(body['score_value'] ?? 24),
            verification_status: (String(body['verification_status'] || 'OFFICIAL_FEED') as 'OFFICIAL_FEED' | 'SELF_REPORTED' | 'PROCTORED_LOCAL'),
            post_cpl_credit: Boolean(body['post_cpl_credit']),
          }));
        } catch (err) {
          return json(400, { error: (err as Error).message });
        }
      }
      if (url.pathname === '/api/feeds/sync') {
        try {
          return json(200, syncExternalFeed(core, COMMITTEE_CTX, String(body['connector_id'] || '')));
        } catch (err) {
          return json(400, { error: (err as Error).message });
        }
      }
      if (url.pathname === '/api/feeds/quarantine-resolve') {
        try {
          return json(200, resolveQuarantinedFeedRecord(
            core,
            COMMITTEE_CTX,
            String(body['quarantine_id'] || ''),
            (body['action'] === 'REJECTED_INVALID' ? 'REJECTED_INVALID' : 'RESOLVED_POSTED')
          ));
        } catch (err) {
          return json(400, { error: (err as Error).message });
        }
      }
      if (url.pathname === '/api/admin/setup/institution') {
        try {
          return json(200, updateInstitutionConfig(core, COMMITTEE_CTX, {
            institution_name: body['institution_name'] ? String(body['institution_name']) : undefined,
            active_term: body['active_term'] ? String(body['active_term']) : undefined,
            census_date: body['census_date'] ? String(body['census_date']) : undefined,
            in_district_rate_cents: body['in_district_rate_cents'] !== undefined ? Number(body['in_district_rate_cents']) : undefined,
            out_district_rate_cents: body['out_district_rate_cents'] !== undefined ? Number(body['out_district_rate_cents']) : undefined,
            incomplete_lapse_days: body['incomplete_lapse_days'] !== undefined ? Number(body['incomplete_lapse_days']) : undefined,
            room_buffer_minutes: body['room_buffer_minutes'] !== undefined ? Number(body['room_buffer_minutes']) : undefined,
            auto_ipeds_hooks: body['auto_ipeds_hooks'] !== undefined ? Boolean(body['auto_ipeds_hooks']) : undefined,
            auto_docs_drift_guard: body['auto_docs_drift_guard'] !== undefined ? Boolean(body['auto_docs_drift_guard']) : undefined,
          }));
        } catch (err) {
          return json(400, { error: (err as Error).message });
        }
      }
      if (url.pathname === '/api/admin/setup/cut-score') {
        try {
          return json(200, updateCutScoreRule(core, COMMITTEE_CTX, {
            exam_family: String(body['exam_family'] || ''),
            cut_score: Number(body['cut_score']),
            equivalency_txt: body['equivalency_txt'] ? String(body['equivalency_txt']) : undefined,
          }));
        } catch (err) {
          return json(400, { error: (err as Error).message });
        }
      }
      if (url.pathname === '/api/admin/setup/connector-rotate') {
        try {
          return json(200, rotateConnectorSecret(core, COMMITTEE_CTX, {
            connector_id: String(body['connector_id'] || ''),
            endpoint_url: body['endpoint_url'] ? String(body['endpoint_url']) : undefined,
            enabled: body['enabled'] !== undefined ? Boolean(body['enabled']) : undefined,
          }));
        } catch (err) {
          return json(400, { error: (err as Error).message });
        }
      }
      if (url.pathname === '/api/admin/setup/rbac') {
        try {
          return json(200, updateRolePolicy(core, COMMITTEE_CTX, {
            role_id: String(body['role_id'] || ''),
            hipaa_raw_read: body['hipaa_raw_read'] !== undefined ? Boolean(body['hipaa_raw_read']) : undefined,
            grade_override: body['grade_override'] !== undefined ? Boolean(body['grade_override']) : undefined,
            gl_post: body['gl_post'] !== undefined ? Boolean(body['gl_post']) : undefined,
            active: body['active'] !== undefined ? Boolean(body['active']) : undefined,
          }));
        } catch (err) {
          return json(400, { error: (err as Error).message });
        }
      }
    }
    json(404, { error: 'Not found' });
    } catch (err) {
      if (!res.headersSent) json(500, { error: (err as Error).message || 'Internal error' });
    }
  });
  return srv.listen(port);
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}`) {
  const port = Number(process.env['PORT'] || 3080);
  createEduServer(port);
  console.log(`zthr-edu listening on :${port}`);
}
