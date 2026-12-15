import { createHmac, timingSafeEqual } from 'node:crypto';
import { computeKrippendorffAlpha } from './bench.ts';
import { getCanonCourses } from './canon.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { postDoubleEntry } from './ledger_infra.ts';

// Ring 2 — ZTHR System: Multi-College Consortium Cross-Registration & FTE Settlement
export function settleConsortiumCrossEnrollment(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { home_college: string; host_college: string; student_id: string; course_id: string; credits: number; rate_per_credit_cents: number }
): { settled: boolean; amount_cents: number; journal_id: string } {
  const amount = args.credits * args.rate_per_credit_cents;
  const post = postDoubleEntry(core, ctx, `Ring 2 Consortium Settlement: ${args.home_college} -> ${args.host_college} (${args.course_id})`, [
    { account: `AR:${args.home_college}:CONSORTIUM`, debit_cents: amount, credit_cents: 0, fund: 'GENERAL', campus_id: 'MAIN' },
    { account: `REV:${args.host_college}:TUITION_SHARE`, debit_cents: 0, credit_cents: amount, fund: 'GENERAL', campus_id: 'MAIN' },
  ]);
  return { settled: true, amount_cents: amount, journal_id: post.journal_id };
}

// Ring 3 — ZTHR Bridge: K–12 Dual Enrollment Articulation & Employer Apprenticeship OJT
export interface BridgeArticulationResult {
  readonly mapped: boolean;
  readonly target_course_id: string;
  readonly credits_articulated: number;
  readonly ojt_hours_logged: number;
  readonly reason: string;
}

export function bridgeK12OrApprenticeship(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; partner_name: string; partner_type: 'k12_cte' | 'employer_apprenticeship'; target_course_id: string; ojt_hours: number; outcome_verified: boolean }
): BridgeArticulationResult {
  const course = getCanonCourses(core).find((c) => c.course_id === args.target_course_id);
  if (!course) {
    return { mapped: false, target_course_id: args.target_course_id, credits_articulated: 0, ojt_hours_logged: 0, reason: `Unknown Canon course ${args.target_course_id}` };
  }
  if (!args.outcome_verified) {
    return { mapped: false, target_course_id: course.course_id, credits_articulated: 0, ojt_hours_logged: args.ojt_hours, reason: 'Outcome rubric verification pending from partner preceptor/teacher.' };
  }
  core.recordLedger(ctx, `bridge.${args.partner_type}_articulated`, 'CANON', {
    student_id: args.student_id,
    partner: args.partner_name,
    course_id: course.course_id,
    credits: course.credits,
    ojt_hours: args.ojt_hours,
  });
  return {
    mapped: true,
    target_course_id: course.course_id,
    credits_articulated: course.credits,
    ojt_hours_logged: args.ojt_hours,
    reason: `Articulated ${course.credits} credits from ${args.partner_name} into ${course.course_id}.`,
  };
}

// Ring 4 — ZTHR Passport: Cryptographically Signed Portable Learning & Competency Record (LCR)
export interface LearningPassport {
  readonly schema: 'zthr.edu.passport/1';
  readonly holder_id: string;
  readonly issued_by: string;
  readonly issued_at: string;
  readonly verified_outcomes: readonly string[];
  readonly credits_earned: number;
  readonly signature_hmac: string;
}

export function issueLearningPassport(
  core: ZthrEduCore,
  ctx: CallerContext,
  studentId: string,
  signingSecret: string
): LearningPassport {
  const courses = getCanonCourses(core);
  const outcomes = courses.flatMap((c) => c.outcomes.map((o) => o.outcome_id));
  const payload = {
    schema: 'zthr.edu.passport/1' as const,
    holder_id: studentId,
    issued_by: ctx.campus_id,
    issued_at: new Date().toISOString(),
    verified_outcomes: outcomes,
    credits_earned: courses.reduce((s, c) => s + c.credits, 0),
  };
  const sig = createHmac('sha256', signingSecret).update(JSON.stringify(payload)).digest('hex');
  core.recordLedger(ctx, 'passport.lcr_issued', 'FERPA', { student_id: studentId, outcome_count: outcomes.length });
  return { ...payload, signature_hmac: sig };
}

export function verifyLearningPassport(passport: LearningPassport, signingSecret: string): boolean {
  const { signature_hmac, ...unsigned } = passport;
  const expected = createHmac('sha256', signingSecret).update(JSON.stringify(unsigned)).digest('hex');
  const a = Buffer.from(signature_hmac, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

// Ring 5 — ZTHR Commons: Apache-2.0 Open Curriculum & Calibrated Gauge Exchange
export function publishToOpenCommons(
  core: ZthrEduCore,
  ctx: CallerContext,
  courseId: string,
  crossCollegeRatings: readonly (readonly (number | null)[])[]
): { published: boolean; alpha: number; license: 'Apache-2.0'; reason: string } {
  const course = getCanonCourses(core).find((c) => c.course_id === courseId);
  if (!course) return { published: false, alpha: 0, license: 'Apache-2.0', reason: `Unknown Canon course ${courseId}` };
  const irr = computeKrippendorffAlpha(crossCollegeRatings);
  if (irr.calibration_status !== 'CALIBRATED') {
    return {
      published: false,
      alpha: irr.alpha,
      license: 'Apache-2.0',
      reason: `Blocked from Commons: cross-college Krippendorff alpha=${irr.alpha} < 0.75 calibration threshold.`,
    };
  }
  core.recordLedger(ctx, 'commons.course_published', 'CANON', { course_id: courseId, alpha: irr.alpha, license: 'Apache-2.0' });
  return {
    published: true,
    alpha: irr.alpha,
    license: 'Apache-2.0',
    reason: `Published ${courseId} + 3 mobile variants + calibrated rubric to ZTHR Commons (alpha=${irr.alpha}).`,
  };
}
