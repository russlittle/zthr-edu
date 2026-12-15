import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createEduServer } from '../src/server.ts';
import {
  attemptModifyCanonStandard,
  computeKrippendorffAlpha,
  evaluateGenericCpl,
  getThreeCourseVariants,
  runStudentCompanion,
  saveFacultyShell,
} from '../src/bench.ts';
import { generateCatalogFromCanon, getCanonCourses, validateConstructiveAlignment } from '../src/canon.ts';
import { auditPathwayPlan, scheduleSectionToFacility, triggerSupportEarlyAlert } from '../src/pathway_beacon.ts';
import { generateAccreditationAndStatutoryPacket } from '../src/pulse.ts';
import { ADVISOR_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';

test('EDU-01: Kernel FERPA RLS & HIPAA compartment isolation', () => {
  const core = createSeededNursingCollege();

  // Faculty only sees students enrolled in their own section (NUR-201-01 -> stu:1001 only, NOT stu:1002)
  const facRows = core.queryStudents(FACULTY_CTX);
  assert.equal(facRows.length, 1);
  assert.equal(facRows[0]!.student_id, 'stu:1001');

  // Clinical coordinator sees cleared/pending status, NEVER raw HIPAA medical notes
  const clr = core.getClinicalClearance({ user_id: 'clin:1', role: 'clinical_coordinator', campus_id: 'MAIN' }, 'stu:1001');
  assert.equal(clr.clearance, 'cleared');
  assert.throws(() => core.getRawHipaaRecord({ user_id: 'clin:1', role: 'clinical_coordinator', campus_id: 'MAIN' }, 'stu:1001'), /403 FORBIDDEN/);

  // Compliance officer CAN access raw HIPAA record
  const raw = core.getRawHipaaRecord({ user_id: 'comp:1', role: 'compliance_officer', campus_id: 'MAIN' }, 'stu:1001');
  assert.ok(raw.raw_medical_notes.includes('HepB'));
});

test('EDU-02: Constructive Alignment Gate blocks lowering standards & protects Academic Freedom boundary', () => {
  const core = createSeededNursingCollege();
  const nur201 = getCanonCourses(core).find((c) => c.course_id === 'NUR-201')!;
  const outcome = nur201.outcomes[0]!; // Evaluate

  const badCheck = validateConstructiveAlignment(outcome, {
    assessment_id: 'quiz-1',
    outcome_id: outcome.outcome_id,
    title: 'Simple Recall Quiz',
    cognitive_level: 'Remember',
    mode: 'recall_quiz',
    high_stakes: true,
  });
  assert.equal(badCheck.aligned, false);

  // Faculty cannot alter Canon, but CAN customize their working Bench shell
  assert.throws(() => attemptModifyCanonStandard(core, FACULTY_CTX, 'NUR-201'), /403 FORBIDDEN/);
  const shell = saveFacultyShell(core, FACULTY_CTX, {
    section_id: 'NUR-201-01',
    course_id: 'NUR-201',
    variant: 'applied',
    syllabus_late_policy: '48h grace',
    pedagogy_notes: ['Custom clinical debrief'],
  });
  assert.equal(shell.ok, true);
});

test('EDU-03: 3 Prebuilt Course Variants & Student Companion (anti-ghostwriting + syllabus advocacy + rubric proofread)', () => {
  const core = createSeededNursingCollege();
  const variants = getThreeCourseVariants(core, 'NUR-201');
  assert.equal(variants.length, 3);
  assert.ok(variants.every((v) => v.mobile_first === true));

  const stuCtx = { user_id: 'stu:1001', role: 'student' as const, campus_id: 'MAIN' };
  const ghost = runStudentCompanion(core, stuCtx, { course_id: 'NUR-201', section_id: 'NUR-201-01', prompt: 'Please write my assignment for me' });
  assert.equal(ghost.allowed, false);
  assert.equal(ghost.mode, 'anti_ghostwriting_block');

  const adv = runStudentCompanion(core, stuCtx, { course_id: 'NUR-201', section_id: 'NUR-201-01', prompt: 'I missed assignment 7, can I turn it in late?' });
  assert.equal(adv.allowed, true);
  assert.equal(adv.mode, 'syllabus_advocate');
  assert.ok(adv.message.includes('Dr. Keller'));

  const proof = runStudentCompanion(core, stuCtx, {
    course_id: 'NUR-201',
    section_id: 'NUR-201-01',
    prompt: 'Check my draft',
    draft_text: 'Weight-based dosage calculation verified.',
  });
  assert.equal(proof.mode, 'rubric_proofread');
  assert.ok((proof.missing_criteria?.length ?? 0) >= 1);
});

test('EDU-04: Blind Krippendorff Alpha IRR & Generic CPL Credit Posting', () => {
  const core = createSeededNursingCollege();

  const goodIrr = computeKrippendorffAlpha([
    [4, 4, 4],
    [3, 3, 3],
    [2, 2, 2],
    [4, 3, 4],
  ]);
  assert.equal(goodIrr.calibration_status, 'CALIBRATED');
  assert.ok(goodIrr.alpha >= 0.75);

  const driftIrr = computeKrippendorffAlpha([
    [4, 1, 2],
    [1, 4, 3],
    [2, 4, 1],
  ]);
  assert.equal(driftIrr.calibration_status, 'DRIFT_FLAGGED');

  const cplPass = evaluateGenericCpl(core, ADVISOR_CTX, {
    student_id: 'stu:1001',
    course_id: 'NUR-201',
    evidence_source: 'military_jst',
    milestone_scores: [4, 3],
  });
  assert.equal(cplPass.awarded, true);
  assert.equal(cplPass.credits, 4);
});

test('EDU-05: CCRC Guided Pathways Detector, Capability-Aware Lab Scheduling, Support-Only Early Alert & Pulse Packet', () => {
  const core = createSeededNursingCollege();

  const audit = auditPathwayPlan(core, 'stu:1001', ['MATH-090', 'NUR-201']);
  assert.equal(audit.on_plan, false);
  assert.ok(audit.flags.some((f) => f.code === 'CCRC_REMEDIAL_DEAD_END'));
  assert.ok(audit.flags.some((f) => f.code === 'MISSING_PREREQ'));

  // Sim-Lab scheduling works on MAIN (cap 12) and SAT-NORTH (cap 10), blocks >10 on SAT-NORTH, and blocks pending HIPAA stu:1002
  const mainOk = scheduleSectionToFacility(core, ADVISOR_CTX, {
    course_id: 'NUR-201',
    campus_id: 'MAIN',
    enrolled_count: 12,
    student_ids_for_clinical: ['stu:1001'],
  });
  assert.equal(mainOk.scheduled, true);

  const hipaaBlocked = scheduleSectionToFacility(core, ADVISOR_CTX, {
    course_id: 'NUR-101',
    campus_id: 'SAT-NORTH',
    enrolled_count: 8,
    student_ids_for_clinical: ['stu:1002'],
  });
  assert.equal(hipaaBlocked.scheduled, false);
  assert.ok(hipaaBlocked.reason.includes('HIPAA'));

  // Support-only Early Alert matches barrier & never auto-drops
  const alert = triggerSupportEarlyAlert(core, ADVISOR_CTX, {
    student_id: 'stu:1001',
    campus_id: 'MAIN',
    barrier: 'childcare shift change',
    missed_count: 1,
    observable_signal: 'Missed Assignment 7',
  });
  assert.equal(alert.auto_drop_or_gate_permitted, 0);
  assert.ok(alert.matched_resource?.name.includes('Childcare'));

  // Pulse generates deterministic accreditation packet & ledger remains 100% valid
  const packet = generateAccreditationAndStatutoryPacket(core, [
    [4, 4, 4],
    [3, 3, 3],
  ]);
  assert.equal(packet.schema, 'zthr.edu.pulse.packet/1');
  assert.equal(packet.ledger_attestation.valid, true);
  assert.equal(generateCatalogFromCanon(core).total_credits, 17);
});

test('EDU-06: Mobile-first HTTP UI & API endpoints respond cleanly', async () => {
  const srv = createEduServer(0);
  const addr = srv.address();
  const port = typeof addr === 'object' && addr ? addr.port : 3080;
  const base = `http://127.0.0.1:${port}`;
  try {
    const htmlRes = await fetch(`${base}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.ok(html.includes('ZTHR EDU'));

    const catRes = await fetch(`${base}/api/canon/catalog`);
    assert.equal(catRes.status, 200);
    const cat = await catRes.json();
    assert.equal(cat.total_credits, 17);

    const pulseRes = await fetch(`${base}/api/pulse/packet`);
    assert.equal(pulseRes.status, 200);
    const pulse = await pulseRes.json();
    assert.equal(pulse.ledger_attestation.valid, true);
  } finally {
    await new Promise<void>((resolve) => srv.close(() => resolve()));
  }
});
