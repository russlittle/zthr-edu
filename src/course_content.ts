import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';

export function initCourseContentTables(core: ZthrEduCore): void {
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS lms_module (
      module_id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      week_no INTEGER NOT NULL,
      title TEXT NOT NULL,
      objectives TEXT NOT NULL,
      reading_summary TEXT NOT NULL,
      assignment_title TEXT NOT NULL,
      assignment_prompt TEXT NOT NULL,
      points_possible INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lms_submission (
      submission_id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      module_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      submission_text TEXT NOT NULL,
      score INTEGER,
      feedback TEXT,
      status TEXT NOT NULL, -- submitted | graded
      submitted_at TEXT NOT NULL
    );
  `);

  const cnt = (core.gov.prepare(`SELECT COUNT(*) as c FROM lms_module`).get() as { c: number }).c;
  if (cnt === 0) {
    const ins = core.gov.prepare(
      `INSERT INTO lms_module (module_id, course_id, week_no, title, objectives, reading_summary, assignment_title, assignment_prompt, points_possible)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    ins.run(
      'mod:nur201-w1',
      'NUR-201',
      1,
      'Unit 1: Pharmacokinetics & Renal Dosing',
      'Calculate creatinine clearance (Cockcroft-Gault) and adjust narrow-therapeutic-index antimicrobials.',
      'Karch Ch. 2–4; ISMP High-Alert Medication List; Renal Dosing Protocol Card.',
      'Case Study 1: Vancomycin Trough & Renal Adjustment',
      'Given a 72yo patient (CrCl 28 mL/min), compute safe loading/maintenance intervals and identify toxicity signs.',
      100
    );
    ins.run(
      'mod:nur201-w2',
      'NUR-201',
      2,
      'Unit 2: IV Titration & Smart-Pump Guardrails',
      'Verify weight-based infusion rates (mcg/kg/min) and execute dual-RN independent double checks.',
      'INS Infusion Therapy Standards; Smart-Pump DERS Library Guide.',
      'Dosage & Smart-Pump Verification Lab (Assignment 7)',
      'Compute norepinephrine mL/hr for 78 kg septic patient at 8 mcg/min (4 mg/250 mL) and document DERS soft-limit override.',
      100
    );
    ins.run(
      'mod:nur201-w3',
      'NUR-201',
      3,
      'Unit 3: Anticoagulation & Insulin Safety',
      'Interpret aPTT/INR trends and manage basal-bolus glycemic protocols without hypoglycemia.',
      'Joint Commission NPSG.03.05.01; Heparin Nomogram Worksheet.',
      'Heparin Weight-Based Protocol Checkoff',
      'Calculate bolus + initial drip rate and state exact hold/notify parameters for aPTT > 110 sec.',
      100
    );
  }
}

export function getCourseModulesAndSubmissions(core: ZthrEduCore, courseId: string, studentId?: string) {
  initCourseContentTables(core);
  const modules = core.gov.prepare(`SELECT * FROM lms_module WHERE course_id = ? ORDER BY week_no ASC`).all(courseId);
  const submissions = studentId
    ? core.gov.prepare(`SELECT * FROM lms_submission WHERE course_id = ? AND student_id = ? ORDER BY submitted_at DESC`).all(courseId, studentId)
    : core.gov.prepare(`SELECT * FROM lms_submission WHERE course_id = ? ORDER BY submitted_at DESC`).all(courseId);
  return { course_id: courseId, modules, submissions };
}

export function submitCourseAssignment(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { course_id: string; module_id: string; student_id: string; submission_text: string }
) {
  initCourseContentTables(core);
  if (args.submission_text.trim().length < 10) {
    return { submitted: false, reason: 'Submission must contain substantive clinical/academic work (>= 10 chars).' };
  }
  const submissionId = `subm:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(
      `INSERT INTO lms_submission (submission_id, course_id, module_id, student_id, submission_text, status, submitted_at)
       VALUES (?, ?, ?, ?, ?, 'submitted', ?)`
    )
    .run(submissionId, args.course_id, args.module_id, args.student_id, args.submission_text, new Date().toISOString());
  core.recordLedger(ctx, 'lms.assignment_submitted', 'FERPA', { submission_id: submissionId, course_id: args.course_id, module_id: args.module_id });
  return { submitted: true, submission_id: submissionId };
}

export function gradeCourseSubmission(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { submission_id: string; score: number; feedback: string }
) {
  initCourseContentTables(core);
  core.gov
    .prepare(`UPDATE lms_submission SET score = ?, feedback = ?, status = 'graded' WHERE submission_id = ?`)
    .run(args.score, args.feedback, args.submission_id);
  core.recordLedger(ctx, 'lms.assignment_graded', 'FERPA', { submission_id: args.submission_id, score: args.score });
  return { graded: true, submission_id: args.submission_id, score: args.score };
}
