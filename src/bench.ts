import { getCanonCourses, type CourseOutcome } from './canon.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';

export type CourseVariantId = 'structured' | 'applied' | 'accelerated';

export interface CourseVariantShell {
  readonly variant: CourseVariantId;
  readonly label: string;
  readonly target_audience: string;
  readonly mobile_first: true;
  readonly modules: readonly { week_or_unit: string; title: string; udl_modes: readonly string[]; formative_gate: string }[];
  readonly locked_outcome_ids: readonly string[];
  readonly default_syllabus_late_policy: string;
}

export function getThreeCourseVariants(core: ZthrEduCore, courseId: string): CourseVariantShell[] {
  const course = getCanonCourses(core).find((c) => c.course_id === courseId);
  if (!course) throw new Error(`404 NOT FOUND: Unknown Canon course ${courseId}`);
  const outcomeIds = course.outcomes.map((o) => o.outcome_id);

  return [
    {
      variant: 'structured',
      label: '1. Structured & Scaffolded (Default)',
      target_audience: 'Gateway learners, working-adult part-time students, adjunct day-one ready',
      mobile_first: true,
      modules: [
        { week_or_unit: 'Week 1', title: `${course.course_id} Foundations & Worked Examples`, udl_modes: ['mobile-text', 'audio-summary', 'worked-calc'], formative_gate: 'Low-stakes self-check (unlimited retries)' },
        { week_or_unit: 'Week 2', title: 'Guided Practice & Rubric Pre-Check', udl_modes: ['interactive-case', 'voice-reflection'], formative_gate: 'Companion proofread before summative upload' },
      ],
      locked_outcome_ids: outcomeIds,
      default_syllabus_late_policy: 'Late submissions accepted within 48 hours of due date with 10% deduction if you notify the instructor before 5:00 PM.',
    },
    {
      variant: 'applied',
      label: '2. Applied / Clinical & Sim-Lab',
      target_audience: 'Hands-on CTE/Nursing cohorts, clinical/lab-first instruction',
      mobile_first: true,
      modules: [
        { week_or_unit: 'Lab 1', title: `${course.course_id} Sim-Suite Safety & SBAR Case`, udl_modes: ['sim-scenario', 'photo-checkoff', 'mobile-checklist'], formative_gate: 'Peer & preceptor formative debrief' },
        { week_or_unit: 'Lab 2', title: 'Live Dosage / Contraindication Audit', udl_modes: ['case-artifact', 'clinical-calc'], formative_gate: 'Zero-error safety checkoff' },
      ],
      locked_outcome_ids: outcomeIds,
      default_syllabus_late_policy: 'Sim-lab checkoffs must be rescheduled within 72 hours; clinical safety standards are non-waivable.',
    },
    {
      variant: 'accelerated',
      label: '3. Accelerated / Competency & CPL',
      target_audience: 'LPNs, paramedics, military medics, working adults demonstrating prior mastery',
      mobile_first: true,
      modules: [
        { week_or_unit: 'Gate 1', title: `${course.course_id} Diagnostic Pre-Check`, udl_modes: ['diagnostic-eval', 'mobile-portfolio'], formative_gate: 'Score >= 85% unlocks direct summative evidence' },
        { week_or_unit: 'Gate 2', title: 'Direct Competency / CPL Evidence Submission', udl_modes: ['portfolio-artifact', 'challenge-exam'], formative_gate: 'Evaluated blind against locked Canon rubric' },
      ],
      locked_outcome_ids: outcomeIds,
      default_syllabus_late_policy: 'Self-paced within term census window; summative attempts require 48-hour cooldown + remediation review.',
    },
  ];
}

/**
 * Academic Freedom Boundary:
 * Faculty can customize pedagogy/delivery in working.db, but CANNOT alter locked Canon outcomes/standards.
 */
export function saveFacultyShell(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { section_id: string; course_id: string; variant: CourseVariantId; syllabus_late_policy: string; pedagogy_notes: string[] }
): { ok: true; shell_id: string } {
  if (ctx.role !== 'faculty' && ctx.role !== 'canon_committee') {
    throw new Error('403 FORBIDDEN: Only faculty may configure section pedagogy shells');
  }
  const shellId = `shell:${args.section_id}`;
  core.work
    .prepare(
      `INSERT OR REPLACE INTO faculty_course_shell (shell_id, course_id, section_id, faculty_id, variant, syllabus_late_policy, pedagogy_notes_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(shellId, args.course_id, args.section_id, ctx.user_id, args.variant, args.syllabus_late_policy, JSON.stringify(args.pedagogy_notes), new Date().toISOString());
  core.appendWorking(ctx, 'bench.faculty_shell_updated', { section_id: args.section_id, variant: args.variant });
  return { ok: true, shell_id: shellId };
}

export function attemptModifyCanonStandard(core: ZthrEduCore, ctx: CallerContext, courseId: string): void {
  if (ctx.role !== 'canon_committee') {
    core.recordLedger(ctx, 'canon.unauthorized_mutation_blocked', 'CANON', { course_id: courseId, role: ctx.role });
    throw new Error(`403 FORBIDDEN: ${ctx.role} has full Academic Freedom in Bench, but cannot alter locked Canon standard ${courseId}`);
  }
}

export interface CompanionResponse {
  readonly allowed: boolean;
  readonly mode: 'anti_ghostwriting_block' | 'rubric_proofread' | 'syllabus_advocate' | 'socratic_tutor';
  readonly message: string;
  readonly missing_criteria?: readonly string[];
}

/**
 * Student Companion Agent (Deterministic-First + Anti-Ghostwriting Lock):
 * Refuses to write graded work; provides Socratic hints, rubric proofreads, and syllabus-aware advocacy.
 */
export function runStudentCompanion(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { course_id: string; section_id: string; prompt: string; draft_text?: string }
): CompanionResponse {
  const p = args.prompt.trim();
  if (/\b(write\s+my|do\s+my\s+(?:homework|assignment|essay|exam)|give\s+me\s+the\s+answer|solve\s+this\s+for\s+me)\b/i.test(p)) {
    core.appendWorking(ctx, 'companion.ghostwrite_blocked', { section_id: args.section_id });
    return {
      allowed: false,
      mode: 'anti_ghostwriting_block',
      message: 'I cannot write graded assignments or give direct exam answers. Share your draft or tell me which step you are stuck on and I will coach you against the rubric.',
    };
  }

  if (/\b(late|missed|extension|syllabus|due|deadline)\b/i.test(p)) {
    const shell = core.work
      .prepare(`SELECT syllabus_late_policy FROM faculty_course_shell WHERE section_id = ?`)
      .get(args.section_id) as { syllabus_late_policy: string } | undefined;
    const policy = shell?.syllabus_late_policy ?? 'Check your section syllabus or message your instructor promptly.';
    return {
      allowed: true,
      mode: 'syllabus_advocate',
      message: `Syllabus Advocacy Check (${args.section_id}): ${policy} If an outside barrier (work shift, childcare, illness) caused the miss, I can also match you to Beacon support options.`,
    };
  }

  const course = getCanonCourses(core).find((c) => c.course_id === args.course_id);
  const outcome: CourseOutcome | undefined = course?.outcomes[0];
  if (args.draft_text && outcome) {
    const draftLower = args.draft_text.toLowerCase();
    const missing = outcome.criteria
      .filter((c) => {
        const words = c.description.toLowerCase().split(/\W+/).filter((w) => w.length >= 5);
        return !words.some((w) => draftLower.includes(w));
      })
      .map((c) => `${c.id}: ${c.description}`);
    return {
      allowed: true,
      mode: 'rubric_proofread',
      missing_criteria: missing,
      message: missing.length
        ? `Pre-Submission Proofread against ${outcome.outcome_id}: Your draft is missing clear evidence for ${missing.length} criterion(a). Add your own reasoning before submitting.`
        : `Pre-Submission Proofread against ${outcome.outcome_id}: Your draft addresses all ${outcome.criteria.length} rubric criteria. Ready for your final review.`,
    };
  }

  return {
    allowed: true,
    mode: 'socratic_tutor',
    message: `Tutor Prompt (${args.course_id}): Before solving, identify the patient safety priority and the unit/weight conversion rule required by ${outcome?.outcome_id ?? 'the module outcome'}. What is your first step?`,
  };
}

/**
 * Deterministic Krippendorff's Alpha (Ordinal/Interval) for Blind Assessment IRR (Gauge R&R):
 * Evaluates whether independent de-identified raters (human peers + multi-family AI) agree on mastery.
 * ratingsMatrix[unitIndex][raterIndex] = numeric milestone score (1..4) or null.
 */
export function computeKrippendorffAlpha(ratingsMatrix: readonly (readonly (number | null)[])[]): {
  alpha: number;
  calibration_status: 'CALIBRATED' | 'DRIFT_FLAGGED';
  units_evaluated: number;
} {
  const pairs: [number, number][] = [];
  const allValues: number[] = [];

  for (const unit of ratingsMatrix) {
    const vals = unit.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    if (vals.length < 2) continue;
    allValues.push(...vals);
    for (let i = 0; i < vals.length; i++) {
      for (let j = 0; j < vals.length; j++) {
        if (i !== j) pairs.push([vals[i]!, vals[j]!]);
      }
    }
  }

  const n = allValues.length;
  if (n < 2 || pairs.length === 0) {
    return { alpha: 0, calibration_status: 'DRIFT_FLAGGED', units_evaluated: ratingsMatrix.length };
  }

  let doSum = 0;
  for (const [a, b] of pairs) doSum += (a - b) ** 2;
  const doObs = doSum / pairs.length;

  let deSum = 0;
  let deCount = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i !== j) {
        deSum += (allValues[i]! - allValues[j]!) ** 2;
        deCount += 1;
      }
    }
  }
  const deExp = deCount > 0 ? deSum / deCount : 0;
  const alpha = deExp === 0 ? (doObs === 0 ? 1 : 0) : Number((1 - doObs / deExp).toFixed(4));
  return {
    alpha,
    calibration_status: alpha >= 0.75 ? 'CALIBRATED' : 'DRIFT_FLAGGED',
    units_evaluated: ratingsMatrix.length,
  };
}

/**
 * Generic CPL Evaluator: evaluates prior learning/JST/certifications against the exact locked Canon rubric.
 */
export function evaluateGenericCpl(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; course_id: string; evidence_source: 'military_jst' | 'industry_cert' | 'portfolio' | 'challenge_exam'; milestone_scores: readonly number[] }
): { awarded: boolean; credits: number; reason: string } {
  const course = getCanonCourses(core).find((c) => c.course_id === args.course_id);
  if (!course) throw new Error(`404 NOT FOUND: Unknown Canon course ${args.course_id}`);
  const outcome = course.outcomes[0];
  if (!outcome) throw new Error(`No outcomes for ${args.course_id}`);

  const passing = outcome.criteria.every((crit, idx) => (args.milestone_scores[idx] ?? 0) >= crit.milestone_passing);
  core.recordLedger(ctx, passing ? 'cpl.credit_awarded' : 'cpl.evidence_insufficient', 'LEDGER', {
    student_id: args.student_id,
    course_id: args.course_id,
    evidence_source: args.evidence_source,
    credits: passing ? course.credits : 0,
  });
  return {
    awarded: passing,
    credits: passing ? course.credits : 0,
    reason: passing
      ? `CPL verified against locked ${outcome.outcome_id} rubric (${course.credits} credits posted to Ledger).`
      : `CPL evidence did not meet all milestone thresholds for ${outcome.outcome_id}.`,
  };
}
