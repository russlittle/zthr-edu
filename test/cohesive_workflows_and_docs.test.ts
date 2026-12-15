import assert from 'node:assert/strict';
import test from 'node:test';
import {
  runCurriculumToClassroomToBookstoreFlow,
  runFacilityIssueToGlToBoardFlow,
  runStudentEnrollmentToAidToClassroomFlow,
} from '../src/cohesive_workflows.ts';
import { generateAndVerifySystemDocsAndTraining, getSystemDocsTrainingStatus } from '../src/docs_training_engine.ts';
import { createWorkOrder } from '../src/campus_aux_ops.ts';
import { ADVISOR_CTX, COMMITTEE_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';

test('DOCS-TRAINING-HOOK-01: System-authored docs & 6 role playbooks reject human edits and fail freshness on drift', () => {
  const core = createSeededNursingCollege();

  assert.throws(
    () => generateAndVerifySystemDocsAndTraining(core, COMMITTEE_CTX, 'human'),
    /HUMAN_DOC_EDIT_FORBIDDEN/
  );

  const snap = generateAndVerifySystemDocsAndTraining(core, COMMITTEE_CTX, 'system_hook');
  assert.equal(snap.verification.passed, true);
  assert.equal(snap.playbooks.length, 6);
  assert.equal(getSystemDocsTrainingStatus(core).freshness, 'VERIFIED_FRESH');

  // Mutating system state (adding a work order) MUST make existing docs fail freshness check
  createWorkOrder(core, FACULTY_CTX, {
    campus_id: 'MAIN',
    room_id: 'rm-main-sim1',
    asset_tag: 'SIM-99',
    priority: 'HIGH',
    summary: 'Sensor drift',
  });
  assert.equal(getSystemDocsTrainingStatus(core).freshness, 'STALE_NEEDS_REGEN');

  // Regenerating via hook restores VERIFIED_FRESH
  generateAndVerifySystemDocsAndTraining(core, COMMITTEE_CTX, 'system_hook');
  assert.equal(getSystemDocsTrainingStatus(core).freshness, 'VERIFIED_FRESH');
});

test('COHESIVE-PIPELINES-01: All 3 end-to-end cross-system college workflows mutate downstream modules & keep hooks fresh', () => {
  const core = createSeededNursingCollege();

  const p1 = runStudentEnrollmentToAidToClassroomFlow(core, ADVISOR_CTX, {
    student_id: 'stu:1002',
    crn: '41201',
    hs_gpa: 3.3,
  });
  assert.equal(p1.steps_completed, 6);
  assert.ok(p1.ipeds_snapshot_id.startsWith('ipeds:'));
  assert.ok(p1.docs_snapshot_id.startsWith('doc:'));

  const p2 = runCurriculumToClassroomToBookstoreFlow(core, COMMITTEE_CTX, {
    crn: '42999',
    course_code: 'NUR-255',
    title: 'Acute Care Nursing Synthesis',
    isbn: 'OER-NUR255',
    unit_price_cents: 0,
  });
  assert.equal(p2.steps_completed, 5);
  assert.equal(p2.section.created, true);

  const p3 = runFacilityIssueToGlToBoardFlow(core, COMMITTEE_CTX, {
    room_id: 'rm-main-sim1',
    asset_tag: 'HVAC-SIM-09',
    summary: 'Airflow balance',
    cost_cents: 8500,
  });
  assert.equal(p3.steps_completed, 5);
  assert.equal(p3.work_order_closed.status, 'CLOSED');
  assert.equal(getSystemDocsTrainingStatus(core).freshness, 'VERIFIED_FRESH');
});
