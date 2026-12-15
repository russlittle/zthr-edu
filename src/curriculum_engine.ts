import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { seedRealisticSisData } from './sis_engine.ts';

export function initCurriculumExtTables(core: ZthrEduCore): void {
  seedRealisticSisData(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS curriculum_proposal (
      proposal_id TEXT PRIMARY KEY,
      course_code TEXT NOT NULL,
      title TEXT NOT NULL,
      credits REAL NOT NULL,
      prereq_code TEXT,
      bloom_level TEXT NOT NULL,
      stage TEXT NOT NULL, -- docketed | ratified | rejected
      votes_for INTEGER NOT NULL DEFAULT 0,
      votes_against INTEGER NOT NULL DEFAULT 0,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS prereq_edge (
      course_code TEXT NOT NULL,
      requires_code TEXT NOT NULL,
      PRIMARY KEY (course_code, requires_code)
    );
  `);

  const cnt = (core.gov.prepare(`SELECT COUNT(*) as c FROM prereq_edge`).get() as { c: number }).c;
  if (cnt === 0) {
    const ins = core.gov.prepare(`INSERT OR IGNORE INTO prereq_edge (course_code, requires_code) VALUES (?, ?)`);
    ins.run('BIO-152', 'BIO-151');
    ins.run('NUR-101', 'BIO-151');
    ins.run('NUR-201', 'NUR-101');
    ins.run('NUR-220', 'NUR-201');
    ins.run('NUR-240', 'NUR-201');
  }
}

export function hasCircularPrerequisite(core: ZthrEduCore, courseCode: string, proposedPrereq: string): boolean {
  initCurriculumExtTables(core);
  if (courseCode === proposedPrereq) return true;
  const visited = new Set<string>();
  const stack = [proposedPrereq];
  while (stack.length > 0) {
    const curr = stack.pop()!;
    if (curr === courseCode) return true;
    if (visited.has(curr)) continue;
    visited.add(curr);
    const parents = core.gov.prepare(`SELECT requires_code FROM prereq_edge WHERE course_code = ?`).all(curr) as Array<{ requires_code: string }>;
    for (const p of parents) stack.push(p.requires_code);
  }
  return false;
}

export function proposeCurriculumAction(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { course_code: string; title: string; credits: number; prereq_code?: string | null; bloom_level: string }
) {
  initCurriculumExtTables(core);
  if (args.prereq_code && hasCircularPrerequisite(core, args.course_code, args.prereq_code)) {
    return {
      docketed: false,
      reason: `BLOCKED (DAG Anti-Circularity): Adding ${args.prereq_code} as prerequisite of ${args.course_code} creates a circular dependency.`,
    };
  }
  const proposalId = `cur:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(
      `INSERT INTO curriculum_proposal (proposal_id, course_code, title, credits, prereq_code, bloom_level, stage, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'docketed', ?, ?)`
    )
    .run(proposalId, args.course_code, args.title, args.credits, args.prereq_code ?? null, args.bloom_level, ctx.user_id, new Date().toISOString());
  core.recordLedger(ctx, 'curriculum.proposal_docketed', 'CANON', { proposal_id: proposalId, ...args });
  return { docketed: true, proposal_id: proposalId, stage: 'docketed' };
}

export function ratifyCurriculumProposal(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { proposal_id: string; votes_for: number; votes_against: number }
) {
  initCurriculumExtTables(core);
  const prop = core.gov.prepare(`SELECT * FROM curriculum_proposal WHERE proposal_id = ?`).get(args.proposal_id) as
    | { proposal_id: string; course_code: string; title: string; credits: number; prereq_code: string | null }
    | undefined;
  if (!prop) return { ratified: false, reason: 'Curriculum proposal not found.' };

  const total = args.votes_for + args.votes_against;
  const quorumOk = total >= 3 && args.votes_for / total >= 0.6;
  if (!quorumOk) {
    core.gov
      .prepare(`UPDATE curriculum_proposal SET stage = 'rejected', votes_for = ?, votes_against = ? WHERE proposal_id = ?`)
      .run(args.votes_for, args.votes_against, args.proposal_id);
    return { ratified: false, reason: `Quorum/Majority not met (${args.votes_for}/${total}; requires >=3 votes and >=60%).` };
  }

  core.gov
    .prepare(`UPDATE curriculum_proposal SET stage = 'ratified', votes_for = ?, votes_against = ? WHERE proposal_id = ?`)
    .run(args.votes_for, args.votes_against, args.proposal_id);

  if (prop.prereq_code) {
    core.gov.prepare(`INSERT OR IGNORE INTO prereq_edge (course_code, requires_code) VALUES (?, ?)`).run(prop.course_code, prop.prereq_code);
  }
  // Single-source Canon propagates downstream to Schedule template if not yet scheduled
  const crn = `7${Math.floor(1000 + Math.random() * 8999)}`;
  core.gov
    .prepare(
      `INSERT OR IGNORE INTO sis_section (crn, term, course_code, section_no, title, subject, modality, instr_method, credits, contact_hours, lab_fee_cents, flat_fee_cents, days_times, room, campus, instructor, prereq_code, cip_code, capacity, enrolled_count, waitlist_count)
       VALUES (?, '2026FA', ?, 'C1', ?, ?, 'credit', 'HYB', ?, ?, 0, 0, 'TBD (Canon Auto-Seeded)', 'TBD', 'Main Campus', 'TBA', ?, '51.3801', 20, 0, 0)`
    )
    .run(crn, prop.course_code, prop.title, prop.course_code.split('-')[0] || 'GEN', prop.credits, prop.credits, prop.prereq_code);

  core.recordLedger(ctx, 'curriculum.ratified_and_propagated', 'CANON', { proposal_id: prop.proposal_id, course_code: prop.course_code, auto_crn: crn });
  return { ratified: true, course_code: prop.course_code, propagated_crn: crn, reason: `Ratified (${args.votes_for}-${args.votes_against}) and propagated to Catalog & Term Schedule (CRN ${crn}).` };
}

export function listCurriculumProposals(core: ZthrEduCore) {
  initCurriculumExtTables(core);
  return core.gov.prepare(`SELECT * FROM curriculum_proposal ORDER BY created_at DESC`).all();
}
