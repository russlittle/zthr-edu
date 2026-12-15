import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { triggerSupportEarlyAlert } from './pathway_beacon.ts';
import { seedRealisticSisData } from './sis_engine.ts';

export function initLmsExtTables(core: ZthrEduCore): void {
  seedRealisticSisData(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS lms_quiz_attempt (
      quiz_id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      student_id TEXT NOT NULL,
      answers_json TEXT NOT NULL,
      score_pct REAL NOT NULL,
      passed INTEGER NOT NULL,
      remediation_unlocked INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lms_attendance (
      att_id TEXT PRIMARY KEY,
      crn TEXT NOT NULL,
      student_id TEXT NOT NULL,
      session_date TEXT NOT NULL,
      present INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

export function scoreDosageQuizAndAdaptivePath(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { course_id: string; student_id: string; correct_items: boolean[] }
) {
  initLmsExtTables(core);
  const total = Math.max(1, args.correct_items.length);
  const right = args.correct_items.filter(Boolean).length;
  const scorePct = Number(((right / total) * 100).toFixed(1));
  const passed = scorePct >= 75;
  const remediationUnlocked = !passed;
  const quizId = `qz:${randomUUID().slice(0, 8)}`;

  core.gov
    .prepare(`INSERT INTO lms_quiz_attempt (quiz_id, course_id, student_id, answers_json, score_pct, passed, remediation_unlocked, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(quizId, args.course_id, args.student_id, JSON.stringify(args.correct_items), scorePct, passed ? 1 : 0, remediationUnlocked ? 1 : 0, new Date().toISOString());

  // Compute item difficulty (p-value) across all recorded attempts for this course
  const all = core.gov.prepare(`SELECT answers_json FROM lms_quiz_attempt WHERE course_id = ?`).all(args.course_id) as Array<{ answers_json: string }>;
  const itemCounts = new Array<number>(total).fill(0);
  for (const row of all) {
    const arr = JSON.parse(row.answers_json) as boolean[];
    for (let i = 0; i < total; i++) if (arr[i]) itemCounts[i]++;
  }
  const itemPValues = itemCounts.map((c) => Number((c / Math.max(1, all.length)).toFixed(2)));

  let earlyAlertTriggered = false;
  if (scorePct < 65) {
    triggerSupportEarlyAlert(core, ctx, {
      student_id: args.student_id,
      campus_id: 'MAIN',
      barrier: 'dosage math coreq',
      missed_count: 1,
      observable_signal: `LMS Quiz ${scorePct}% (<65%)`,
    });
    earlyAlertTriggered = true;
  }

  core.recordLedger(ctx, 'lms.quiz_scored', 'FERPA', { quiz_id: quizId, student_id: args.student_id, score_pct: scorePct, remediation_unlocked: remediationUnlocked });
  return {
    quiz_id: quizId,
    score_pct: scorePct,
    passed,
    next_module_unlocked: passed,
    remediation_micro_lesson: remediationUnlocked ? 'Unlocked: Weight-Based IV Titration & Ratio-Proportion Refresher' : null,
    item_p_values: itemPValues,
    early_alert_triggered: earlyAlertTriggered,
  };
}

export function recordQrAttendanceAndSyncLda(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { crn: string; student_id: string; session_date: string; present: boolean }
) {
  initLmsExtTables(core);
  const attId = `att:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO lms_attendance (att_id, crn, student_id, session_date, present, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(attId, args.crn, args.student_id, args.session_date, args.present ? 1 : 0, new Date().toISOString());

  if (args.present) {
    core.gov
      .prepare(`UPDATE sis_transcript SET lda_iso = ? WHERE student_id = ? AND crn = ? AND status = 'in_progress'`)
      .run(args.session_date, args.student_id, args.crn);
  }

  const absences = (core.gov.prepare(`SELECT COUNT(*) as c FROM lms_attendance WHERE crn = ? AND student_id = ? AND present = 0`).get(args.crn, args.student_id) as { c: number }).c;
  let alertDispatched = false;
  if (absences >= 2) {
    triggerSupportEarlyAlert(core, ctx, {
      student_id: args.student_id,
      campus_id: 'MAIN',
      barrier: 'car transport emergency',
      missed_count: absences,
      observable_signal: `${absences} LMS/Lab absences in CRN ${args.crn}`,
    });
    alertDispatched = true;
  }

  core.recordLedger(ctx, 'lms.attendance_recorded', 'FERPA', { att_id: attId, ...args, lda_synced: args.present, alert_dispatched: alertDispatched });
  return { att_id: attId, present: args.present, lda_synced_to_sis: args.present, total_absences: absences, early_alert_dispatched: alertDispatched };
}
