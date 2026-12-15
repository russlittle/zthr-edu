import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluateEmployeeLeave, evaluateStudentLeave, getIntentStudioLockStatus } from '../src/leave_timeoff.ts';
import { ADVISOR_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';

test('LEAVE-01: College CBA Time-Off, Sabbatical, FMLA, USERRA & Student Protected Withdrawal + Intent Studio Lock', () => {
  const core = createSeededNursingCollege();
  const bal = { sick: 120, vacation: 80, personal: 24, fmla_remaining: 480 };

  // Sabbatical blocked under 6 yrs, approved at 7 yrs FT
  const sabBlocked = evaluateEmployeeLeave(core, FACULTY_CTX, {
    employee_id: 'fac:new',
    employee_type: 'full_time_faculty',
    years_of_service: 3,
    leave_type: 'sabbatical',
    hours_requested: 320,
    balances_hours: bal,
  });
  assert.equal(sabBlocked.approved, false);

  const sabOk = evaluateEmployeeLeave(core, FACULTY_CTX, {
    employee_id: 'fac:keller',
    employee_type: 'full_time_faculty',
    years_of_service: 7,
    leave_type: 'sabbatical',
    hours_requested: 320,
    balances_hours: bal,
  });
  assert.equal(sabOk.approved, true);
  assert.equal(sabOk.rule_citation, 'CBA-ART-14-SABBATICAL');

  // Sick overdraw blocked
  const sickOver = evaluateEmployeeLeave(core, FACULTY_CTX, {
    employee_id: 'fac:keller',
    employee_type: 'full_time_faculty',
    years_of_service: 7,
    leave_type: 'sick',
    hours_requested: 200,
    balances_hours: bal,
  });
  assert.equal(sickOver.approved, false);

  // FMLA job-protected with medical cert
  const fmla = evaluateEmployeeLeave(core, FACULTY_CTX, {
    employee_id: 'fac:keller',
    employee_type: 'full_time_faculty',
    years_of_service: 7,
    leave_type: 'fmla',
    hours_requested: 160,
    balances_hours: bal,
    has_medical_cert: true,
  });
  assert.equal(fmla.approved, true);
  assert.equal(fmla.job_protected, true);
  assert.equal(fmla.remaining_hours, 320);

  // Student military deployment guarantees 100% refund & seat return
  const milStu = evaluateStudentLeave(core, ADVISOR_CTX, {
    student_id: 'stu:1001',
    leave_type: 'military_deployment',
    has_documentation: true,
    term_progress_pct: 40,
    tuition_paid_cents: 74000,
  });
  assert.equal(milStu.approved, true);
  assert.equal(milStu.seat_return_guaranteed, true);
  assert.equal(milStu.refund_cents, 74000);

  // Intent Studio lock manifest
  const lock = getIntentStudioLockStatus();
  assert.equal(lock.locked, true);
  assert.equal(lock.persona_count, 17);
  assert.equal(lock.registered_intent_count, 17);
  assert.equal(lock.lock_sha256.length, 64);
});
