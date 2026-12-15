import { randomUUID } from 'node:crypto';
import { email as emailSchema, text as textSchema } from '../blocks/validate/index.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { postDoubleEntry } from './ledger_infra.ts';

export function initSpecializedCollegeTables(core: ZthrEduCore): void {
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS public_clinic_appt (
      appt_id TEXT PRIMARY KEY,
      clinic_type TEXT NOT NULL,
      patient_alias TEXT NOT NULL,
      student_id TEXT NOT NULL,
      procedure_code TEXT NOT NULL,
      fee_cents INTEGER NOT NULL,
      consent_signed INTEGER NOT NULL,
      faculty_signoff TEXT,
      journal_id TEXT,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS academy_hour_log (
      log_id TEXT PRIMARY KEY,
      academy_type TEXT NOT NULL,
      cadet_id TEXT NOT NULL,
      hour_category TEXT NOT NULL,
      hours REAL NOT NULL,
      medical_clearance_valid INTEGER NOT NULL,
      instructor_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS childcare_checkin (
      checkin_id TEXT PRIMARY KEY,
      room_name TEXT NOT NULL,
      child_alias TEXT NOT NULL,
      parent_student_id TEXT NOT NULL,
      ccampis_eligible INTEGER NOT NULL,
      staff_on_duty INTEGER NOT NULL,
      max_ratio_per_staff INTEGER NOT NULL,
      status TEXT NOT NULL,
      checked_in_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS abe_nrs_assessment (
      assess_id TEXT PRIMARY KEY,
      learner_id TEXT NOT NULL,
      instrument TEXT NOT NULL,
      domain TEXT NOT NULL,
      test_stage TEXT NOT NULL,
      scale_score INTEGER NOT NULL,
      efl_level INTEGER NOT NULL,
      instructional_hours REAL NOT NULL,
      msg_earned INTEGER NOT NULL DEFAULT 0,
      recorded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS box_office_ticket (
      ticket_id TEXT PRIMARY KEY,
      event_name TEXT NOT NULL,
      venue TEXT NOT NULL,
      seat_code TEXT NOT NULL,
      patron_name TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      journal_id TEXT,
      qr_token TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS foia_clery_log (
      record_id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      compartment TEXT NOT NULL,
      redaction_reason TEXT,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS campus_directory (
      entry_id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      title TEXT NOT NULL,
      department TEXT NOT NULL,
      campus_id TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS support_resource_meta (
      resource_id TEXT PRIMARY KEY,
      provider_type TEXT NOT NULL,
      college_administered INTEGER NOT NULL DEFAULT 1,
      active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );
  `);
}

export function bookAndSettleClinicAppointment(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    clinic_type: 'DENTAL_HYGIENE' | 'COSMETOLOGY' | 'AUTO_LAB' | 'MASSAGE';
    patient_alias: string;
    student_id: string;
    procedure_code: string;
    fee_cents: number;
    consent_signed: boolean;
    faculty_signoff: string;
  }
) {
  initSpecializedCollegeTables(core);
  if (!args.consent_signed) throw new Error('Public patient informed student-provider consent is required');
  if (args.fee_cents < 0 || !Number.isInteger(args.fee_cents)) throw new Error('fee_cents must be non-negative integer');

  const apptId = `cln:${randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  let journalId: string | null = null;

  if (args.fee_cents > 0) {
    const gl = postDoubleEntry(core, ctx, `Public Clinic POS (${args.clinic_type}): ${args.procedure_code}`, [
      { account: 'AUX_CLINIC_CASH_AR', debit_cents: args.fee_cents, credit_cents: 0, fund: 'AUXILIARY', campus_id: ctx.campus_id },
      { account: `AUX_${args.clinic_type}_REV`, debit_cents: 0, credit_cents: args.fee_cents, fund: 'AUXILIARY', campus_id: ctx.campus_id },
    ]);
    journalId = gl.journal_id;
  }

  core.gov
    .prepare(
      `INSERT INTO public_clinic_appt (appt_id, clinic_type, patient_alias, student_id, procedure_code, fee_cents, consent_signed, faculty_signoff, journal_id, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, 'COMPLETED_SIGNED', ?)`
    )
    .run(apptId, args.clinic_type, args.patient_alias, args.student_id, args.procedure_code, args.fee_cents, args.faculty_signoff, journalId, now);

  core.recordLedger(ctx, 'clinic.public_procedure_settled', 'HIPAA', {
    appt_id: apptId,
    clinic_type: args.clinic_type,
    student_id: args.student_id,
    fee_cents: args.fee_cents,
    journal_id: journalId,
  });
  return { appt_id: apptId, status: 'COMPLETED_SIGNED', fee_cents: args.fee_cents, journal_id: journalId };
}

export function logAcademySkillHours(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    academy_type: 'CDL_ELDT' | 'AVIATION_PART147' | 'POLICE_POST' | 'FIRE_NFPA';
    cadet_id: string;
    hour_category: string;
    hours: number;
    medical_clearance_valid: boolean;
  }
) {
  initSpecializedCollegeTables(core);
  if (!args.medical_clearance_valid) {
    throw new Error(`Academy safety gate blocked: valid DOT/FAA/POST medical clearance required for ${args.cadet_id}`);
  }
  if (args.hours <= 0) throw new Error('hours must be positive');

  const logId = `acd:${randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  core.gov
    .prepare(
      `INSERT INTO academy_hour_log (log_id, academy_type, cadet_id, hour_category, hours, medical_clearance_valid, instructor_id, created_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?)`
    )
    .run(logId, args.academy_type, args.cadet_id, args.hour_category, args.hours, ctx.user_id, now);
  core.recordLedger(ctx, 'academy.skill_hours_logged', 'OPS', {
    log_id: logId,
    academy_type: args.academy_type,
    cadet_id: args.cadet_id,
    hours: args.hours,
  });

  const totals = core.gov
    .prepare(`SELECT COALESCE(SUM(hours), 0) AS total_hours FROM academy_hour_log WHERE academy_type = ? AND cadet_id = ?`)
    .get(args.academy_type, args.cadet_id) as { total_hours: number };
  return { log_id: logId, total_hours: totals.total_hours };
}

export function checkInChildcareWithRatioGuard(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    room_name: string;
    child_alias: string;
    parent_student_id: string;
    ccampis_eligible: boolean;
    staff_on_duty: number;
    max_ratio_per_staff?: number;
  }
) {
  initSpecializedCollegeTables(core);
  if (args.staff_on_duty <= 0) throw new Error('At least 1 qualified teacher required on duty');
  const maxPerStaff = args.max_ratio_per_staff ?? 4; // infant/toddler conservative default 1:4
  const capacity = args.staff_on_duty * maxPerStaff;
  const active = core.gov
    .prepare(`SELECT COUNT(*) AS cnt FROM childcare_checkin WHERE room_name = ? AND status = 'CHECKED_IN'`)
    .get(args.room_name) as { cnt: number };

  if (active.cnt >= capacity) {
    throw new Error(`State ratio gate blocked check-in for ${args.room_name}: ${active.cnt}/${capacity} children`);
  }

  const checkinId = `cc:${randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  core.gov
    .prepare(
      `INSERT INTO childcare_checkin (checkin_id, room_name, child_alias, parent_student_id, ccampis_eligible, staff_on_duty, max_ratio_per_staff, status, checked_in_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'CHECKED_IN', ?)`
    )
    .run(checkinId, args.room_name, args.child_alias, args.parent_student_id, args.ccampis_eligible ? 1 : 0, args.staff_on_duty, maxPerStaff, now);
  core.recordLedger(ctx, 'childcare.checked_in', 'OPS', {
    checkin_id: checkinId,
    room_name: args.room_name,
    ccampis_eligible: args.ccampis_eligible,
    occupancy: active.cnt + 1,
    capacity,
  });
  return { checkin_id: checkinId, occupancy: active.cnt + 1, capacity };
}

export function recordAbeNrsAssessment(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    learner_id: string;
    instrument: 'TABE_11_12' | 'CASAS_GOALS' | 'BEST_PLUS';
    domain: 'READING' | 'MATH' | 'ESL_SPEAKING';
    test_stage: 'PRE_TEST' | 'POST_TEST';
    scale_score: number;
    instructional_hours: number;
  }
) {
  initSpecializedCollegeTables(core);
  // Deterministic OCTAE EFL Level mapping (1..6)
  const efl =
    args.scale_score >= 617
      ? 6
      : args.scale_score >= 576
        ? 5
        : args.scale_score >= 536
          ? 4
          : args.scale_score >= 501
            ? 3
            : args.scale_score >= 442
              ? 2
              : 1;

  let msgEarned = 0;
  if (args.test_stage === 'POST_TEST') {
    if (args.instructional_hours < 12) {
      throw new Error('NRS Title II requires >= 12 reportable instructional hours for post-test MSG evaluation');
    }
    const pre = core.gov
      .prepare(
        `SELECT efl_level FROM abe_nrs_assessment WHERE learner_id = ? AND domain = ? AND test_stage = 'PRE_TEST' ORDER BY rowid DESC LIMIT 1`
      )
      .get(args.learner_id, args.domain) as { efl_level: number } | undefined;
    if (pre && efl > pre.efl_level) {
      msgEarned = 1;
    }
  }

  const assessId = `nrs:${randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  core.gov
    .prepare(
      `INSERT INTO abe_nrs_assessment (assess_id, learner_id, instrument, domain, test_stage, scale_score, efl_level, instructional_hours, msg_earned, recorded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(assessId, args.learner_id, args.instrument, args.domain, args.test_stage, args.scale_score, efl, args.instructional_hours, msgEarned, now);
  core.recordLedger(ctx, 'abe_nrs.assessment_recorded', 'OPS', {
    assess_id: assessId,
    learner_id: args.learner_id,
    efl_level: efl,
    msg_earned: msgEarned,
  });
  return { assess_id: assessId, efl_level: efl, msg_earned: msgEarned };
}

export function issueBoxOfficeTicket(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { event_name: string; venue: string; seat_code: string; patron_name: string; price_cents: number }
) {
  initSpecializedCollegeTables(core);
  const duplicate = core.gov
    .prepare(`SELECT ticket_id FROM box_office_ticket WHERE event_name = ? AND seat_code = ?`)
    .get(args.event_name, args.seat_code) as { ticket_id: string } | undefined;
  if (duplicate) throw new Error(`Seat ${args.seat_code} already sold for ${args.event_name}`);

  const ticketId = `tkt:${randomUUID().slice(0, 8)}`;
  const qrToken = `QR-${randomUUID().slice(0, 12).toUpperCase()}`;
  const now = new Date().toISOString();
  let journalId: string | null = null;

  if (args.price_cents > 0) {
    const gl = postDoubleEntry(core, ctx, `Box Office Deferred Ticket Rev: ${args.event_name} (${args.seat_code})`, [
      { account: 'AUX_BOX_OFFICE_CASH', debit_cents: args.price_cents, credit_cents: 0, fund: 'AUXILIARY', campus_id: ctx.campus_id },
      { account: 'DEFERRED_TICKET_REVENUE', debit_cents: 0, credit_cents: args.price_cents, fund: 'AUXILIARY', campus_id: ctx.campus_id },
    ]);
    journalId = gl.journal_id;
  }

  core.gov
    .prepare(
      `INSERT INTO box_office_ticket (ticket_id, event_name, venue, seat_code, patron_name, price_cents, journal_id, qr_token, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(ticketId, args.event_name, args.venue, args.seat_code, args.patron_name, args.price_cents, journalId, qrToken, now);
  core.recordLedger(ctx, 'box_office.ticket_issued', 'LEDGER', {
    ticket_id: ticketId,
    event_name: args.event_name,
    seat_code: args.seat_code,
    price_cents: args.price_cents,
  });
  return { ticket_id: ticketId, qr_token: qrToken, journal_id: journalId };
}

export function logFoiaOrCleryEvent(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { category: 'FOIA_REQUEST' | 'CLERY_CRIME_LOG' | 'SBDC_IMPACT'; title: string; redaction_reason?: string }
) {
  initSpecializedCollegeTables(core);
  const recordId = `cmp:${randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const compartment = args.category === 'FOIA_REQUEST' ? 'LEGAL_FOIA' : args.category === 'CLERY_CRIME_LOG' ? 'CLERY_PUBLIC_LOG' : 'SBDC_NDA';
  core.gov
    .prepare(
      `INSERT INTO foia_clery_log (record_id, category, title, compartment, redaction_reason, status, created_at)
       VALUES (?, ?, ?, ?, ?, 'LOGGED', ?)`
    )
    .run(recordId, args.category, args.title, compartment, args.redaction_reason ?? null, now);
  core.recordLedger(ctx, 'compliance.event_logged', 'OPS', { record_id: recordId, category: args.category, compartment });
  return { record_id: recordId, compartment, status: 'LOGGED' };
}

export function getSpecializedOpsSnapshot(core: ZthrEduCore) {
  initSpecializedCollegeTables(core);
  if ((core.gov.prepare(`SELECT COUNT(*) AS cnt FROM campus_directory`).get() as { cnt: number }).cnt === 0) {
    const seedDir = [
      ['dir-pres', 'Dr. Elena Vance', 'College President', 'Office of the President', 'MAIN', 'x1001', 'president@zthr.edu'],
      ['dir-dean', 'Chair Marcus Sterling', 'Dean of Health Sciences', 'Nursing & Clinics', 'MAIN', 'x2210', 'health@zthr.edu'],
      ['dir-fac', 'Pat Morales', 'Director of Facilities & CMMS', 'Campus Operations', 'MAIN', 'x3100', 'facilities@zthr.edu'],
      ['dir-north', 'Dr. Tariq Al-Mansoor', 'Regional Center Director', 'North Satellite Campus', 'SAT-NORTH', 'x4001', 'north@zthr.edu'],
      ['dir-foia', 'Jordan Hayes, JD', 'General Counsel & FOIA Officer', 'Legal & Compliance', 'MAIN', 'x1050', 'legal@zthr.edu'],
    ];
    for (const row of seedDir) {
      core.gov
        .prepare(`INSERT OR IGNORE INTO campus_directory (entry_id, full_name, title, department, campus_id, phone, email) VALUES (?, ?, ?, ?, ?, ?, ?)`)
        .run(...row);
    }
  }
  return {
    clinics: core.gov.prepare(`SELECT * FROM public_clinic_appt ORDER BY rowid DESC LIMIT 50`).all(),
    academyHours: core.gov.prepare(`SELECT * FROM academy_hour_log ORDER BY rowid DESC LIMIT 50`).all(),
    childcare: core.gov.prepare(`SELECT * FROM childcare_checkin ORDER BY rowid DESC LIMIT 50`).all(),
    abeAssessments: core.gov.prepare(`SELECT * FROM abe_nrs_assessment ORDER BY rowid DESC LIMIT 50`).all(),
    boxOfficeTickets: core.gov.prepare(`SELECT * FROM box_office_ticket ORDER BY rowid DESC LIMIT 50`).all(),
    complianceLogs: core.gov.prepare(`SELECT * FROM foia_clery_log ORDER BY rowid DESC LIMIT 50`).all(),
    directory: core.gov.prepare(`SELECT * FROM campus_directory ORDER BY campus_id, department`).all(),
    resources: listSupportResourcesWithMeta(core),
  };
}

export function upsertOrToggleSupportResource(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    resource_id?: string;
    campus_id?: string;
    name?: string;
    barrier_tags?: readonly string[];
    eligibility_rule?: string;
    contact_channel?: string;
    provider_type?: 'COLLEGE_OPERATED' | 'COMMUNITY_PARTNER';
    college_administered?: boolean;
    toggle_active?: boolean;
  }
) {
  initSpecializedCollegeTables(core);
  const resId = args.resource_id || `sup-${randomUUID().slice(0, 8)}`;
  const existing = core.gov
    .prepare(`SELECT resource_id FROM support_resource WHERE resource_id = ?`)
    .get(resId) as { resource_id: string } | undefined;

  if (!existing && args.name) {
    core.gov
      .prepare(
        `INSERT INTO support_resource (resource_id, campus_id, name, barrier_tags_json, eligibility_rule, contact_channel)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        resId,
        args.campus_id ?? 'ALL',
        args.name,
        JSON.stringify(args.barrier_tags ?? ['support']),
        args.eligibility_rule ?? 'Open to enrolled students',
        args.contact_channel ?? 'Advising & Student Life Desk'
      );
  }

  const meta = core.gov
    .prepare(`SELECT provider_type, college_administered, active FROM support_resource_meta WHERE resource_id = ?`)
    .get(resId) as { provider_type: string; college_administered: number; active: number } | undefined;

  const nextActive = args.toggle_active ? (meta?.active === 0 ? 1 : 0) : (meta?.active ?? 1);
  const nextProvider = args.provider_type ?? meta?.provider_type ?? 'COLLEGE_OPERATED';
  const nextAdmin = args.college_administered !== undefined ? (args.college_administered ? 1 : 0) : (meta?.college_administered ?? 1);
  const now = new Date().toISOString();

  core.gov
    .prepare(
      `INSERT OR REPLACE INTO support_resource_meta (resource_id, provider_type, college_administered, active, updated_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(resId, nextProvider, nextAdmin, nextActive, now);

  core.recordLedger(ctx, 'resources.guide_program_updated', 'OPS', {
    resource_id: resId,
    provider_type: nextProvider,
    college_administered: Boolean(nextAdmin),
    active: Boolean(nextActive),
  });
  return { resource_id: resId, provider_type: nextProvider, college_administered: Boolean(nextAdmin), active: Boolean(nextActive) };
}

export function listSupportResourcesWithMeta(core: ZthrEduCore) {
  initSpecializedCollegeTables(core);
  return core.gov
    .prepare(
      `SELECT r.*, COALESCE(m.provider_type, 'COLLEGE_OPERATED') AS provider_type,
              COALESCE(m.college_administered, 1) AS college_administered,
              COALESCE(m.active, 1) AS active
       FROM support_resource r
       LEFT JOIN support_resource_meta m ON m.resource_id = r.resource_id
       ORDER BY provider_type, r.name`
    )
    .all();
}

export function upsertDirectoryEntry(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { entry_id?: string; full_name: string; title: string; department: string; campus_id: string; phone: string; email: string }
) {
  initSpecializedCollegeTables(core);
  const nameCheck = textSchema({ min: 1, max: 120, trim: true }).check(args.full_name, 'full_name');
  const emailCheck = emailSchema().check(args.email, 'email');
  if (!nameCheck.ok || !emailCheck.ok) {
    throw new Error('Directory validation failed: valid full_name and email are required');
  }
  const id = args.entry_id?.trim() || `dir-${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(
      `INSERT OR REPLACE INTO campus_directory (entry_id, full_name, title, department, campus_id, phone, email)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(id, args.full_name.trim(), args.title.trim(), args.department.trim(), args.campus_id.trim(), args.phone.trim(), args.email.trim());
  core.recordLedger(ctx, 'directory.entry_upserted', 'OPS', { entry_id: id, full_name: args.full_name });
  return { entry_id: id, ...args };
}

export function deleteDirectoryEntry(core: ZthrEduCore, ctx: CallerContext, entryId: string) {
  initSpecializedCollegeTables(core);
  const res = core.gov.prepare(`DELETE FROM campus_directory WHERE entry_id = ?`).run(entryId);
  core.recordLedger(ctx, 'directory.entry_deleted', 'OPS', { entry_id: entryId, deleted: res.changes > 0 });
  return { entry_id: entryId, deleted: res.changes > 0 };
}
