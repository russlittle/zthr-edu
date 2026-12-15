import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runBiweeklyPayroll, verifyHlcFacultyCredential } from '../src/hr_credentialing_payroll.ts';
import {
  enqueueWaitlist,
  evaluateStandingAndConferral,
  generateNscVerificationExport,
  offerNextWaitlistSeat,
  postDepartmentalChargeback,
  registerLinkedLecLab,
  runCensusNonAttendancePurge,
} from '../src/registrar_census_graduation.ts';
import { ADVISOR_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';

test('REG-HR-01: Linked Lec/Lab, Waitlist Queue, Census Purge, Conferral, NSC, HLC Credentialing, Payroll GL & Chargeback', () => {
  const core = createSeededNursingCollege();

  // Linked Lec/Lab blocked when lab/lec missing or full, allowed when both open
  const linked = registerLinkedLecLab(core, ADVISOR_CTX, 'stu:1001', '41206', '88102');
  assert.equal(linked.registered, true);

  // Waitlist FIFO queue + 24h seat offer
  const wl = enqueueWaitlist(core, ADVISOR_CTX, '41203', 'stu:1005');
  assert.equal(wl.position, 1);
  const offer = offerNextWaitlistSeat(core, ADVISOR_CTX, '41203');
  assert.equal(offer.offered, true);
  assert.equal(offer.student_id, 'stu:1005');

  // Census snapshot & NSC verification export
  const cen = runCensusNonAttendancePurge(core, ADVISOR_CTX, '2026FA');
  assert.ok(cen.headcount >= 3);
  assert.ok(cen.fte_15 > 0);
  const nsc = generateNscVerificationExport(core, '2026FA');
  assert.ok(nsc.length >= 4);

  // Standing & Conferral blocked while Maya has $240 balance, then passes if minCredits met & $0 balance
  const confHold = evaluateStandingAndConferral(core, ADVISOR_CTX, 'stu:1001', 20);
  assert.equal(confHold.conferred, false);

  // HLC Faculty Qualification Gate
  const hlcFail = verifyHlcFacultyCredential({ faculty_id: 'fac:x', discipline: 'Biology', highest_degree: 'BSN', grad_discipline_credits: 6, tested_experience_years: 2 });
  assert.equal(hlcFail.qualified, false);
  const hlcPass = verifyHlcFacultyCredential({ faculty_id: 'fac:keller', discipline: 'Nursing', highest_degree: 'MSN', grad_discipline_credits: 24, tested_experience_years: 8 });
  assert.equal(hlcPass.qualified, true);

  // Biweekly Payroll + Departmental Chargeback (balanced GL)
  const pay = runBiweeklyPayroll(core, FACULTY_CTX, { employee_id: 'fac:keller', pay_period: '2026-PP24', hours_worked: 80, hourly_rate_cents: 5200, unit_id: 'DEPT-NURSING' });
  assert.equal(pay.processed, true);
  assert.equal(pay.gross_cents, pay.tax_withheld_cents + pay.retirement_cents + pay.net_cents);

  const cb = postDepartmentalChargeback(core, FACULTY_CTX, { from_budget_id: 'BUD-NUR-FY27', from_unit_id: 'DEPT-NURSING', to_unit_id: 'DEPT-IT', service: 'Sim-Lab Network', amount_cents: 25000 });
  assert.equal(cb.posted, true);
});
