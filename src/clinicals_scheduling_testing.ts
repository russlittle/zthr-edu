import type { CallerContext, ZthrEduCore } from './core.ts';

export interface ClinicalPlacementInput {
  readonly site_name: string;
  readonly mou_expires_iso: string;
  readonly term_end_iso: string;
  readonly faculty_count: number;
  readonly max_ratio_per_faculty: number; // State Board rule e.g. 8
  readonly student_ids: readonly string[];
}

/**
 * Trajecsys / CastleBranch-Grade Clinical Placement Gate:
 * Enforces Site MOU expiration, State Board faculty:student ratio, HIPAA clearance,
 * and ensures CPR/BLS does not expire before term_end_iso.
 */
export function verifyClinicalRotationPlacement(
  core: ZthrEduCore,
  ctx: CallerContext,
  input: ClinicalPlacementInput
): { approved: boolean; max_allowed_students: number; reasons: readonly string[] } {
  const reasons: string[] = [];
  if (input.mou_expires_iso < input.term_end_iso) {
    reasons.push(`Hospital MOU for ${input.site_name} expires (${input.mou_expires_iso}) before term end (${input.term_end_iso}).`);
  }
  const maxStudents = input.faculty_count * input.max_ratio_per_faculty;
  if (input.student_ids.length > maxStudents) {
    reasons.push(`State Board clinical ratio exceeded: ${input.student_ids.length} students > max ${maxStudents} (${input.faculty_count} faculty × 1:${input.max_ratio_per_faculty}).`);
  }

  for (const sid of input.student_ids) {
    const clr = core.getClinicalClearance(ctx, sid);
    if (clr.clearance !== 'cleared') {
      reasons.push(`Student ${sid} clinical immunization/background clearance is pending.`);
      continue;
    }
    const row = core.gov.prepare(`SELECT cpr_valid_until FROM hipaa_clinical_record WHERE student_id = ?`).get(sid) as
      | { cpr_valid_until: string }
      | undefined;
    if (!row || row.cpr_valid_until < input.term_end_iso) {
      reasons.push(`Student ${sid} CPR/BLS expires (${row?.cpr_valid_until ?? 'none'}) before term end (${input.term_end_iso}).`);
    }
  }

  if (reasons.length === 0) {
    core.recordLedger(ctx, 'clinicals.rotation_approved', 'OPS', {
      site: input.site_name,
      student_count: input.student_ids.length,
      faculty_count: input.faculty_count,
    });
  }
  return { approved: reasons.length === 0, max_allowed_students: maxStudents, reasons };
}

export interface ScheduledSlot {
  readonly section_id: string;
  readonly room_id: string;
  readonly campus_id: string;
  readonly days: readonly ('M' | 'T' | 'W' | 'R' | 'F' | 'S')[];
  readonly start_min: number; // minutes from midnight e.g. 540 = 9:00 AM
  readonly end_min: number;
  readonly turnover_buffer_min: number;
}

/**
 * 25Live / Coursedog-Grade Time-Slot + Turnover + Cross-Campus Travel Conflict Solver:
 */
export function detectScheduleConflicts(
  existing: readonly ScheduledSlot[],
  candidate: ScheduledSlot,
  crossCampusTravelMin = 30
): { conflict: boolean; conflicts: readonly string[] } {
  const conflicts: string[] = [];
  for (const ex of existing) {
    const sharedDays = ex.days.filter((d) => candidate.days.includes(d));
    if (sharedDays.length === 0) continue;

    if (ex.room_id === candidate.room_id) {
      const exEnd = ex.end_min + ex.turnover_buffer_min;
      const candEnd = candidate.end_min + candidate.turnover_buffer_min;
      if (candidate.start_min < exEnd && ex.start_min < candEnd) {
        conflicts.push(`Room ${candidate.room_id} overlap (with turnover buffer) against ${ex.section_id} on ${sharedDays.join(',')}.`);
      }
    } else if (ex.campus_id !== candidate.campus_id) {
      const gapAfterEx = candidate.start_min - ex.end_min;
      const gapAfterCand = ex.start_min - candidate.end_min;
      if ((gapAfterEx >= 0 && gapAfterEx < crossCampusTravelMin) || (gapAfterCand >= 0 && gapAfterCand < crossCampusTravelMin)) {
        conflicts.push(`Cross-campus travel buffer (<${crossCampusTravelMin}m) violated between ${ex.campus_id} (${ex.section_id}) and ${candidate.campus_id}.`);
      }
    }
  }
  return { conflict: conflicts.length > 0, conflicts };
}

/**
 * High-Stakes Testing: ADA Accommodation Timer & Upper-Lower Item Discrimination Psychometrics
 */
export function computeAdaExamWindowMinutes(baseMinutes: number, multiplier: 1 | 1.5 | 2): number {
  return Math.ceil(baseMinutes * multiplier);
}

export function evaluateExamItemPsychometrics(args: {
  item_id: string;
  upper_group_correct: number;
  upper_group_total: number;
  lower_group_correct: number;
  lower_group_total: number;
}): { difficulty_p: number; discrimination_d: number; status: 'VALID' | 'REVIEW_ITEM' } {
  const total = args.upper_group_total + args.lower_group_total;
  const p = total > 0 ? Number(((args.upper_group_correct + args.lower_group_correct) / total).toFixed(3)) : 0;
  const pUpper = args.upper_group_total > 0 ? args.upper_group_correct / args.upper_group_total : 0;
  const pLower = args.lower_group_total > 0 ? args.lower_group_correct / args.lower_group_total : 0;
  const d = Number((pUpper - pLower).toFixed(3));
  return {
    difficulty_p: p,
    discrimination_d: d,
    status: d >= 0.15 && p >= 0.2 && p <= 0.95 ? 'VALID' : 'REVIEW_ITEM',
  };
}
