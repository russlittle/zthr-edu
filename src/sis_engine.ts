import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { applyPaymentOrAid, enrollLearnerAnyModality, getStudentBursarBalance } from './enrollment_money.ts';
import { evaluateAcademicRecord, type CourseAttempt } from './registrar_finaid.ts';

export type ResidencyCode = 'in_district' | 'out_of_district' | 'out_of_state';

const TUITION_PER_CREDIT_CENTS: Record<ResidencyCode, number> = {
  in_district: 13500,
  out_of_district: 21500,
  out_of_state: 34000,
};

export function initSisTables(core: ZthrEduCore): void {
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS sis_student (
      student_id TEXT PRIMARY KEY,
      banner_id TEXT NOT NULL,
      full_name TEXT NOT NULL,
      residency TEXT NOT NULL,
      program_code TEXT NOT NULL,
      program_title TEXT NOT NULL,
      catalog_year TEXT NOT NULL,
      advisor_name TEXT NOT NULL,
      academic_standing TEXT NOT NULL,
      sap_status TEXT NOT NULL,
      pell_leu_pct REAL NOT NULL DEFAULT 150,
      holds_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS sis_section (
      crn TEXT PRIMARY KEY,
      term TEXT NOT NULL,
      course_code TEXT NOT NULL,
      section_no TEXT NOT NULL,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      modality TEXT NOT NULL,
      instr_method TEXT NOT NULL,
      credits REAL NOT NULL,
      contact_hours REAL NOT NULL,
      lab_fee_cents INTEGER NOT NULL DEFAULT 0,
      flat_fee_cents INTEGER NOT NULL DEFAULT 0,
      days_times TEXT NOT NULL,
      room TEXT NOT NULL,
      campus TEXT NOT NULL,
      instructor TEXT NOT NULL,
      prereq_code TEXT,
      cip_code TEXT NOT NULL,
      capacity INTEGER NOT NULL,
      enrolled_count INTEGER NOT NULL DEFAULT 0,
      waitlist_count INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS sis_transcript (
      attempt_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      term TEXT NOT NULL,
      crn TEXT,
      course_id TEXT NOT NULL,
      course_title TEXT NOT NULL,
      credits REAL NOT NULL,
      grade TEXT NOT NULL,
      lda_iso TEXT,
      status TEXT NOT NULL -- completed | in_progress | dropped | withdrawn
    );

    CREATE TABLE IF NOT EXISTS sis_finaid_award (
      award_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      term TEXT NOT NULL,
      fund_name TEXT NOT NULL,
      source_code TEXT NOT NULL,
      offered_cents INTEGER NOT NULL,
      disbursed_cents INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL -- offered | accepted | disbursed | held_sap
    );
  `);
}

export function seedRealisticSisData(core: ZthrEduCore): void {
  initSisTables(core);
  const count = (core.gov.prepare(`SELECT COUNT(*) as c FROM sis_student`).get() as { c: number }).c;
  if (count > 0) return;

  const insertStu = core.gov.prepare(
    `INSERT INTO sis_student (student_id, banner_id, full_name, residency, program_code, program_title, catalog_year, advisor_name, academic_standing, sap_status, pell_leu_pct, holds_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertStu.run('stu:1001', 'A00104829', 'Maya Lin', 'in_district', 'AAS-NURS', 'A.A.S. Registered Nursing', '2025-2026', 'Elena Rivera, M.Ed.', 'GOOD', 'GOOD', 180, '[]');
  insertStu.run('stu:1002', 'A00109114', 'Jordan Reyes', 'out_of_district', 'AAS-NURS', 'A.A.S. Registered Nursing', '2025-2026', 'Elena Rivera, M.Ed.', 'GOOD', 'GOOD', 120, '[]');
  insertStu.run('stu:1003', 'A00112005', 'Carlos Vega', 'in_district', 'AAS-NURS', 'A.A.S. Registered Nursing', '2025-2026', 'Elena Rivera, M.Ed.', 'PROBATION', 'WARNING', 240, '["HOLD_ADV_SAP"]');
  insertStu.run('stu:1005', 'A00098441', 'Elena Rostova', 'in_district', 'AAS-NURS', 'A.A.S. Registered Nursing', '2024-2025', 'Dr. Marcus Vance', 'GOOD', 'GOOD', 310, '[]');

  const insertSec = core.gov.prepare(
    `INSERT INTO sis_section (crn, term, course_code, section_no, title, subject, modality, instr_method, credits, contact_hours, lab_fee_cents, flat_fee_cents, days_times, room, campus, instructor, prereq_code, cip_code, capacity, enrolled_count, waitlist_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertSec.run('41201', '2026FA', 'NUR-201', '01', 'Clinical Pharmacology & Dosage Safety', 'NUR', 'credit', 'HYB', 4, 6, 8500, 0, 'TR 09:00-11:15', 'HS-210 Sim Lab', 'Main Campus', 'Dr. Keller', 'NUR-101', '51.3801', 16, 14, 0);
  insertSec.run('41202', '2026FA', 'NUR-220', '01', 'Acute Care Nursing Clinical Rotation', 'NUR', 'credit', 'CLI', 5, 15, 14000, 0, 'F 06:30-18:30', 'MVH ICU Unit 4', 'Miami Valley Hospital', 'Dr. Keller', 'NUR-201', '51.3801', 8, 6, 0);
  insertSec.run('41203', '2026FA', 'NUR-240', '01', 'NCLEX-RN Synthesis & Capstone', 'NUR', 'credit', 'LEC', 4, 4, 4500, 0, 'MW 13:00-14:50', 'HS-105', 'Main Campus', 'Prof. Okafor', 'NUR-201', '51.3801', 24, 24, 3);
  insertSec.run('41204', '2026FA', 'BIO-152', '02', 'Human Anatomy & Physiology II', 'BIO', 'credit', 'LAB', 4, 6, 6500, 0, 'MW 09:00-11:45', 'SH-104 Wet Lab', 'Main Campus', 'Dr. Patel', 'BIO-151', '26.0403', 24, 20, 0);
  insertSec.run('41205', '2026FA', 'MTH-118', '04', 'Applied Dosage & Quantitative Reasoning', 'MTH', 'credit', 'ONL', 3, 3, 0, 0, 'Async Online', 'LMS ZTHR LMS/Bench', 'Online', 'Prof. Chen', null, '27.0301', 30, 22, 0);
  insertSec.run('41206', '2026FA', 'PSY-110', '01', 'Lifespan Human Development', 'PSY', 'credit', 'LEC', 3, 3, 0, 0, 'TR 13:00-14:15', 'FH-101', 'Main Campus', 'Prof. Alvarez', null, '42.2703', 35, 29, 0);
  insertSec.run('88101', '2026FA', 'CE-IV-20', 'N1', 'IV Therapy & Smart-Pump Certification', 'CE', 'ceu_clock_hour', 'LAB', 0, 20, 0, 25000, 'Sat 08:00-13:00', 'NR-112 Sim', 'North Regional Center', 'Dr. Keller', null, '51.3901', 12, 8, 0);
  insertSec.run('88102', '2026FA', 'CE-BLS-10', 'W1', 'AHA Basic Life Support (BLS) Provider', 'CE', 'continuing_ed', 'LAB', 0, 10, 0, 15000, 'Wed 18:00-22:00', 'HS-110', 'Main Campus', 'Instr. Morales', null, '51.0904', 18, 11, 0);
  insertSec.run('92001', '2026FA', 'WF-MED-105', 'A1', 'Hospital Clinical Med-Tech Apprenticeship', 'WKF', 'workforce_apprenticeship', 'OJT', 0, 120, 0, 45000, 'Employer Shift', 'Premier Health', 'Workforce Center', 'Preceptor RN', null, '51.0801', 10, 6, 0);
  insertSec.run('92002', '2026FA', 'WF-CNC-101', 'A2', 'Precision CNC Setup & Metrology', 'WKF', 'workforce_apprenticeship', 'LAB', 0, 40, 0, 30000, 'MW 17:30-20:30', 'AT-102 Shop', 'Workforce Center', 'Master Tech Boyd', null, '48.0510', 12, 7, 0);

  const insTr = core.gov.prepare(
    `INSERT INTO sis_transcript (attempt_id, student_id, term, crn, course_id, course_title, credits, grade, lda_iso, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  // Maya Lin (stu:1001): strong history + in-progress NUR-201 & CE-IV-20
  insTr.run('tr:1001-1', 'stu:1001', '2025FA', null, 'BIO-151', 'Human Anatomy & Physiology I', 4, 'A', null, 'completed');
  insTr.run('tr:1001-2', 'stu:1001', '2025FA', null, 'ENG-101', 'English Composition I', 3, 'B+', null, 'completed');
  insTr.run('tr:1001-3', 'stu:1001', '2025FA', null, 'MTH-118', 'Applied Dosage & Quantitative Reasoning', 3, 'A', null, 'completed');
  insTr.run('tr:1001-4', 'stu:1001', '2026SP', null, 'BIO-152', 'Human Anatomy & Physiology II', 4, 'A-', null, 'completed');
  insTr.run('tr:1001-5', 'stu:1001', '2026SP', null, 'NUR-101', 'Foundations of Nursing', 6, 'B+', null, 'completed');
  insTr.run('tr:1001-6', 'stu:1001', '2026SP', null, 'PSY-110', 'Lifespan Human Development', 3, 'A', null, 'completed');
  insTr.run('tr:1001-7', 'stu:1001', '2026FA', '41201', 'NUR-201', 'Clinical Pharmacology & Dosage Safety', 4, 'IP', '2026-12-10', 'in_progress');
  insTr.run('tr:1001-8', 'stu:1001', '2026FA', '88101', 'CE-IV-20', 'IV Therapy & Smart-Pump Certification', 0, 'IP', '2026-12-10', 'in_progress');

  // Jordan Reyes (stu:1002): repeat forgiveness BIO-151 D -> A, needs NUR-101 before NUR-201
  insTr.run('tr:1002-1', 'stu:1002', '2025FA', null, 'BIO-151', 'Human Anatomy & Physiology I', 4, 'D', null, 'completed');
  insTr.run('tr:1002-2', 'stu:1002', '2026SP', null, 'BIO-151', 'Human Anatomy & Physiology I', 4, 'A', null, 'completed');
  insTr.run('tr:1002-3', 'stu:1002', '2026SP', null, 'ENG-101', 'English Composition I', 3, 'B', null, 'completed');
  insTr.run('tr:1002-4', 'stu:1002', '2026FA', '41205', 'MTH-118', 'Applied Dosage & Quantitative Reasoning', 3, 'IP', '2026-12-09', 'in_progress');

  // Carlos Vega (stu:1003): SAP Warning, had W + F in 2026SP
  insTr.run('tr:1003-1', 'stu:1003', '2026SP', null, 'BIO-151', 'Human Anatomy & Physiology I', 4, 'F', '2026-03-14', 'completed');
  insTr.run('tr:1003-2', 'stu:1003', '2026SP', null, 'ENG-101', 'English Composition I', 3, 'W', '2026-02-20', 'withdrawn');
  insTr.run('tr:1003-3', 'stu:1003', '2026FA', '41205', 'MTH-118', 'Applied Dosage & Quantitative Reasoning', 3, 'IP', '2026-12-11', 'in_progress');

  // Elena Rostova (stu:1005): near-completer ready for Acute Care & Capstone
  insTr.run('tr:1005-1', 'stu:1005', '2025FA', null, 'BIO-151', 'Human Anatomy & Physiology I', 4, 'A', null, 'completed');
  insTr.run('tr:1005-2', 'stu:1005', '2025FA', null, 'BIO-152', 'Human Anatomy & Physiology II', 4, 'A', null, 'completed');
  insTr.run('tr:1005-3', 'stu:1005', '2026SP', null, 'NUR-101', 'Foundations of Nursing', 6, 'A', null, 'completed');
  insTr.run('tr:1005-4', 'stu:1005', '2026SP', null, 'NUR-201', 'Clinical Pharmacology & Dosage Safety', 4, 'A-', null, 'completed');
  insTr.run('tr:1005-5', 'stu:1005', '2026FA', '41202', 'NUR-220', 'Acute Care Nursing Clinical Rotation', 5, 'IP', '2026-12-12', 'in_progress');

  const insAid = core.gov.prepare(
    `INSERT INTO sis_finaid_award (award_id, student_id, term, fund_name, source_code, offered_cents, disbursed_cents, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insAid.run('aid:1001-pell', 'stu:1001', '2026FA', 'Federal Pell Grant', 'pell_title_iv', 180000, 50000, 'accepted');
  insAid.run('aid:1001-wkf', 'stu:1001', '2026FA', 'Hospital Workforce Sponsor Voucher', 'workforce_sponsor', 25000, 25000, 'disbursed');
  insAid.run('aid:1002-pell', 'stu:1002', '2026FA', 'Federal Pell Grant', 'pell_title_iv', 150000, 0, 'offered');
  insAid.run('aid:1003-pell', 'stu:1003', '2026FA', 'Federal Pell Grant', 'pell_title_iv', 150000, 0, 'held_sap');
  insAid.run('aid:1005-sch', 'stu:1005', '2026FA', 'Nursing Excellence Scholarship', 'scholarship_grant', 100000, 0, 'accepted');
}

const AAS_NURSING_BLOCKS = [
  { block: 'General Education Core', required: ['ENG-101', 'MTH-118', 'PSY-110'] },
  { block: 'Pre-Nursing Biological Sciences', required: ['BIO-151', 'BIO-152'] },
  { block: 'Nursing Core & Clinical Sequence', required: ['NUR-101', 'NUR-201', 'NUR-220', 'NUR-240'] },
];

export function getSisStudents(core: ZthrEduCore) {
  seedRealisticSisData(core);
  return core.gov.prepare(`SELECT * FROM sis_student ORDER BY student_id`).all();
}

export function getSisSchedule(core: ZthrEduCore, query = '', modality = 'all') {
  seedRealisticSisData(core);
  const rows = core.gov.prepare(`SELECT * FROM sis_section ORDER BY crn`).all() as Array<Record<string, unknown>>;
  const q = query.trim().toLowerCase();
  return rows.filter((r) => {
    const modOk = modality === 'all' || r['modality'] === modality;
    if (!modOk) return false;
    if (!q) return true;
    return `${r['crn']} ${r['course_code']} ${r['title']} ${r['instructor']} ${r['campus']}`.toLowerCase().includes(q);
  });
}

export function getSisStudentRecord(core: ZthrEduCore, studentId: string) {
  seedRealisticSisData(core);
  const stu = core.gov.prepare(`SELECT * FROM sis_student WHERE student_id = ?`).get(studentId) as Record<string, unknown> | undefined;
  if (!stu) return null;

  const transcript = core.gov
    .prepare(`SELECT * FROM sis_transcript WHERE student_id = ? ORDER BY term ASC, course_id ASC`)
    .all(studentId) as Array<{
      attempt_id: string;
      term: string;
      crn: string | null;
      course_id: string;
      course_title: string;
      credits: number;
      grade: string;
      lda_iso: string | null;
      status: string;
    }>;

  const attemptsForGpa: CourseAttempt[] = transcript
    .filter((t) => t.status === 'completed' || t.status === 'withdrawn')
    .map((t) => ({ course_id: t.course_id, term: t.term, credits: t.credits, grade: t.grade, repeat_policy: 'use_highest' }));
  const academic = evaluateAcademicRecord(attemptsForGpa);

  const completedSet = new Set(transcript.filter((t) => t.status === 'completed' && !['F', 'W', 'I'].includes(t.grade)).map((t) => t.course_id));
  const inProgressSet = new Set(transcript.filter((t) => t.status === 'in_progress').map((t) => t.course_id));

  const degreeAudit = AAS_NURSING_BLOCKS.map((b) => {
    const items = b.required.map((code) => ({
      course_id: code,
      status: completedSet.has(code) ? 'Satisfied' : inProgressSet.has(code) ? 'In Progress' : 'Still Needed',
    }));
    const satisfiedCount = items.filter((i) => i.status === 'Satisfied').length;
    return {
      block_name: b.block,
      satisfied_count: satisfiedCount,
      total_count: items.length,
      complete: satisfiedCount === items.length,
      items,
    };
  });

  const awards = core.gov.prepare(`SELECT * FROM sis_finaid_award WHERE student_id = ? ORDER BY award_id`).all(studentId);
  const bursar = getStudentBursarBalance(core, studentId);
  const clin = core.getClinicalClearance({ user_id: 'clin:coord', role: 'clinical_coordinator', campus_id: 'MAIN' }, studentId);

  return {
    student: stu,
    academic,
    transcript,
    degree_audit: degreeAudit,
    awards,
    bursar,
    clinical_clearance: clin,
    tuition_rate_cents: TUITION_PER_CREDIT_CENTS[stu['residency'] as ResidencyCode] ?? 13500,
  };
}

export function registerStudentByCrn(core: ZthrEduCore, ctx: CallerContext, studentId: string, crn: string) {
  seedRealisticSisData(core);
  const stu = core.gov.prepare(`SELECT * FROM sis_student WHERE student_id = ?`).get(studentId) as
    | { student_id: string; residency: ResidencyCode; holds_json: string }
    | undefined;
  if (!stu) return { registered: false, status: 'error', reason: `Unknown student ${studentId}` };

  const sec = core.gov.prepare(`SELECT * FROM sis_section WHERE crn = ?`).get(crn) as
    | {
        crn: string;
        term: string;
        course_code: string;
        title: string;
        modality: 'credit' | 'continuing_ed' | 'ceu_clock_hour' | 'workforce_apprenticeship';
        credits: number;
        contact_hours: number;
        lab_fee_cents: number;
        flat_fee_cents: number;
        campus: string;
        prereq_code: string | null;
        capacity: number;
        enrolled_count: number;
      }
    | undefined;
  if (!sec) return { registered: false, status: 'error', reason: `CRN ${crn} not found in term schedule.` };

  const holds = JSON.parse(stu.holds_json) as string[];
  if (holds.length > 0) {
    return { registered: false, status: 'hold_blocked', reason: `Registration blocked by active hold (${holds.join(', ')}). Clear with Advising/Bursar first.` };
  }

  const dup = core.gov
    .prepare(`SELECT attempt_id FROM sis_transcript WHERE student_id = ? AND crn = ? AND status = 'in_progress'`)
    .get(studentId, crn);
  if (dup) {
    return { registered: false, status: 'duplicate', reason: `Already registered in CRN ${crn} (${sec.course_code}).` };
  }

  if (sec.prereq_code) {
    const met = core.gov
      .prepare(`SELECT grade FROM sis_transcript WHERE student_id = ? AND course_id = ? AND status = 'completed' AND grade NOT IN ('F','D','W','I')`)
      .get(studentId, sec.prereq_code);
    if (!met) {
      return {
        registered: false,
        status: 'prereq_blocked',
        reason: `Prerequisite not met: ${sec.course_code} requires completed ${sec.prereq_code} (C or better).`,
      };
    }
  }

  if (sec.enrolled_count >= sec.capacity) {
    core.gov.prepare(`UPDATE sis_section SET waitlist_count = waitlist_count + 1 WHERE crn = ?`).run(crn);
    return { registered: false, status: 'waitlisted', reason: `CRN ${crn} (${sec.course_code}) is full (${sec.enrolled_count}/${sec.capacity}). Added to waitlist.` };
  }

  const rate = TUITION_PER_CREDIT_CENTS[stu.residency] ?? 13500;
  const tuitionCents = sec.modality === 'credit' ? Math.round(sec.credits * rate) + sec.lab_fee_cents : sec.flat_fee_cents;

  const enr = enrollLearnerAnyModality(core, ctx, {
    student_id: studentId,
    offering_code: sec.course_code,
    offering_title: `${sec.title} (CRN ${sec.crn})`,
    modality: sec.modality,
    campus_id: sec.campus,
    credits: sec.credits,
    contact_hours: sec.contact_hours,
    tuition_cents: tuitionCents,
  });

  core.gov.prepare(`UPDATE sis_section SET enrolled_count = enrolled_count + 1 WHERE crn = ?`).run(crn);
  core.gov
    .prepare(`INSERT INTO sis_transcript (attempt_id, student_id, term, crn, course_id, course_title, credits, grade, lda_iso, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'IP', ?, 'in_progress')`)
    .run(`tr:${randomUUID().slice(0, 8)}`, studentId, sec.term, crn, sec.course_code, sec.title, sec.credits, new Date().toISOString().slice(0, 10));

  return {
    registered: true,
    status: 'enrolled',
    crn,
    tuition_cents: tuitionCents,
    balance_cents: enr.balance_cents,
    reason: `Registered in CRN ${crn} (${sec.course_code} · ${sec.title}). Assessed $${(tuitionCents / 100).toFixed(2)} (${stu.residency.replace(/_/g, ' ')}).`,
  };
}

export function dropStudentByCrn(core: ZthrEduCore, ctx: CallerContext, studentId: string, crn: string) {
  seedRealisticSisData(core);
  const row = core.gov
    .prepare(`SELECT * FROM sis_transcript WHERE student_id = ? AND crn = ? AND status = 'in_progress'`)
    .get(studentId, crn) as { attempt_id: string; course_id: string } | undefined;
  if (!row) return { dropped: false, reason: `No active enrollment found for CRN ${crn}.` };

  core.gov.prepare(`UPDATE sis_transcript SET status = 'withdrawn', grade = 'W' WHERE attempt_id = ?`).run(row.attempt_id);
  core.gov.prepare(`UPDATE sis_section SET enrolled_count = MAX(0, enrolled_count - 1) WHERE crn = ?`).run(crn);
  core.recordLedger(ctx, 'sis.section_dropped', 'FERPA', { student_id: studentId, crn, course_id: row.course_id, grade: 'W' });

  return { dropped: true, reason: `Dropped/Withdrawn from CRN ${crn} (${row.course_id}) with grade W recorded on transcript.` };
}

export function getSectionRoster(core: ZthrEduCore, crn: string) {
  seedRealisticSisData(core);
  const sec = core.gov.prepare(`SELECT * FROM sis_section WHERE crn = ?`).get(crn);
  const roster = core.gov
    .prepare(
      `SELECT t.attempt_id, t.student_id, s.banner_id, s.full_name, s.program_code, t.grade, t.lda_iso, t.status
       FROM sis_transcript t JOIN sis_student s ON t.student_id = s.student_id
       WHERE t.crn = ? ORDER BY s.full_name`
    )
    .all(crn);
  return { section: sec, roster };
}

export function postSectionGrade(core: ZthrEduCore, ctx: CallerContext, args: { attempt_id: string; grade: string; lda_iso?: string }) {
  seedRealisticSisData(core);
  const row = core.gov.prepare(`SELECT * FROM sis_transcript WHERE attempt_id = ?`).get(args.attempt_id) as
    | { attempt_id: string; student_id: string; course_id: string }
    | undefined;
  if (!row) return { posted: false, reason: 'Transcript attempt not found.' };

  const status = args.grade === 'W' ? 'withdrawn' : 'completed';
  core.gov
    .prepare(`UPDATE sis_transcript SET grade = ?, status = ?, lda_iso = COALESCE(?, lda_iso) WHERE attempt_id = ?`)
    .run(args.grade, status, args.lda_iso ?? new Date().toISOString().slice(0, 10), args.attempt_id);
  core.recordLedger(ctx, 'sis.grade_posted', 'FERPA', { attempt_id: args.attempt_id, student_id: row.student_id, course_id: row.course_id, grade: args.grade });
  return { posted: true, reason: `Posted final grade ${args.grade} for ${row.course_id} (${row.student_id}). Official GPA updated.` };
}

export function disburseStudentAidAward(core: ZthrEduCore, ctx: CallerContext, awardId: string) {
  seedRealisticSisData(core);
  const award = core.gov.prepare(`SELECT * FROM sis_finaid_award WHERE award_id = ?`).get(awardId) as
    | { award_id: string; student_id: string; fund_name: string; source_code: 'pell_title_iv' | 'workforce_sponsor' | 'scholarship_grant'; offered_cents: number; disbursed_cents: number; status: string }
    | undefined;
  if (!award) return { disbursed: false, reason: 'Aid award not found.' };

  const stu = core.gov.prepare(`SELECT sap_status, pell_leu_pct FROM sis_student WHERE student_id = ?`).get(award.student_id) as
    | { sap_status: string; pell_leu_pct: number }
    | undefined;
  const remaining = award.offered_cents - award.disbursed_cents;
  if (remaining <= 0) return { disbursed: false, reason: `${award.fund_name} is already fully disbursed.` };

  const res = applyPaymentOrAid(core, ctx, {
    student_id: award.student_id,
    source: award.source_code,
    amount_cents: remaining,
    sap_check:
      award.source_code === 'pell_title_iv' && stu
        ? {
            gpa: stu.sap_status === 'GOOD' ? 3.5 : 1.7,
            attempted_credits: 30,
            earned_credits: stu.sap_status === 'GOOD' ? 28 : 14,
            pell_leu_pct: stu.pell_leu_pct,
            prior_status: stu.sap_status === 'GOOD' ? 'GOOD' : 'SUSPENSION',
          }
        : undefined,
  });

  if (!res.applied) {
    core.gov.prepare(`UPDATE sis_finaid_award SET status = 'held_sap' WHERE award_id = ?`).run(awardId);
    return { disbursed: false, reason: res.reason };
  }

  core.gov.prepare(`UPDATE sis_finaid_award SET disbursed_cents = offered_cents, status = 'disbursed' WHERE award_id = ?`).run(awardId);
  return { disbursed: true, balance_after_cents: res.balance_after_cents, reason: `Disbursed ${award.fund_name} ($${(remaining / 100).toFixed(2)}).` };
}
