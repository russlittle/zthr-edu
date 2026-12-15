import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  computeAdaExamWindowMinutes,
  detectScheduleConflicts,
  evaluateExamItemPsychometrics,
  verifyClinicalRotationPlacement,
} from '../src/clinicals_scheduling_testing.ts';
import { submitPurchaseOrder } from '../src/governance_purchasing_exec.ts';
import { evaluateAcademicRecord, evaluateTitleIvSap, resolveIncompleteGrade, settleThreeWayMatchInvoice } from '../src/registrar_finaid.ts';
import { ADVISOR_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';
import { getPortfolioSummary, transitionWorkTask } from '../src/work_engine.ts';

test('FIELD-01: Registrar GPA, Repeat-Course Forgiveness, Fresh Start Masking & Incomplete Auto-Lapse', () => {
  const rec = evaluateAcademicRecord([
    { course_id: 'BIO-151', term: '2024FA', credits: 4, grade: 'F', fresh_start_masked: true },
    { course_id: 'NUR-101', term: '2025SP', credits: 6, grade: 'D' },
    { course_id: 'NUR-101', term: '2025FA', credits: 6, grade: 'B+' }, // repeat replaces D
    { course_id: 'NUR-201', term: '2026SP', credits: 4, grade: 'A' },
    { course_id: 'ENG-101', term: '2026SP', credits: 3, grade: 'W' },
  ]);
  assert.equal(rec.attempted_credits, 23);
  assert.equal(rec.gpa_credits, 10); // BIO-151 masked, NUR-101 counted once (B+), NUR-201 (A), ENG-101 (W excluded)
  assert.ok(rec.gpa > 3.5);

  assert.equal(resolveIncompleteGrade({ grade: 'I', deadline_iso: '2026-06-01', as_of_iso: '2026-06-02' }).effective_grade, 'F');
  assert.equal(resolveIncompleteGrade({ grade: 'I', deadline_iso: '2026-06-01', as_of_iso: '2026-05-15' }).lapsed, false);
});

test('FIELD-02: Title IV Federal SAP 3-Check (GPA, 67% Pace, 150% Max Timeframe) & Pell 600% LEU', () => {
  const warn = evaluateTitleIvSap({
    gpa: 1.85,
    attempted_credits: 24,
    earned_credits: 18,
    program_published_credits: 60,
    pell_leu_pct: 150,
    prior_status: 'GOOD',
  });
  assert.equal(warn.new_status, 'WARNING');
  assert.equal(warn.eligible, true);

  const maxTf = evaluateTitleIvSap({
    gpa: 3.1,
    attempted_credits: 92,
    earned_credits: 80,
    program_published_credits: 60,
    pell_leu_pct: 400,
    prior_status: 'GOOD',
  });
  assert.equal(maxTf.eligible, false);
  assert.equal(maxTf.new_status, 'SUSPENSION');
});

test('FIELD-03: Three-Way Match Purchasing blocks mismatched invoice and settles matched AP', () => {
  const core = createSeededNursingCollege();
  const po = submitPurchaseOrder(core, FACULTY_CTX, {
    budget_id: 'BUD-NUR-FY27',
    unit_id: 'DEPT-NURSING',
    vendor: 'Medline',
    description: 'Sterile Kits',
    amount_cents: 100000,
  });
  assert.equal(po.approved, true);

  const mismatch = settleThreeWayMatchInvoice(core, ADVISOR_CTX, {
    po_id: po.po_id!,
    budget_id: 'BUD-NUR-FY27',
    unit_id: 'DEPT-NURSING',
    po_cents: 100000,
    received_cents: 80000,
    invoice_cents: 100000,
  });
  assert.equal(mismatch.paid, false);

  const matched = settleThreeWayMatchInvoice(core, ADVISOR_CTX, {
    po_id: po.po_id!,
    budget_id: 'BUD-NUR-FY27',
    unit_id: 'DEPT-NURSING',
    po_cents: 100000,
    received_cents: 100000,
    invoice_cents: 100000,
  });
  assert.equal(matched.paid, true);
});

test('FIELD-04: Clinical Placement Gate enforces MOU expiration, 1:8 State Board Ratio & CPR validity', () => {
  const core = createSeededNursingCollege();
  const expiredMou = verifyClinicalRotationPlacement(core, ADVISOR_CTX, {
    site_name: 'Good Samaritan Hospital',
    mou_expires_iso: '2026-10-01',
    term_end_iso: '2026-12-15',
    faculty_count: 1,
    max_ratio_per_faculty: 8,
    student_ids: ['stu:1001'],
  });
  assert.equal(expiredMou.approved, false);
  assert.ok(expiredMou.reasons[0]!.includes('MOU'));

  const ok = verifyClinicalRotationPlacement(core, ADVISOR_CTX, {
    site_name: 'Good Samaritan Hospital',
    mou_expires_iso: '2028-01-01',
    term_end_iso: '2026-12-15',
    faculty_count: 1,
    max_ratio_per_faculty: 8,
    student_ids: ['stu:1001'],
  });
  assert.equal(ok.approved, true);
});

test('FIELD-05: Time-Slot Turnover Buffer & Cross-Campus Travel Solver + ADA Timer & Psychometrics', () => {
  const existing = [
    { section_id: 'NUR-201-01', room_id: 'rm-main-sim1', campus_id: 'MAIN', days: ['M', 'W'] as const, start_min: 540, end_min: 660, turnover_buffer_min: 15 },
  ];
  const roomTurnoverOverlap = detectScheduleConflicts(existing, {
    section_id: 'NUR-101-01',
    room_id: 'rm-main-sim1',
    campus_id: 'MAIN',
    days: ['W'],
    start_min: 665, // within 15m turnover buffer after 660!
    end_min: 750,
    turnover_buffer_min: 15,
  });
  assert.equal(roomTurnoverOverlap.conflict, true);

  const travelConflict = detectScheduleConflicts(existing, {
    section_id: 'NUR-101-02',
    room_id: 'rm-sat-sim1',
    campus_id: 'SAT-NORTH',
    days: ['M'],
    start_min: 675, // only 15m after 660 on MAIN (<30m travel buffer)
    end_min: 765,
    turnover_buffer_min: 15,
  });
  assert.equal(travelConflict.conflict, true);

  assert.equal(computeAdaExamWindowMinutes(60, 1.5), 90);
  const badItem = evaluateExamItemPsychometrics({ item_id: 'Q14', upper_group_correct: 4, upper_group_total: 20, lower_group_correct: 10, lower_group_total: 20 });
  assert.equal(badItem.status, 'REVIEW_ITEM');
  assert.ok(badItem.discrimination_d < 0);
});

test('WORK-01: Asana-grade dependency gate blocks verifying downstream task until upstream blockers finish & computes workload', () => {
  const core = createSeededNursingCollege();
  const summary = getPortfolioSummary(core);
  assert.equal(summary.total_tasks, 4);
  assert.equal(summary.verified_count, 1);

  const pulseTask = summary.tasks.find((t) => t.ring_area === 'Pulse')!;
  const blocked = transitionWorkTask(core, FACULTY_CTX, pulseTask.task_id, 'verified');
  assert.equal(blocked.ok, false);
  assert.equal(blocked.blocking_ids.length, 2);

  // Verify both upstream tasks -> now Pulse task can be verified
  for (const bid of blocked.blocking_ids) {
    assert.equal(transitionWorkTask(core, FACULTY_CTX, bid, 'verified').ok, true);
  }
  assert.equal(transitionWorkTask(core, FACULTY_CTX, pulseTask.task_id, 'verified').ok, true);
  assert.equal(getPortfolioSummary(core).completion_pct, 100);
});
