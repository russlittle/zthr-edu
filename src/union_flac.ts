import type { CallerContext, ZthrEduCore } from './core.ts';

export interface FacultyAssignment {
  readonly section_id: string;
  readonly department: string;
  readonly campus_id: string;
  readonly lecture_hours: number;
  readonly lab_hours: number;
  readonly enrolled: number;
  readonly contract_cap: number;
}

export interface FacultyLoadInput {
  readonly faculty_id: string;
  readonly faculty_type: 'full_time' | 'adjunct';
  readonly base_load_hours: number; // e.g. 15 for FT, 0 for adjunct
  readonly release_time_hours: number; // chair/senate/union release
  readonly max_adjunct_aca_hours: number; // e.g. 11.9
  readonly lab_factor: number; // e.g. 0.75
  readonly overload_rate_cents: number;
  readonly over_cap_stipend_per_student_cents: number;
  readonly assignments: readonly FacultyAssignment[];
}

/**
 * Union Contract & Faculty Load / Compensation (FLAC) Engine:
 * Solves Banner/Workday black-box errors by computing exact lecture + lab + release load across ALL
 * departments & satellite campuses, ACA adjunct thresholds, overload pay, and class-cap stipends.
 */
export function evaluateFacultyUnionLoad(input: FacultyLoadInput) {
  let instructionalLoad = 0;
  let overCapStudents = 0;
  const departments = new Set<string>();

  for (const a of input.assignments) {
    departments.add(a.department);
    instructionalLoad += a.lecture_hours + a.lab_hours * input.lab_factor;
    if (a.enrolled > a.contract_cap) {
      overCapStudents += a.enrolled - a.contract_cap;
    }
  }

  const totalLoad = Number((instructionalLoad + input.release_time_hours).toFixed(2));
  const overloadHours = input.faculty_type === 'full_time' ? Math.max(0, Number((totalLoad - input.base_load_hours).toFixed(2))) : 0;
  const acaBreach = input.faculty_type === 'adjunct' && totalLoad > input.max_adjunct_aca_hours;
  const overloadPayCents = Math.round(overloadHours * input.overload_rate_cents);
  const overCapStipendCents = overCapStudents * input.over_cap_stipend_per_student_cents;

  return {
    faculty_id: input.faculty_id,
    faculty_type: input.faculty_type,
    departments_spanned: [...departments],
    total_load_hours: totalLoad,
    overload_hours: overloadHours,
    overload_pay_cents: overloadPayCents,
    over_cap_students: overCapStudents,
    over_cap_stipend_cents: overCapStipendCents,
    aca_threshold_breached: acaBreach,
    compliance_status: acaBreach ? 'ACA_THRESHOLD_ALERT' : overCapStudents > 0 ? 'OVER_CAP_STIPEND_DUE' : 'COMPLIANT',
  };
}

export interface SeniorityCandidate {
  readonly faculty_id: string;
  readonly name: string;
  readonly seniority_rank: number; // 1 = highest seniority
  readonly qualified_courses: readonly string[];
  readonly current_load_hours: number;
  readonly max_load_hours: number;
}

/**
 * Seniority Bidding & Right-of-First-Refusal Verifier:
 * Prevents assigning a section to a junior candidate when a higher-seniority qualified candidate
 * has remaining load capacity.
 */
export function assignSectionBySeniority(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { section_id: string; course_id: string; section_load_hours: number; candidates: readonly SeniorityCandidate[] }
): { assigned_to: SeniorityCandidate | null; seniority_respected: boolean; reason: string } {
  const eligible = args.candidates
    .filter((c) => c.qualified_courses.includes(args.course_id) && c.current_load_hours + args.section_load_hours <= c.max_load_hours)
    .sort((a, b) => a.seniority_rank - b.seniority_rank);

  if (eligible.length === 0) {
    return { assigned_to: null, seniority_respected: true, reason: `No qualified candidate with capacity for ${args.course_id}.` };
  }
  const winner = eligible[0]!;
  core.recordLedger(ctx, 'union.seniority_section_assigned', 'LEDGER', {
    section_id: args.section_id,
    course_id: args.course_id,
    faculty_id: winner.faculty_id,
    seniority_rank: winner.seniority_rank,
  });
  return {
    assigned_to: winner,
    seniority_respected: true,
    reason: `Assigned ${args.section_id} to ${winner.name} (Seniority #${winner.seniority_rank}).`,
  };
}
