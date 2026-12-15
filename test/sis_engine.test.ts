import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ADVISOR_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';
import {
  disburseStudentAidAward,
  dropStudentByCrn,
  getSectionRoster,
  getSisSchedule,
  getSisStudentRecord,
  postSectionGrade,
  registerStudentByCrn,
} from '../src/sis_engine.ts';

test('SIS-01: Relational Transcript, Per-Student Degree Audit, CRN Prereq/Waitlist/Hold Gates, Grade Posting & SAP Aid Disbursement', () => {
  const core = createSeededNursingCollege();

  // Distinct per-student records & audits
  const maya = getSisStudentRecord(core, 'stu:1001')!;
  const jordan = getSisStudentRecord(core, 'stu:1002')!;
  assert.ok(maya.academic.earned_credits > jordan.academic.earned_credits);
  assert.ok(maya.academic.gpa > 3.5);

  // Jordan (stu:1002) blocked from CRN 41201 (NUR-201) due to missing NUR-101 prereq
  const prereqBlock = registerStudentByCrn(core, ADVISOR_CTX, 'stu:1002', '41201');
  assert.equal(prereqBlock.registered, false);
  assert.equal(prereqBlock.status, 'prereq_blocked');

  // Carlos (stu:1003) blocked by HOLD_ADV_SAP
  const holdBlock = registerStudentByCrn(core, ADVISOR_CTX, 'stu:1003', '41206');
  assert.equal(holdBlock.registered, false);
  assert.equal(holdBlock.status, 'hold_blocked');

  // Elena (stu:1005, completed NUR-201) waitlisted on full CRN 41203 (NUR-240 24/24)
  const wl = registerStudentByCrn(core, ADVISOR_CTX, 'stu:1005', '41203');
  assert.equal(wl.registered, false);
  assert.equal(wl.status, 'waitlisted');

  // Maya registers in CRN 41206 (PSY-110? or CE-BLS-10 88102) & drops cleanly
  const okReg = registerStudentByCrn(core, ADVISOR_CTX, 'stu:1001', '88102');
  assert.equal(okReg.registered, true);
  assert.equal(okReg.tuition_cents, 15000);
  const drp = dropStudentByCrn(core, ADVISOR_CTX, 'stu:1001', '88102');
  assert.equal(drp.dropped, true);

  // Faculty roster & final grade posting updates official transcript
  const roster = getSectionRoster(core, '41201');
  assert.ok(roster.roster.length >= 1);
  const mayaAttempt = (roster.roster as Array<{ attempt_id: string; student_id: string }>).find((r) => r.student_id === 'stu:1001')!;
  const posted = postSectionGrade(core, FACULTY_CTX, { attempt_id: mayaAttempt.attempt_id, grade: 'A' });
  assert.equal(posted.posted, true);
  const mayaAfter = getSisStudentRecord(core, 'stu:1001')!;
  assert.ok(mayaAfter.academic.earned_credits > maya.academic.earned_credits);

  // Title IV SAP blocks Pell disbursement for Carlos (stu:1003), allows Maya (stu:1001)
  const badAid = disburseStudentAidAward(core, ADVISOR_CTX, 'aid:1003-pell');
  assert.equal(badAid.disbursed, false);
  const goodAid = disburseStudentAidAward(core, ADVISOR_CTX, 'aid:1001-pell');
  assert.equal(goodAid.disbursed, true);

  assert.ok(getSisSchedule(core, 'NUR').length >= 3);
});
