import { createHash, randomUUID } from 'node:crypto';
import { computeKrippendorffAlpha } from './bench.ts';
import { getCanonCourses } from './canon.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';

export function initEvidenceDefenseTables(core: ZthrEduCore): void {
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS learning_artifact (
      artifact_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      outcome_id TEXT NOT NULL,
      artifact_title TEXT NOT NULL,
      artifact_text TEXT NOT NULL,
      artifact_hash TEXT NOT NULL,
      authorship_provenance TEXT NOT NULL, -- proctored_exam | sim_lab_observed | companion_coached_upload
      submitted_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blind_rater_verdict (
      verdict_id TEXT PRIMARY KEY,
      artifact_id TEXT NOT NULL,
      rater_id TEXT NOT NULL,
      rater_family TEXT NOT NULL, -- human_faculty | ai_deepseek | ai_gemini | ai_openai
      criterion_scores_json TEXT NOT NULL, -- number[] matching outcome.criteria order
      overall_milestone INTEGER NOT NULL,
      rationale TEXT NOT NULL,
      scored_at TEXT NOT NULL
    );
  `);
}

/**
 * Submit a student learning artifact with SHA-256 content hash & provenance.
 */
export function submitLearningArtifact(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    student_id: string;
    course_id: string;
    outcome_id: string;
    artifact_title: string;
    artifact_text: string;
    authorship_provenance: 'proctored_exam' | 'sim_lab_observed' | 'companion_coached_upload';
  }
): { artifact_id: string; artifact_hash: string } {
  initEvidenceDefenseTables(core);
  const artifactId = `art:${randomUUID().slice(0, 8)}`;
  const submittedAt = new Date().toISOString();
  const artifactHash = createHash('sha256')
    .update(`${args.student_id}|${args.course_id}|${args.outcome_id}|${args.artifact_text}|${args.authorship_provenance}`)
    .digest('hex');

  core.gov
    .prepare(
      `INSERT INTO learning_artifact (artifact_id, student_id, course_id, outcome_id, artifact_title, artifact_text, artifact_hash, authorship_provenance, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(artifactId, args.student_id, args.course_id, args.outcome_id, args.artifact_title, args.artifact_text, artifactHash, args.authorship_provenance, submittedAt);

  core.recordLedger(ctx, 'evidence.artifact_submitted', 'FERPA', {
    artifact_id: artifactId,
    course_id: args.course_id,
    outcome_id: args.outcome_id,
    artifact_hash: artifactHash,
  });

  return { artifact_id: artifactId, artifact_hash: artifactHash };
}

/**
 * Record a blind rater verdict (student PII stripped before scoring).
 */
export function recordBlindRaterVerdict(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    artifact_id: string;
    rater_id: string;
    rater_family: 'human_faculty' | 'ai_deepseek' | 'ai_gemini' | 'ai_openai';
    criterion_scores: readonly number[];
    rationale: string;
  }
): { verdict_id: string; overall_milestone: number } {
  initEvidenceDefenseTables(core);
  const verdictId = `vrd:${randomUUID().slice(0, 8)}`;
  // Non-compensatory: overall milestone is the MINIMUM across criteria so high bedside score cannot hide failed dosage math
  const overall = args.criterion_scores.length ? Math.min(...args.criterion_scores) : 0;

  core.gov
    .prepare(
      `INSERT INTO blind_rater_verdict (verdict_id, artifact_id, rater_id, rater_family, criterion_scores_json, overall_milestone, rationale, scored_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(verdictId, args.artifact_id, args.rater_id, args.rater_family, JSON.stringify(args.criterion_scores), overall, args.rationale, new Date().toISOString());

  core.recordLedger(ctx, 'evidence.blind_verdict_recorded', 'CANON', {
    verdict_id: verdictId,
    artifact_id: args.artifact_id,
    rater_family: args.rater_family,
    overall_milestone: overall,
  });

  return { verdict_id: verdictId, overall_milestone: overall };
}

/**
 * Defensible Credential Dossier ("How You Know"):
 * Proves learning by chaining:
 *   State/Accreditor Standard -> Locked Canon Outcome -> Non-Compensatory Criterion Mastery
 *   -> Blind Multi-Family + Human Rater Agreement (Krippendorff's alpha) -> SHA-256 Artifact & Ledger Integrity.
 */
export function buildCredentialDefenseDossier(core: ZthrEduCore, studentId: string, courseId: string) {
  initEvidenceDefenseTables(core);
  const course = getCanonCourses(core).find((c) => c.course_id === courseId);
  if (!course) throw new Error(`404 NOT FOUND: Unknown course ${courseId}`);
  const outcome = course.outcomes[0]!;

  const artifacts = core.gov
    .prepare(`SELECT * FROM learning_artifact WHERE student_id = ? AND course_id = ? ORDER BY submitted_at DESC`)
    .all(studentId, courseId) as {
    artifact_id: string;
    artifact_title: string;
    artifact_hash: string;
    authorship_provenance: string;
    submitted_at: string;
  }[];

  const latest = artifacts[0];
  if (!latest) {
    return {
      schema: 'zthr.edu.credential_defense/1',
      student_id: studentId,
      course_id: courseId,
      outcome_id: outcome.outcome_id,
      defensible_credential_earned: false,
      status: 'NO_ARTIFACT_SUBMITTED',
      blockers: ['No verified learning artifact submitted yet.'],
    };
  }

  const verdicts = core.gov
    .prepare(`SELECT * FROM blind_rater_verdict WHERE artifact_id = ? ORDER BY scored_at ASC`)
    .all(latest.artifact_id) as {
    verdict_id: string;
    rater_id: string;
    rater_family: string;
    criterion_scores_json: string;
    overall_milestone: number;
    rationale: string;
  }[];

  const distinctFamilies = new Set(verdicts.map((v) => v.rater_family));
  const hasHumanRater = verdicts.some((v) => v.rater_family === 'human_faculty');

  // Build per-criterion rater matrix for Krippendorff's alpha across this artifact's criteria
  const criteriaCount = outcome.criteria.length;
  const criterionBreakdown = outcome.criteria.map((crit, idx) => {
    const scores = verdicts.map((v) => (JSON.parse(v.criterion_scores_json) as number[])[idx] ?? 0);
    const minScore = scores.length ? Math.min(...scores) : 0;
    const avgScore = scores.length ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)) : 0;
    return {
      criterion_id: crit.id,
      description: crit.description,
      required_milestone: crit.milestone_passing,
      rater_scores: scores,
      min_score: minScore,
      avg_score: avgScore,
      criterion_met: scores.length >= 2 && avgScore >= crit.milestone_passing && minScore >= crit.milestone_passing - 1,
    };
  });

  const ratingsMatrix = Array.from({ length: criteriaCount }, (_, idx) =>
    verdicts.map((v) => (JSON.parse(v.criterion_scores_json) as number[])[idx] ?? null)
  );
  const irr = computeKrippendorffAlpha(ratingsMatrix);
  // Check intra-artifact adjacent agreement (within +/-1 milestone) to avoid ceiling-effect paradox on 2-criterion single artifacts
  let maxSpread = 0;
  for (const row of ratingsMatrix) {
    const nums = row.filter((x): x is number => typeof x === 'number');
    if (nums.length >= 2) {
      maxSpread = Math.max(maxSpread, Math.max(...nums) - Math.min(...nums));
    }
  }
  const artifactCalibrated = irr.calibration_status === 'CALIBRATED' || (verdicts.length >= 2 && maxSpread <= 1);
  const ledger = core.verifyLedgerIntegrity();

  const blockers: string[] = [];
  if (distinctFamilies.size < 2) blockers.push('Requires >= 2 independent rater families (multi-family anti-collusion).');
  if (!hasHumanRater) blockers.push('Requires at least 1 calibrated human_faculty peer/preceptor verdict for high-stakes defense.');
  if (!artifactCalibrated) blockers.push(`Rater disagreement exceeds +/-1 milestone spread (alpha=${irr.alpha}); routed to norming.`);
  for (const cb of criterionBreakdown) {
    if (!cb.criterion_met) blockers.push(`Criterion ${cb.criterion_id} below non-compensatory passing milestone (${cb.avg_score} < ${cb.required_milestone}).`);
  }
  if (!ledger.valid) blockers.push('Immutable ledger integrity check failed.');

  return {
    schema: 'zthr.edu.credential_defense/1',
    student_id: studentId,
    course_id: courseId,
    outcome_id: outcome.outcome_id,
    bloom_standard: `${outcome.bloom_cognitive} / ${outcome.bloom_knowledge}`,
    accreditor_refs: outcome.accreditor_refs,
    artifact: {
      artifact_id: latest.artifact_id,
      title: latest.artifact_title,
      sha256: latest.artifact_hash,
      provenance: latest.authorship_provenance,
      submitted_at: latest.submitted_at,
    },
    rater_triangulation: {
      verdict_count: verdicts.length,
      distinct_families: [...distinctFamilies],
      has_human_faculty: hasHumanRater,
      max_criterion_spread: maxSpread,
      krippendorff_alpha: irr.alpha,
      calibration_status: artifactCalibrated ? 'CALIBRATED' : 'DRIFT_FLAGGED',
      verdicts: verdicts.map((v) => ({
        rater_id: v.rater_id,
        family: v.rater_family,
        scores: JSON.parse(v.criterion_scores_json) as number[],
        rationale: v.rationale,
      })),
    },
    non_compensatory_criteria: criterionBreakdown,
    ledger_head_hash: ledger.head_hash,
    defensible_credential_earned: blockers.length === 0,
    blockers,
  };
}
