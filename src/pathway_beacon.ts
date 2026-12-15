import { randomUUID } from 'node:crypto';
import { getCanonCourses } from './canon.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';

export interface PathwayAuditResult {
  readonly student_id: string;
  readonly on_plan: boolean;
  readonly flags: readonly { code: string; severity: 'warn' | 'action'; message: string; recommendation: string }[];
}

/**
 * CCRC Guided Pathways & Corequisite Challenge Detector (Bailey, Jaggars, & Jenkins 2015):
 * Catches standalone remedial dead-ends and off-plan cafeteria credit drift deterministically.
 */
export function auditPathwayPlan(
  core: ZthrEduCore,
  studentId: string,
  plannedCourseIds: readonly string[]
): PathwayAuditResult {
  const canonMap = new Map(getCanonCourses(core).map((c) => [c.course_id, c]));
  const student = core.gov.prepare(`SELECT * FROM student WHERE student_id = ?`).get(studentId) as
    | { placement_math_level: string; placement_eng_level: string }
    | undefined;

  const flags: { code: string; severity: 'warn' | 'action'; message: string; recommendation: string }[] = [];

  for (const cid of plannedCourseIds) {
    if (/^(DEV|REM|MATH-0\d\d|ENG-0\d\d)/i.test(cid)) {
      flags.push({
        code: 'CCRC_REMEDIAL_DEAD_END',
        severity: 'action',
        message: `Standalone developmental course ${cid} creates CCRC multi-semester attrition risk.`,
        recommendation: 'Replace with credit-bearing gateway course + concurrent corequisite support lab.',
      });
      continue;
    }
    const course = canonMap.get(cid);
    if (!course) {
      flags.push({
        code: 'CAFETERIA_OFF_PLAN',
        severity: 'warn',
        message: `Course ${cid} is outside the locked ADN-NURSING Canon pathway (risk of excess credits / FinAid burn).`,
        recommendation: 'Swap for a locked ADN-NURSING or Gen Ed pathway course.',
      });
    } else {
      for (const pre of course.prerequisites) {
        if (!plannedCourseIds.includes(pre)) {
          flags.push({
            code: 'MISSING_PREREQ',
            severity: 'action',
            message: `${cid} requires prerequisite ${pre} in an earlier or mapped term.`,
            recommendation: `Add ${pre} before ${cid} in Pathway.`,
          });
        }
      }
    }
  }

  if (student && student.placement_math_level === 'coreq_needed' && plannedCourseIds.includes('NUR-201')) {
    flags.push({
      code: 'DOSAGE_COREQ_SUPPORT',
      severity: 'warn',
      message: 'Student placement indicates math/dosage corequisite support.',
      recommendation: 'Auto-enroll in NUR-201 Variant 1 (Structured & Scaffolded) + Dosage Calculation Lab.',
    });
  }

  return { student_id: studentId, on_plan: flags.length === 0, flags };
}

/**
 * Capability-Aware Facilities & Lab Scheduler (Ops + Pathway):
 * Ensures specialized Nursing Sim Labs & BSL-2 Wet Labs are never placed in general lecture halls,
 * respects campus_id (main + satellite centers), and checks HIPAA clinical clearance status.
 */
export function scheduleSectionToFacility(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { course_id: string; campus_id: string; enrolled_count: number; student_ids_for_clinical?: readonly string[] }
): { scheduled: boolean; room_id?: string; reason: string } {
  const course = getCanonCourses(core).find((c) => c.course_id === args.course_id);
  if (!course) return { scheduled: false, reason: `Unknown Canon course ${args.course_id}` };

  if (course.clinical_hours > 0 && args.student_ids_for_clinical) {
    for (const sid of args.student_ids_for_clinical) {
      const clr = core.getClinicalClearance(ctx, sid);
      if (clr.clearance !== 'cleared') {
        return { scheduled: false, reason: `Clinical clearance pending for ${sid} (HIPAA compartment check).` };
      }
    }
  }

  const rooms = core.gov
    .prepare(`SELECT * FROM facility_room WHERE campus_id = ? AND room_type = ? AND station_capacity >= ? ORDER BY station_capacity ASC`)
    .all(args.campus_id, course.required_room_type, args.enrolled_count) as {
    room_id: string;
    building: string;
    room_code: string;
    station_capacity: number;
  }[];

  if (rooms.length === 0) {
    return {
      scheduled: false,
      reason: `No ${course.required_room_type} room on campus ${args.campus_id} with capacity >= ${args.enrolled_count}.`,
    };
  }

  const chosen = rooms[0]!;
  core.recordLedger(ctx, 'ops.facility_assigned', 'OPS', {
    course_id: args.course_id,
    campus_id: args.campus_id,
    room_id: chosen.room_id,
    room_type: course.required_room_type,
  });
  return {
    scheduled: true,
    room_id: chosen.room_id,
    reason: `Assigned ${chosen.building} ${chosen.room_code} (${course.required_room_type}, cap ${chosen.station_capacity}) on ${args.campus_id}.`,
  };
}

export interface EarlyAlertOutcome {
  readonly plan_id: string;
  readonly student_id: string;
  readonly barrier: string;
  readonly matched_resource: { resource_id: string; name: string; contact_channel: string } | null;
  readonly auto_drop_or_gate_permitted: 0;
  readonly escalated_to_human: boolean;
  readonly ai_action_steps: readonly string[];
}

/**
 * ZTHR Beacon — Support-Only Early Alert & Barrier-to-Resource Matching:
 * Strictly prohibited from auto-dropping or blocking registration (auto_drop_or_gate_permitted = 0).
 */
export function triggerSupportEarlyAlert(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; campus_id: string; barrier: string; missed_count: number; observable_signal: string }
): EarlyAlertOutcome {
  const resources = core.gov
    .prepare(`SELECT * FROM support_resource WHERE campus_id = ? OR campus_id = 'ALL'`)
    .all(args.campus_id) as {
    resource_id: string;
    name: string;
    barrier_tags_json: string;
    contact_channel: string;
  }[];

  const barrierLower = args.barrier.toLowerCase();
  const matched =
    resources.find((r) => {
      const tags = JSON.parse(r.barrier_tags_json) as string[];
      return tags.some((t) => barrierLower.includes(t.toLowerCase()) || t.toLowerCase().includes(barrierLower));
    }) ?? resources[0] ?? null;

  const escalated = args.missed_count >= 3 || /crisis|eviction|medical|safety/i.test(args.barrier);
  const steps = [
    `Observable signal: ${args.observable_signal}`,
    matched
      ? `Matched Support Matrix resource: ${matched.name} (${matched.contact_channel})`
      : 'No local resource matched; route to campus Student Success navigator',
    escalated
      ? 'Escalated to human case manager with 1-screen brief (multi-miss or crisis threshold)'
      : 'AI Companion dispatched syllabus-aware check-in & 48h follow-up reminder',
  ];

  const planId = `plan:${randomUUID()}`;
  core.work
    .prepare(
      `INSERT INTO action_plan (plan_id, student_id, barrier, matched_resource_id, status, ai_steps_json, escalated_to_human, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(planId, args.student_id, args.barrier, matched?.resource_id ?? 'NONE', escalated ? 'escalated_human' : 'ai_active', JSON.stringify(steps), escalated ? 1 : 0, new Date().toISOString());

  core.recordLedger(ctx, 'beacon.early_alert_support_only', 'FERPA', {
    plan_id: planId,
    student_id: args.student_id,
    barrier: args.barrier,
    auto_drop_or_gate_permitted: 0,
    escalated,
  });

  return {
    plan_id: planId,
    student_id: args.student_id,
    barrier: args.barrier,
    matched_resource: matched ? { resource_id: matched.resource_id, name: matched.name, contact_channel: matched.contact_channel } : null,
    auto_drop_or_gate_permitted: 0,
    escalated_to_human: escalated,
    ai_action_steps: steps,
  };
}
