import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { seedRealisticSisData } from './sis_engine.ts';

const PROGRAM_CATALOG: Record<string, Array<{ block: string; required: string[] }>> = {
  'AAS-NURS': [
    { block: 'General Education Core', required: ['ENG-101', 'MTH-118', 'PSY-110'] },
    { block: 'Pre-Nursing Biological Sciences', required: ['BIO-151', 'BIO-152'] },
    { block: 'Nursing Core & Clinical Sequence', required: ['NUR-101', 'NUR-201', 'NUR-220', 'NUR-240'] },
  ],
  'AA-GENED': [
    { block: 'Written & Quantitative Core', required: ['ENG-101', 'MTH-118'] },
    { block: 'Natural & Social Sciences', required: ['BIO-151', 'PSY-110'] },
  ],
  'CERT-WORKFORCE': [
    { block: 'Allied Health / Technical Core', required: ['BIO-151', 'NUR-101', 'CE-IV-20'] },
  ],
};

export function initAdvisingWhatIfTables(core: ZthrEduCore): void {
  seedRealisticSisData(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS course_substitution (
      sub_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      required_course_id TEXT NOT NULL,
      substitute_course_id TEXT NOT NULL,
      approved_by TEXT NOT NULL,
      rationale TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS advising_referral (
      referral_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      resource_name TEXT NOT NULL,
      status TEXT NOT NULL, -- referred | contacted | resolved
      notes TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

export function runWhatIfProgramAudit(core: ZthrEduCore, studentId: string, targetProgramCode: string) {
  initAdvisingWhatIfTables(core);
  const blocks = PROGRAM_CATALOG[targetProgramCode] ?? PROGRAM_CATALOG['AA-GENED'];
  const tr = core.gov
    .prepare(`SELECT course_id, grade, status FROM sis_transcript WHERE student_id = ?`)
    .all(studentId) as Array<{ course_id: string; grade: string; status: string }>;
  const subs = core.gov
    .prepare(`SELECT required_course_id, substitute_course_id FROM course_substitution WHERE student_id = ?`)
    .all(studentId) as Array<{ required_course_id: string; substitute_course_id: string }>;

  const completed = new Set(tr.filter((r) => r.status === 'completed' && !['F', 'W', 'I'].includes(r.grade)).map((r) => r.course_id));
  for (const s of subs) {
    if (completed.has(s.substitute_course_id)) completed.add(s.required_course_id);
  }
  const inProg = new Set(tr.filter((r) => r.status === 'in_progress').map((r) => r.course_id));

  let totalReq = 0;
  let totalSat = 0;
  const evaluated = blocks.map((b) => {
    const items = b.required.map((c) => {
      totalReq++;
      const st = completed.has(c) ? 'Satisfied' : inProg.has(c) ? 'In Progress' : 'Still Needed';
      if (st === 'Satisfied') totalSat++;
      return { course_id: c, status: st };
    });
    return { block_name: b.block, items };
  });

  return {
    student_id: studentId,
    target_program: targetProgramCode,
    completion_pct: totalReq > 0 ? Math.round((totalSat / totalReq) * 100) : 0,
    satisfied: totalSat,
    total_required: totalReq,
    blocks: evaluated,
  };
}

export function approveCourseSubstitution(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; required_course_id: string; substitute_course_id: string; rationale: string }
) {
  initAdvisingWhatIfTables(core);
  const subId = `sub:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO course_substitution (sub_id, student_id, required_course_id, substitute_course_id, approved_by, rationale, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(subId, args.student_id, args.required_course_id, args.substitute_course_id, ctx.user_id, args.rationale, new Date().toISOString());
  core.recordLedger(ctx, 'advising.course_substitution_approved', 'FERPA', { sub_id: subId, ...args });
  return { sub_id: subId, approved: true, reason: `Substituted ${args.substitute_course_id} for ${args.required_course_id}.` };
}

export function createClosedLoopReferral(core: ZthrEduCore, ctx: CallerContext, studentId: string, resourceName: string, notes: string) {
  initAdvisingWhatIfTables(core);
  const referralId = `ref:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO advising_referral (referral_id, student_id, resource_name, status, notes, updated_at) VALUES (?, ?, ?, 'referred', ?, ?)`)
    .run(referralId, studentId, resourceName, notes, new Date().toISOString());
  core.recordLedger(ctx, 'advising.referral_created', 'FERPA', { referral_id: referralId, student_id: studentId, resourceName });
  return { referral_id: referralId, status: 'referred' };
}

export function advanceReferralStatus(core: ZthrEduCore, ctx: CallerContext, referralId: string, status: 'contacted' | 'resolved') {
  initAdvisingWhatIfTables(core);
  core.gov.prepare(`UPDATE advising_referral SET status = ?, updated_at = ? WHERE referral_id = ?`).run(status, new Date().toISOString(), referralId);
  core.recordLedger(ctx, 'advising.referral_updated', 'FERPA', { referral_id: referralId, status });
  return { referral_id: referralId, status };
}

export function listStudentReferrals(core: ZthrEduCore, studentId: string) {
  initAdvisingWhatIfTables(core);
  return core.gov.prepare(`SELECT * FROM advising_referral WHERE student_id = ? ORDER BY updated_at DESC`).all(studentId);
}
