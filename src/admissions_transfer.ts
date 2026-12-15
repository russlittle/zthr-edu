import { randomUUID } from 'node:crypto';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { seedRealisticSisData, type ResidencyCode } from './sis_engine.ts';

export interface TransferRule {
  source_institution: string;
  source_course: string;
  target_course_id: string;
  target_title: string;
  credits: number;
}

const TRANSFER_EQUIVALENCY_MATRIX: readonly TransferRule[] = [
  { source_institution: 'Regional State Univ', source_course: 'BIOL-1113', target_course_id: 'BIO-151', target_title: 'Human Anatomy & Physiology I', credits: 4 },
  { source_institution: 'Regional State Univ', source_course: 'ENGL-1110', target_course_id: 'ENG-101', target_title: 'English Composition I', credits: 3 },
  { source_institution: 'Metro Tech College', source_course: 'MATH-1200', target_course_id: 'MTH-118', target_title: 'Applied Dosage & Quantitative Reasoning', credits: 3 },
  { source_institution: 'Metro Tech College', source_course: 'PSYC-1010', target_course_id: 'PSY-110', target_title: 'Lifespan Human Development', credits: 3 },
];

export function initAdmissionsTables(core: ZthrEduCore): void {
  seedRealisticSisData(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS admissions_application (
      app_id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      residency TEXT NOT NULL,
      program_code TEXT NOT NULL,
      hs_gpa REAL NOT NULL,
      decision TEXT NOT NULL,
      student_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS dual_enroll_consent (
      consent_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      high_school TEXT NOT NULL,
      course_id TEXT NOT NULL,
      credits REAL NOT NULL,
      student_signed INTEGER NOT NULL,
      parent_signed INTEGER NOT NULL,
      counselor_signed INTEGER NOT NULL,
      college_signed INTEGER NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
}

export function submitAdmissionApplication(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { full_name: string; residency: ResidencyCode; program_code: string; hs_gpa: number }
) {
  initAdmissionsTables(core);
  const selective = args.program_code === 'AAS-NURS';
  const decision = selective && args.hs_gpa < 2.75 ? 'selective_review' : 'admitted';
  const studentId = `stu:${randomUUID().slice(0, 6)}`;
  const bannerId = `A00${Math.floor(100000 + Math.random() * 899999)}`;
  const appId = `adm:${randomUUID().slice(0, 8)}`;

  if (decision === 'admitted') {
    core.gov
      .prepare(
        `INSERT INTO sis_student (student_id, banner_id, full_name, residency, program_code, program_title, catalog_year, advisor_name, academic_standing, sap_status, pell_leu_pct, holds_json)
         VALUES (?, ?, ?, ?, ?, ?, '2026-2027', 'Elena Rivera, M.Ed.', 'GOOD', 'GOOD', 0, '[]')`
      )
      .run(studentId, bannerId, args.full_name, args.residency, args.program_code, args.program_code === 'AAS-NURS' ? 'A.A.S. Registered Nursing' : 'A.A. General Studies');
  }

  core.gov
    .prepare(`INSERT INTO admissions_application (app_id, full_name, residency, program_code, hs_gpa, decision, student_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(appId, args.full_name, args.residency, args.program_code, args.hs_gpa, decision, studentId, new Date().toISOString());
  core.recordLedger(ctx, 'admissions.application_decided', 'FERPA', { app_id: appId, decision, program_code: args.program_code });

  return { app_id: appId, student_id: studentId, banner_id: bannerId, decision };
}

export function evaluateTransferEquivalency(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; source_institution: string; source_course: string; source_grade: string }
) {
  initAdmissionsTables(core);
  const rule = TRANSFER_EQUIVALENCY_MATRIX.find(
    (r) => r.source_institution === args.source_institution && r.source_course === args.source_course
  );
  if (!rule) return { accepted: false, reason: `No articulation rule found for ${args.source_institution} ${args.source_course}.` };
  if (['D', 'F', 'W'].includes(args.source_grade.toUpperCase())) {
    return { accepted: false, reason: `Transfer credit requires C or better (received ${args.source_grade}).` };
  }

  core.gov
    .prepare(
      `INSERT INTO sis_transcript (attempt_id, student_id, term, crn, course_id, course_title, credits, grade, lda_iso, status)
       VALUES (?, ?, 'TR-EQ', null, ?, ?, ?, 'P', null, 'completed')`
    )
    .run(`tr:${randomUUID().slice(0, 8)}`, args.student_id, rule.target_course_id, `${rule.target_title} (Transfer)`, rule.credits);

  core.recordLedger(ctx, 'registrar.transfer_posted', 'FERPA', { ...args, target: rule.target_course_id, credits: rule.credits });
  return {
    accepted: true,
    target_course_id: rule.target_course_id,
    credits: rule.credits,
    reason: `Articulated ${args.source_course} → ${rule.target_course_id} (${rule.credits} cr, P grade).`,
  };
}

export function processDualEnrollmentConsent(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    student_id: string;
    high_school: string;
    course_id: string;
    credits: number;
    student_signed: boolean;
    parent_signed: boolean;
    counselor_signed: boolean;
    college_signed: boolean;
  }
) {
  initAdmissionsTables(core);
  const allSigned = args.student_signed && args.parent_signed && args.counselor_signed && args.college_signed;
  const capOk = args.credits <= 30;
  const approved = allSigned && capOk;
  const status = approved ? 'APPROVED_DISTRICT_BILLED' : !allSigned ? 'PENDING_SIGNATURES' : 'BLOCKED_CREDIT_CAP';
  const consentId = `ccp:${randomUUID().slice(0, 8)}`;

  core.gov
    .prepare(
      `INSERT INTO dual_enroll_consent (consent_id, student_id, high_school, course_id, credits, student_signed, parent_signed, counselor_signed, college_signed, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      consentId,
      args.student_id,
      args.high_school,
      args.course_id,
      args.credits,
      args.student_signed ? 1 : 0,
      args.parent_signed ? 1 : 0,
      args.counselor_signed ? 1 : 0,
      args.college_signed ? 1 : 0,
      status,
      new Date().toISOString()
    );
  core.recordLedger(ctx, 'admissions.dual_enrollment_consent', 'FERPA', { consent_id: consentId, status });
  return {
    consent_id: consentId,
    approved,
    status,
    reason: approved
      ? `4-party consent verified (${args.high_school}). Seat cleared; tuition routed to district/state chargeback.`
      : `Blocked (${status}): all 4 signatures (student, parent, HS counselor, college) and <=30 cr/yr required.`,
  };
}
