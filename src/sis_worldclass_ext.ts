import { randomUUID } from 'node:crypto';
import { check as checkWorkflow } from '../blocks/workflow/index.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { seedRealisticSisData } from './sis_engine.ts';

export function initSisWorldclassTables(core: ZthrEduCore): void {
  seedRealisticSisData(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS sis_placement_eval (
      eval_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      hs_gpa REAL NOT NULL,
      math_level TEXT NOT NULL,
      eng_level TEXT NOT NULL,
      rule_applied TEXT NOT NULL,
      evaluated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS va_sco_certification (
      cert_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      chapter TEXT NOT NULL,
      term TEXT NOT NULL,
      certified_credits REAL NOT NULL,
      rate_of_pursuit TEXT NOT NULL,
      status TEXT NOT NULL,
      certified_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS selective_admission_rank (
      rank_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      program_code TEXT NOT NULL,
      composite_score REAL NOT NULL,
      decision TEXT NOT NULL,
      scored_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS grade_change_audit (
      change_id TEXT PRIMARY KEY,
      attempt_id TEXT NOT NULL,
      old_grade TEXT NOT NULL,
      new_grade TEXT NOT NULL,
      reason TEXT NOT NULL,
      r2t4_recheck_needed INTEGER NOT NULL,
      approved_by TEXT NOT NULL,
      changed_at TEXT NOT NULL
    );
  `);
}

export function evaluateMultipleMeasuresPlacement(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; hs_gpa: number; act_math?: number; accuplacer_math?: number; act_eng?: number; accuplacer_write?: number }
) {
  initSisWorldclassTables(core);
  const mathReady = args.hs_gpa >= 2.7 || (args.act_math ?? 0) >= 22 || (args.accuplacer_math ?? 0) >= 263;
  const engReady = args.hs_gpa >= 2.6 || (args.act_eng ?? 0) >= 18 || (args.accuplacer_write ?? 0) >= 250;
  const mathLevel = mathReady ? 'college_ready' : 'coreq_needed';
  const engLevel = engReady ? 'college_ready' : 'coreq_needed';
  const ruleApplied = args.hs_gpa >= 2.7 ? 'Multiple-Measures HS GPA >= 2.7' : 'Placement Test / Coreq Default-to-Success';

  core.gov
    .prepare(`UPDATE student SET placement_math_level = ?, placement_eng_level = ? WHERE student_id = ?`)
    .run(mathLevel, engLevel, args.student_id);

  const evalId = `plc:${randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  core.gov
    .prepare(`INSERT INTO sis_placement_eval (eval_id, student_id, hs_gpa, math_level, eng_level, rule_applied, evaluated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(evalId, args.student_id, args.hs_gpa, mathLevel, engLevel, ruleApplied, now);

  core.recordLedger(ctx, 'sis.multiple_measures_placement', 'FERPA', { student_id: args.student_id, mathLevel, engLevel, ruleApplied });
  return { eval_id: evalId, student_id: args.student_id, math_level: mathLevel, eng_level: engLevel, rule_applied: ruleApplied };
}

export function verifyTaxDistrictResidency(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; county: string; tax_parcel_id: string; months_in_district: number; in_state: boolean }
) {
  initSisWorldclassTables(core);
  const inDistrictCounties = ['MONTGOMERY', 'GREENE', 'CLARK'];
  const residency =
    inDistrictCounties.includes(args.county.toUpperCase()) && args.months_in_district >= 6 && args.tax_parcel_id.trim().length > 0
      ? 'in_district'
      : args.in_state
        ? 'out_of_district'
        : 'out_of_state';

  core.gov.prepare(`UPDATE sis_student SET residency = ? WHERE student_id = ?`).run(residency, args.student_id);
  core.recordLedger(ctx, 'sis.tax_district_residency_verified', 'FERPA', {
    student_id: args.student_id,
    county: args.county,
    residency,
  });
  return { student_id: args.student_id, residency, tax_parcel_id: args.tax_parcel_id };
}

export function certifyVaGiBillEnrollment(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; chapter: 'CH33_POST911' | 'CH31_VRE' | 'CH30' | 'CH35'; term: string }
) {
  initSisWorldclassTables(core);
  const row = core.gov
    .prepare(`SELECT COALESCE(SUM(credits), 0) AS cr FROM sis_transcript WHERE student_id = ? AND status = 'in_progress'`)
    .get(args.student_id) as { cr: number };
  const credits = row.cr;
  const rop = credits >= 12 ? 'FULL_TIME_100' : credits >= 9 ? 'THREE_QUARTER_75' : credits >= 6 ? 'HALF_TIME_50' : 'LESS_THAN_HALF';
  const certId = `va:${randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  core.gov
    .prepare(
      `INSERT INTO va_sco_certification (cert_id, student_id, chapter, term, certified_credits, rate_of_pursuit, status, certified_at)
       VALUES (?, ?, ?, ?, ?, ?, 'CERTIFIED_SCO', ?)`
    )
    .run(certId, args.student_id, args.chapter, args.term, credits, rop, now);
  core.recordLedger(ctx, 'sis.va_sco_certified', 'FERPA', { cert_id: certId, student_id: args.student_id, credits, rop });
  return { cert_id: certId, certified_credits: credits, rate_of_pursuit: rop, status: 'CERTIFIED_SCO' };
}

export function verifySevisCourseLoad(args: { sevis_id: string; total_credits: number; online_credits: number }) {
  const fullTimeOk = args.total_credits >= 12;
  const onlineRuleOk = args.online_credits <= 3; // Max 1 online course (3 cr) counts toward 12-cr F-1 floor
  const compliant = fullTimeOk && onlineRuleOk;
  return {
    sevis_id: args.sevis_id,
    compliant,
    reason: compliant
      ? 'SEVIS F-1 full-course-of-study compliant (>= 12 credits, <= 3 online credits).'
      : 'SEVIS F-1 violation: requires >= 12 total credits and at most 3 online credits toward full-time floor.',
  };
}

export function scoreSelectiveAdmissionCandidate(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; program_code: string; teas_score: number; gpa: number; healthcare_hours: number; in_district: boolean }
) {
  initSisWorldclassTables(core);
  // Deterministic 100-point rubric: TEAS (40%), GPA (40%), Healthcare Exp (10%), In-District (10%)
  const composite = Number(
    (
      Math.min(100, args.teas_score) * 0.4 +
      (Math.min(4.0, args.gpa) / 4.0) * 40 +
      Math.min(10, args.healthcare_hours / 50) +
      (args.in_district ? 10 : 0)
    ).toFixed(2)
  );
  const decision = composite >= 78 ? 'ADMIT_COHORT' : composite >= 68 ? 'ALTERNATE_WAITLIST' : 'PREREQ_COACHING';
  const rankId = `rnk:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO selective_admission_rank (rank_id, student_id, program_code, composite_score, decision, scored_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(rankId, args.student_id, args.program_code, composite, decision, new Date().toISOString());
  core.recordLedger(ctx, 'admissions.selective_ranked', 'FERPA', { rank_id: rankId, student_id: args.student_id, composite, decision });
  return { rank_id: rankId, composite_score: composite, decision };
}

export function runReverseTransferSweep(core: ZthrEduCore, ctx: CallerContext) {
  initSisWorldclassTables(core);
  const rows = core.gov
    .prepare(
      `SELECT student_id, COALESCE(SUM(credits), 0) AS completed_credits
       FROM sis_transcript WHERE status = 'completed' AND grade IN ('A','B','C')
       GROUP BY student_id`
    )
    .all() as Array<{ student_id: string; completed_credits: number }>;

  const candidates = rows.map((r) => ({
    student_id: r.student_id,
    completed_credits: r.completed_credits,
    eligible_award: r.completed_credits >= 15 ? 'Embedded Healthcare Foundations Certificate (Auto-Conferral Eligible)' : 'In Progress',
  }));
  core.recordLedger(ctx, 'registrar.reverse_transfer_sweep', 'OPS', { scanned: candidates.length });
  return { scanned: candidates.length, candidates };
}

export function submitAndApproveGradeChange(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { attempt_id: string; new_grade: string; reason: string; dean_approved: boolean; registrar_approved: boolean }
) {
  initSisWorldclassTables(core);
  const flowIssues = checkWorkflow({
    name: 'grade_change',
    start: 'SUBMITTED',
    final: ['APPROVED', 'REJECTED'],
    approvals: [{ state: 'SUBMITTED', approvers: 2, roles: ['dean', 'registrar'], onApproved: 'APPROVED', onRejected: 'REJECTED' }],
    transitions: [],
  });
  if (flowIssues.length > 0) throw new Error(`Invalid grade-change workflow: ${flowIssues.join(', ')}`);
  if (!args.dean_approved || !args.registrar_approved) {
    throw new Error('Grade change requires dual electronic sign-off from both Dean and Registrar');
  }
  const existing = core.gov
    .prepare(`SELECT attempt_id, grade FROM sis_transcript WHERE attempt_id = ?`)
    .get(args.attempt_id) as { attempt_id: string; grade: string } | undefined;
  if (!existing) throw new Error(`Transcript attempt ${args.attempt_id} not found`);

  const r2t4Recheck = args.new_grade === 'W' || args.new_grade === 'F' ? 1 : 0;
  core.gov.prepare(`UPDATE sis_transcript SET grade = ? WHERE attempt_id = ?`).run(args.new_grade, args.attempt_id);
  const changeId = `gch:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(
      `INSERT INTO grade_change_audit (change_id, attempt_id, old_grade, new_grade, reason, r2t4_recheck_needed, approved_by, changed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(changeId, args.attempt_id, existing.grade, args.new_grade, args.reason, r2t4Recheck, ctx.user_id, new Date().toISOString());

  core.recordLedger(ctx, 'registrar.grade_changed', 'FERPA', {
    change_id: changeId,
    attempt_id: args.attempt_id,
    old_grade: existing.grade,
    new_grade: args.new_grade,
    r2t4_recheck_needed: Boolean(r2t4Recheck),
  });
  return { change_id: changeId, old_grade: existing.grade, new_grade: args.new_grade, r2t4_recheck_needed: Boolean(r2t4Recheck) };
}

export function checkScheduleTimeAndTravelConflict(args: {
  section_a: { campus: string; days: string; start_min: number; end_min: number };
  section_b: { campus: string; days: string; start_min: number; end_min: number };
}) {
  const sharedDay = [...args.section_a.days].some((d) => args.section_b.days.includes(d));
  if (!sharedDay) return { conflict: false, reason: 'No overlapping meeting days.' };

  const overlap = args.section_a.start_min < args.section_b.end_min && args.section_b.start_min < args.section_a.end_min;
  if (overlap) return { conflict: true, reason: 'Direct meeting time overlap.' };

  const gap = Math.max(args.section_a.start_min - args.section_b.end_min, args.section_b.start_min - args.section_a.end_min);
  if (args.section_a.campus !== args.section_b.campus && gap < 35) {
    return { conflict: true, reason: `Cross-campus travel buffer violation (${gap} min < 35 min required between ${args.section_a.campus} and ${args.section_b.campus}).` };
  }
  return { conflict: false, reason: 'Schedule and cross-campus travel buffer clear.' };
}
