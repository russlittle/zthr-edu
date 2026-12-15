import type { CallerContext, ZthrEduCore } from './core.ts';
import { createScheduleSection } from './admin_controls.ts';
import { adoptCourseText, assignAndCloseWorkOrder, createWorkOrder } from './campus_aux_ops.ts';
import { validateFederalCreditHourRatio } from './curriculum_cmt_ext.ts';
import { generateAndVerifySystemDocsAndTraining } from './docs_training_engine.ts';
import { applyPaymentOrAid } from './enrollment_money.ts';
import { calculateFafsaSimplificationPell, computeGasbFundTrialBalance } from './finaid_gasb_ext.ts';
import { generateAndVerifyComplianceHooks } from './ipeds_compliance_hooks.ts';
import { recordQrAttendanceAndSyncLda } from './lms_engine_ext.ts';
import { propagateBlueprintShellUpdate } from './lms_worldclass_ext.ts';
import { registerStudentByCrn } from './sis_engine.ts';
import { evaluateMultipleMeasuresPlacement } from './sis_worldclass_ext.ts';

/**
 * Pipeline 1: Student Enrollment -> Placement -> CRN Registration -> FAFSA Pell -> LMS LDA -> IPEDS & Docs Hooks
 */
export function runStudentEnrollmentToAidToClassroomFlow(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; crn: string; hs_gpa: number }
) {
  const placement = evaluateMultipleMeasuresPlacement(core, ctx, { student_id: args.student_id, hs_gpa: args.hs_gpa });
  const reg = registerStudentByCrn(core, ctx, args.student_id, args.crn);
  const pell = calculateFafsaSimplificationPell({ max_pell_cents: 739500, sai_cents: 120000, enrolled_credits: 12 });
  const aidPosted = applyPaymentOrAid(core, ctx, { student_id: args.student_id, source: 'pell_title_iv', amount_cents: pell.term_disbursable_pell_cents });
  const lda = recordQrAttendanceAndSyncLda(core, ctx, {
    crn: args.crn,
    student_id: args.student_id,
    session_date: new Date().toISOString().slice(0, 10),
    present: true,
  });
  const ipeds = generateAndVerifyComplianceHooks(core, ctx, 'system_hook');
  const docs = generateAndVerifySystemDocsAndTraining(core, ctx, 'system_hook');

  return {
    pipeline: 'STUDENT_ENROLLMENT_TO_AID_TO_CLASSROOM',
    steps_completed: 6,
    placement,
    registration: reg,
    pell_award: pell,
    bursar_aid_posted: aidPosted,
    lms_lda_sync: lda,
    ipeds_snapshot_id: ipeds.snapshot_id,
    docs_snapshot_id: docs.doc_id,
  };
}

/**
 * Pipeline 2: Curriculum 34 CFR 600.2 -> Section Schedule -> HEOA Bookstore/OER -> LMS Blueprint -> Docs Hooks
 */
export function runCurriculumToClassroomToBookstoreFlow(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { crn: string; course_code: string; title: string; isbn: string; unit_price_cents: number }
) {
  const creditCheck = validateFederalCreditHourRatio({ credits: 4, lecture_hours_per_week: 3, lab_hours_per_week: 2, clinical_hours_per_week: 0 });
  if (!creditCheck.compliant) throw new Error(creditCheck.reason);

  const section = createScheduleSection(core, ctx, {
    crn: args.crn,
    term: '2026FA',
    course_code: args.course_code,
    section_no: '09',
    title: args.title,
    modality: 'credit',
    instr_method: 'HYB',
    credits: 4,
    contact_hours: 5,
    days_times: 'TR 10:00-12:15',
    room: 'HS-210',
    campus: 'Main Campus',
    instructor: 'Prof. Keller',
    capacity: 16,
  });
  const bookstore = adoptCourseText(core, ctx, {
    course_id: args.course_code,
    isbn: args.isbn,
    title: `${args.title} Canonical Text`,
    author: 'ZTHR Open Faculty',
    unit_price_cents: args.unit_price_cents,
    oer_free: args.unit_price_cents === 0,
  });
  const blueprint = propagateBlueprintShellUpdate(core, ctx, {
    master_course_id: `${args.course_code}-MASTER`,
    target_sections: [`${args.course_code}-09`],
    change_summary: `Synced ${args.course_code} canonical syllabus & HEOA ISBN ${args.isbn}`,
  });
  const docs = generateAndVerifySystemDocsAndTraining(core, ctx, 'system_hook');

  return {
    pipeline: 'CURRICULUM_TO_SCHEDULE_TO_BOOKSTORE_TO_LMS',
    steps_completed: 5,
    credit_check: creditCheck,
    section,
    bookstore,
    blueprint,
    docs_snapshot_id: docs.doc_id,
  };
}

/**
 * Pipeline 3: Facilities CMMS Work Order -> Double-Entry GL Closeout -> GASB Trial Balance -> IPEDS & Docs Hooks
 */
export function runFacilityIssueToGlToBoardFlow(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { room_id: string; asset_tag: string; summary: string; cost_cents: number }
) {
  const wo = createWorkOrder(core, ctx, {
    campus_id: 'MAIN',
    room_id: args.room_id,
    asset_tag: args.asset_tag,
    priority: 'HIGH',
    summary: args.summary,
  });
  const closed = assignAndCloseWorkOrder(core, ctx, {
    wo_id: wo.wo_id,
    assigned_to: 'tech:morales',
    resolution_notes: 'Completed via cohesive CMMS->GL->Board pipeline',
    cost_cents: args.cost_cents,
  });
  const gasb = computeGasbFundTrialBalance(core);
  const ipeds = generateAndVerifyComplianceHooks(core, ctx, 'system_hook');
  const docs = generateAndVerifySystemDocsAndTraining(core, ctx, 'system_hook');

  return {
    pipeline: 'FACILITIES_CMMS_TO_GL_TO_BOARD_COMPLIANCE',
    steps_completed: 5,
    work_order_opened: wo.wo_id,
    work_order_closed: closed,
    gasb_journals: gasb.total_journals,
    ipeds_snapshot_id: ipeds.snapshot_id,
    docs_snapshot_id: docs.doc_id,
  };
}
