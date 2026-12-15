import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildCredentialDefenseDossier, recordBlindRaterVerdict, submitLearningArtifact } from '../src/evidence_defense.ts';
import { COMMITTEE_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';
import { createEduServer } from '../src/server.ts';

test('DEFENSE-01: Non-compensatory mastery blocks credential when 1 criterion fails even with high bedside score', () => {
  const core = createSeededNursingCollege();
  const art = submitLearningArtifact(core, FACULTY_CTX, {
    student_id: 'stu:1002',
    course_id: 'NUR-201',
    outcome_id: 'OUT-NUR201-1',
    artifact_title: 'Dosage Attempt',
    artifact_text: 'Missed weight conversion, great bedside manner.',
    authorship_provenance: 'sim_lab_observed',
  });
  recordBlindRaterVerdict(core, FACULTY_CTX, {
    artifact_id: art.artifact_id,
    rater_id: 'fac:2',
    rater_family: 'human_faculty',
    criterion_scores: [1, 4], // C1=1 fails dosage (>=4 required), C2=4 passes monitoring
    rationale: 'Dosage error',
  });
  recordBlindRaterVerdict(core, COMMITTEE_CTX, {
    artifact_id: art.artifact_id,
    rater_id: 'ai:1',
    rater_family: 'ai_deepseek',
    criterion_scores: [1, 4],
    rationale: 'Dosage error',
  });

  const dossier = buildCredentialDefenseDossier(core, 'stu:1002', 'NUR-201');
  assert.equal(dossier.defensible_credential_earned, false);
  assert.ok(dossier.blockers.some((b) => b.includes('C1')));
});

test('DEFENSE-02: Seeded Maya Lin (stu:1001) NUR-201 Credential Defense Dossier passes with SHA-256 & multi-family IRR', () => {
  const core = createSeededNursingCollege();
  const dossier = buildCredentialDefenseDossier(core, 'stu:1001', 'NUR-201');
  assert.equal(dossier.schema, 'zthr.edu.credential_defense/1');
  assert.equal(dossier.defensible_credential_earned, true);
  assert.equal(dossier.rater_triangulation?.has_human_faculty, true);
  assert.ok((dossier.rater_triangulation?.distinct_families.length ?? 0) >= 3);
  assert.equal(dossier.rater_triangulation?.calibration_status, 'CALIBRATED');
});

test('DEFENSE-03: Live POST /api/canon/alignment-check, /api/purchasing/po & GET /api/evidence/defense', async () => {
  const srv = createEduServer(0);
  const addr = srv.address();
  const port = typeof addr === 'object' && addr ? addr.port : 3080;
  const base = `http://127.0.0.1:${port}`;
  try {
    const def = await (await fetch(`${base}/api/evidence/defense?student=stu:1001&course=NUR-201`)).json();
    assert.equal(def.defensible_credential_earned, true);

    const align = await (
      await fetch(`${base}/api/canon/alignment-check`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ course_id: 'NUR-201', cognitive_level: 'Remember', title: 'Recall Quiz' }),
      })
    ).json();
    assert.equal(align.aligned, false);

    const po = await (
      await fetch(`${base}/api/purchasing/po`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ budget_id: 'BUD-NUR-FY27', unit_id: 'DEPT-NURSING', vendor: 'Hillrom', description: 'Smart Pump', amount_cents: 50000 }),
      })
    ).json();
    assert.equal(po.approved, true);
  } finally {
    await new Promise<void>((resolve) => srv.close(() => resolve()));
  }
});
