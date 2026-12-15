import { randomUUID } from 'node:crypto';
import { render as renderNotifyTemplate } from '../blocks/notify/index.ts';
import { require as rbacRequire, type Policy } from '../blocks/rbac/index.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { seedRealisticSisData } from './sis_engine.ts';

export function initAdvisingCareerTables(core: ZthrEduCore): void {
  seedRealisticSisData(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS sms_nudge_log (
      sms_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      campaign TEXT NOT NULL,
      message_body TEXT NOT NULL,
      sent_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS compartment_case_note (
      note_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      compartment TEXT NOT NULL,
      note_text TEXT NOT NULL,
      author_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS career_apprenticeship_match (
      match_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      program_code TEXT NOT NULL,
      employer_name TEXT NOT NULL,
      wage_cents_hr INTEGER NOT NULL,
      matched_at TEXT NOT NULL
    );
  `);
}

export function sendTwoWayStudentSmsNudge(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; campaign: string; message_body: string; opted_in: boolean }
) {
  initAdvisingCareerTables(core);
  if (!args.opted_in) throw new Error(`SMS opt-in required before sending nudge to ${args.student_id}`);
  const renderedBody = renderNotifyTemplate('[{{campaign}}] {{body}}', { campaign: args.campaign, body: args.message_body }, false);
  const smsId = `sms:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO sms_nudge_log (sms_id, student_id, campaign, message_body, sent_at) VALUES (?, ?, ?, ?, ?)`)
    .run(smsId, args.student_id, args.campaign, renderedBody, new Date().toISOString());
  core.recordLedger(ctx, 'advising.sms_nudge_sent', 'FERPA', { sms_id: smsId, student_id: args.student_id, campaign: args.campaign });
  return { sms_id: smsId, status: 'DELIVERED' };
}

const CASE_NOTE_POLICY: Policy = {
  grants: [
    { role: 'advisor', action: 'write', kind: 'ADVISING' },
    { role: 'advisor', action: 'write', kind: 'COUNSELING_CONFIDENTIAL' },
    { role: 'advisor', action: 'write', kind: 'ADA_ACCESSIBILITY' },
    { role: 'advisor', action: 'write', kind: 'CARE_BIT' },
    { role: 'compliance_officer', action: 'write', kind: 'CARE_BIT' },
    { role: 'faculty', action: 'write', kind: 'ADVISING' },
  ],
};

export function recordCompartmentedCaseNote(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    student_id: string;
    compartment: 'ADVISING' | 'COUNSELING_CONFIDENTIAL' | 'ADA_ACCESSIBILITY' | 'CARE_BIT';
    note_text: string;
  }
) {
  initAdvisingCareerTables(core);
  try {
    rbacRequire(CASE_NOTE_POLICY, { id: ctx.user_id, roles: [ctx.role] }, 'write', args.compartment);
  } catch (err) {
    throw new Error(`RBAC compartment wall: ${(err as Error).message}`);
  }
  const noteId = `note:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO compartment_case_note (note_id, student_id, compartment, note_text, author_id, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(noteId, args.student_id, args.compartment, args.note_text, ctx.user_id, new Date().toISOString());
  core.recordLedger(ctx, 'advising.compartment_note_logged', 'FERPA', { note_id: noteId, compartment: args.compartment });
  return { note_id: noteId, compartment: args.compartment };
}

export function findStopOutReengagementCandidates(core: ZthrEduCore) {
  initAdvisingCareerTables(core);
  const rows = core.gov
    .prepare(
      `SELECT s.student_id, s.full_name, s.academic_standing, s.sap_status, COALESCE(SUM(t.credits), 0) AS earned_cr
       FROM sis_student s
       LEFT JOIN sis_transcript t ON t.student_id = s.student_id AND t.status = 'completed'
       GROUP BY s.student_id`
    )
    .all() as Array<{ student_id: string; full_name: string; academic_standing: string; sap_status: string; earned_cr: number }>;
  return rows.filter((r) => r.academic_standing !== 'GOOD' || r.earned_cr >= 10);
}

export function matchStudentToApprenticeship(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; program_code: string; employer_name: string; wage_cents_hr: number }
) {
  initAdvisingCareerTables(core);
  const matchId = `job:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(
      `INSERT INTO career_apprenticeship_match (match_id, student_id, program_code, employer_name, wage_cents_hr, matched_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(matchId, args.student_id, args.program_code, args.employer_name, args.wage_cents_hr, new Date().toISOString());
  core.recordLedger(ctx, 'career.apprenticeship_matched', 'OPS', { match_id: matchId, ...args });
  return { match_id: matchId, ...args };
}
