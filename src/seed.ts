import { saveFacultyShell } from './bench.ts';
import { seedNursingCanon } from './canon.ts';
import { initBoardAndAdvisoryTables, submitAdvisoryRecommendation } from './boards_community.ts';
import { ZthrEduCore, type CallerContext } from './core.ts';
import { applyPaymentOrAid, awardCeuCompletion, enrollLearnerAnyModality } from './enrollment_money.ts';
import { recordBlindRaterVerdict, submitLearningArtifact } from './evidence_defense.ts';
import { billEmployerSponsor, logApprenticeshipProgress, registerWorkforceTrack } from './workforce.ts';
import { initGovernanceAndOrgTables } from './governance_purchasing_exec.ts';
import { initLedgerAndInfraTables, postDoubleEntry } from './ledger_infra.ts';
import { createWorkTask } from './work_engine.ts';
import {
  adoptCourseText,
  checkoutLibraryItem,
  createWorkOrder,
  processBookstorePurchaseOrOptOut,
  registerOrAllocateLicenseSeat,
  submitPrintJobAndChargeback,
} from './campus_aux_ops.ts';
import {
  bookAndSettleClinicAppointment,
  checkInChildcareWithRatioGuard,
  issueBoxOfficeTicket,
  logAcademySkillHours,
  logFoiaOrCleryEvent,
  recordAbeNrsAssessment,
  upsertOrToggleSupportResource,
} from './specialized_college_ops.ts';

export const COMMITTEE_CTX: CallerContext = { user_id: 'chair:nursing', role: 'canon_committee', campus_id: 'MAIN' };
export const FACULTY_CTX: CallerContext = { user_id: 'fac:keller', role: 'faculty', campus_id: 'MAIN', section_ids: ['NUR-201-01'] };
export const ADVISOR_CTX: CallerContext = { user_id: 'adv:rivera', role: 'advisor', campus_id: 'MAIN', caseload_ids: ['stu:1001', 'stu:1002'] };

export function createSeededNursingCollege(govPath = ':memory:', workPath = ':memory:'): ZthrEduCore {
  const core = new ZthrEduCore(govPath, workPath);
  seedNursingCanon(core, COMMITTEE_CTX);

  // Seed Main Campus + Regional Satellite Center Facilities
  const facilities = [
    ['rm-main-sim1', 'MAIN', 'Health Sciences', 'HS-210', 'SIM_LAB', ['high-fidelity-mannequin', 'iv-pump', 'sbar-av'], 12],
    ['rm-main-wet1', 'MAIN', 'Science Hall', 'SH-104', 'BSL2_WET_LAB', ['microscopy', 'autoclave', 'biosafety-cabinet'], 24],
    ['rm-sat-sim1', 'SAT-NORTH', 'North Regional Center', 'NR-112', 'SIM_LAB', ['mannequin', 'iv-pump'], 10],
    ['rm-main-lec1', 'MAIN', 'Founders Hall', 'FH-101', 'GENERAL_LECTURE', ['projector'], 40],
  ] as const;
  for (const [id, camp, bld, code, rtype, caps, cap] of facilities) {
    core.gov
      .prepare(`INSERT OR IGNORE INTO facility_room (room_id, campus_id, building, room_code, room_type, capabilities_json, station_capacity) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(id, camp, bld, code, rtype, JSON.stringify(caps), cap);
  }

  // Seed Support Matrix Inventory
  const supports = [
    ['sup-dosage', 'ALL', 'Nursing Dosage & Math Coreq Tutoring Lab', ['math', 'dosage', 'coreq'], 'Enrolled in ADN/Pre-Nursing', 'Walk-in or Mobile Video Drop-in'],
    ['sup-childcare', 'MAIN', 'CCAMPIS Campus Childcare & Shift Grant', ['childcare', 'shift', 'schedule'], 'Pell-eligible or working parent', 'Beacon Navigator Fast-Track'],
    ['sup-microgrant', 'ALL', 'Student Emergency Retention Micro-Grant', ['financial', 'car', 'eviction', 'transport'], 'Active course enrollment', 'Same-day 48h disbursement'],
  ] as const;
  for (const [id, camp, name, tags, elig, chan] of supports) {
    core.gov
      .prepare(`INSERT OR IGNORE INTO support_resource (resource_id, campus_id, name, barrier_tags_json, eligibility_rule, contact_channel) VALUES (?, ?, ?, ?, ?, ?)`)
      .run(id, camp, name, JSON.stringify(tags), elig, chan);
  }

  // Seed Students, Enrollments, Caseloads & HIPAA Clinical Records (6 realistic learner profiles)
  const students = [
    ['stu:1001', 'Maya Lin', 'MAIN', 'ADN-NURSING', 0, 'college_ready', 'college_ready'],
    ['stu:1002', 'Jordan Reyes', 'SAT-NORTH', 'ADN-NURSING', 1, 'college_ready', 'college_ready'],
    ['stu:1003', 'Carlos Vega', 'MAIN', 'ADN-NURSING', 0, 'coreq_needed', 'coreq_needed'],
    ['stu:1004', 'Priya Nair', 'MAIN', 'ADN-NURSING', 0, 'college_ready', 'college_ready'],
    ['stu:1005', 'Elena Rostova', 'SAT-NORTH', 'ADN-NURSING', 0, 'coreq_needed', 'college_ready'],
    ['stu:1006', 'Marcus Cole', 'MAIN', 'ADN-NURSING', 0, 'college_ready', 'college_ready'],
  ] as const;
  for (const [id, name, camp, prog, opt, m, e] of students) {
    core.gov
      .prepare(`INSERT OR IGNORE INTO student (student_id, full_name, campus_id, program_id, directory_opt_out, placement_math_level, placement_eng_level) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(id, name, camp, prog, opt, m, e);
    core.gov.prepare(`INSERT OR IGNORE INTO advisor_caseload (advisor_id, student_id) VALUES (?, ?)`).run('adv:rivera', id);
  }

  core.gov.prepare(`INSERT OR IGNORE INTO enrollment (student_id, section_id, course_id) VALUES (?, ?, ?)`).run('stu:1001', 'NUR-201-01', 'NUR-201');
  core.gov.prepare(`INSERT OR IGNORE INTO enrollment (student_id, section_id, course_id) VALUES (?, ?, ?)`).run('stu:1002', 'NUR-101-02', 'NUR-101');
  core.gov.prepare(`INSERT OR IGNORE INTO enrollment (student_id, section_id, course_id) VALUES (?, ?, ?)`).run('stu:1003', 'BIO-151-01', 'BIO-151');

  core.gov
    .prepare(`INSERT OR IGNORE INTO hipaa_clinical_record (student_id, immunization_verified, background_check_passed, cpr_valid_until, raw_medical_notes) VALUES (?, ?, ?, ?, ?)`)
    .run('stu:1001', 1, 1, '2027-08-01', 'CONFIDENTIAL: HepB titer positive, TB negative 2026-09');
  core.gov
    .prepare(`INSERT OR IGNORE INTO hipaa_clinical_record (student_id, immunization_verified, background_check_passed, cpr_valid_until, raw_medical_notes) VALUES (?, ?, ?, ?, ?)`)
    .run('stu:1002', 0, 1, '2027-05-01', 'CONFIDENTIAL: Tdap booster pending clinic upload');
  core.gov
    .prepare(`INSERT OR IGNORE INTO hipaa_clinical_record (student_id, immunization_verified, background_check_passed, cpr_valid_until, raw_medical_notes) VALUES (?, ?, ?, ?, ?)`)
    .run('stu:1004', 1, 1, '2028-01-15', 'CONFIDENTIAL: Military medic immunization transfer verified');

  saveFacultyShell(core, FACULTY_CTX, {
    section_id: 'NUR-201-01',
    course_id: 'NUR-201',
    variant: 'structured',
    syllabus_late_policy: 'Dr. Keller allows Assignment 7 late up to 48 hours with a 10% deduction if you send a note before 5:00 PM today.',
    pedagogy_notes: ['Includes mobile audio summaries and dosage worked examples'],
  });

  initLedgerAndInfraTables(core);
  core.gov
    .prepare(`INSERT OR IGNORE INTO software_license (license_id, software_name, campus_id, room_type, total_seats, assigned_seats) VALUES (?, ?, ?, ?, ?, ?)`)
    .run('lic-ehr-sim', 'Nursing EHR Clinical Simulator', 'MAIN', 'SIM_LAB', 12, 2);
  postDoubleEntry(core, ADVISOR_CTX, 'Initial ADN Tuition & Chargeback Seed', [
    { account: 'AR:STUDENT:TUITION', debit_cents: 185000, credit_cents: 0, fund: 'GENERAL', campus_id: 'MAIN' },
    { account: 'REV:TUITION:ADN', debit_cents: 0, credit_cents: 185000, fund: 'GENERAL', campus_id: 'MAIN' },
  ]);

  initGovernanceAndOrgTables(core);
  core.gov
    .prepare(`INSERT OR IGNORE INTO org_unit (unit_id, parent_unit_id, unit_type, name, campus_id) VALUES (?, ?, ?, ?, ?)`)
    .run('DIV-HEALTH', 'COLLEGE', 'division', 'Health Sciences Division', 'MAIN');
  core.gov
    .prepare(`INSERT OR IGNORE INTO org_unit (unit_id, parent_unit_id, unit_type, name, campus_id) VALUES (?, ?, ?, ?, ?)`)
    .run('DEPT-NURSING', 'DIV-HEALTH', 'department', 'Department of Nursing', 'MAIN');
  core.gov
    .prepare(`INSERT OR IGNORE INTO org_unit (unit_id, parent_unit_id, unit_type, name, campus_id) VALUES (?, ?, ?, ?, ?)`)
    .run('SENATE-FACULTY', 'COLLEGE', 'senate', 'Faculty Senate & Curriculum Committee', 'MAIN');
  core.gov
    .prepare(`INSERT OR IGNORE INTO org_position (position_id, unit_id, title, rank, holder_id, holder_name, fte) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run('POS-NUR-CHAIR', 'DEPT-NURSING', 'Nursing Chair', 'professor', 'chair:nursing', 'Dr. Elena Vance', 1.0);
  core.gov
    .prepare(`INSERT OR IGNORE INTO dept_budget (budget_id, unit_id, fiscal_year, allocated_cents, encumbered_cents, spent_cents) VALUES (?, ?, ?, ?, ?, ?)`)
    .run('BUD-NUR-FY27', 'DEPT-NURSING', 'FY27', 2500000, 0, 0);

  // Seed tiered ADN Nursing Launch Portfolio with real upstream dependencies
  const t1 = createWorkTask(core, COMMITTEE_CTX, {
    portfolio: 'ADN-NURSING-FALL',
    ring_area: 'Canon',
    title: 'Lock NUR-201 Dosage Safety Outcomes & VALUE Rubric',
    owner_id: 'chair:nursing',
    status: 'verified',
    priority: 'critical',
    due_iso: '2026-08-01',
    est_hours: 4,
    blocked_by: [],
    linked_record_ref: 'canon:course:NUR-201',
  });
  const t2 = createWorkTask(core, FACULTY_CTX, {
    portfolio: 'ADN-NURSING-FALL',
    ring_area: 'Bench',
    title: 'Publish 3 Mobile Variants & IRR Gauge for NUR-201',
    owner_id: 'fac:keller',
    status: 'in_progress',
    priority: 'high',
    due_iso: '2026-08-10',
    est_hours: 6,
    blocked_by: [t1.task_id],
    linked_record_ref: 'shell:NUR-201-01',
  });
  const t3 = createWorkTask(core, ADVISOR_CTX, {
    portfolio: 'ADN-NURSING-FALL',
    ring_area: 'Ops',
    title: 'Verify Hospital MOU & 1:8 Sim-Lab Ratio Clearance',
    owner_id: 'adv:rivera',
    status: 'review',
    priority: 'critical',
    due_iso: '2026-08-12',
    est_hours: 3,
    blocked_by: [t1.task_id],
    linked_record_ref: 'hipaa:stu:1001',
  });
  createWorkTask(core, COMMITTEE_CTX, {
    portfolio: 'ADN-NURSING-FALL',
    ring_area: 'Pulse',
    title: 'Emit State Board / ACEN Pre-Term Compliance Packet',
    owner_id: 'chair:nursing',
    status: 'planned',
    priority: 'high',
    due_iso: '2026-08-15',
    est_hours: 2,
    blocked_by: [t2.task_id, t3.task_id],
    linked_record_ref: 'pulse:ADN-NURSING',
  });

  initBoardAndAdvisoryTables(core);
  core.gov
    .prepare(`INSERT OR IGNORE INTO public_board_agenda (agenda_id, meeting_date, title, fiscal_impact_cents, vote_result, public_summary) VALUES (?, ?, ?, ?, ?, ?)`)
    .run('ag-2026-12', '2026-12-10', 'Approve Evening Nursing Sim-Lab Expansion & Apache-2.0 Open Stack', 4500000, 'Approved 7-0', 'Expands ADN clinical capacity by +24 seats with $0 commercial SaaS licensing fees.');
  submitAdvisoryRecommendation(core, COMMITTEE_CTX, {
    program_id: 'ADN-NURSING',
    employer_partner: 'Kettering Health & Miami Valley Hospital',
    skill_gap: 'Add bedside smart-pump IV barcode titration simulation in NUR-201 Week 2',
  });

  registerWorkforceTrack(core, COMMITTEE_CTX, {
    track_id: 'WF-MED-TECH-1',
    sector_mode: 'apprenticeship_consortium',
    title: 'Hospital Clinical Medication Tech Apprenticeship',
    industry_credential: 'State Certified Medication Aide + NUR-201 Bridge',
    required_ojt_hours: 120,
    stackable_canon_course_id: 'NUR-201',
    employer_sponsor: 'Premier-Health',
  });
  logApprenticeshipProgress(core, ADVISOR_CTX, {
    track_id: 'WF-MED-TECH-1',
    learner_id: 'stu:1001',
    hours_added: 120,
    preceptor_id: 'prec:jones',
    competency_verified: true,
    placed_wage_cents: 5200000,
  });
  billEmployerSponsor(core, ADVISOR_CTX, {
    employer_sponsor: 'Premier-Health',
    track_id: 'WF-MED-TECH-1',
    learner_count: 5,
    fee_per_learner_cents: 120000,
  });

  // Seed verified NUR-201 Clinical Artifact + 3 Blind Rater Verdicts for Maya Lin (stu:1001)
  const art = submitLearningArtifact(core, FACULTY_CTX, {
    student_id: 'stu:1001',
    course_id: 'NUR-201',
    outcome_id: 'OUT-NUR201-1',
    artifact_title: 'Weight-Based IV Heparin Titration & Contraindication Audit',
    artifact_text: 'Patient 72kg: 80 units/kg bolus = 5,760 units; 18 units/kg/hr = 1,296 units/hr. Checked aPTT baseline, platelets, and renal function before infusion.',
    authorship_provenance: 'sim_lab_observed',
  });
  recordBlindRaterVerdict(core, FACULTY_CTX, {
    artifact_id: art.artifact_id,
    rater_id: 'peer:nurse_faculty_2',
    rater_family: 'human_faculty',
    criterion_scores: [4, 4],
    rationale: 'Exact weight-based math and complete lab contraindication check.',
  });
  recordBlindRaterVerdict(core, COMMITTEE_CTX, {
    artifact_id: art.artifact_id,
    rater_id: 'blind:deepseek',
    rater_family: 'ai_deepseek',
    criterion_scores: [4, 3],
    rationale: 'Dosage calculation 100% accurate; monitoring intervals clearly stated.',
  });
  recordBlindRaterVerdict(core, COMMITTEE_CTX, {
    artifact_id: art.artifact_id,
    rater_id: 'blind:gemini',
    rater_family: 'ai_gemini',
    criterion_scores: [4, 4],
    rationale: 'Verified bolus/infusion rates and lab safety gates.',
  });

  // Seed Unified Credit + Continuing Ed CEU + Pell/Sponsor Bursar Ledger for Maya Lin (stu:1001)
  enrollLearnerAnyModality(core, ADVISOR_CTX, {
    student_id: 'stu:1001',
    offering_code: 'NUR-201',
    offering_title: 'Clinical Pharmacology & Dosage Safety',
    modality: 'credit',
    campus_id: 'MAIN',
    credits: 4,
    tuition_cents: 74000,
  });
  const ceuSeed = enrollLearnerAnyModality(core, ADVISOR_CTX, {
    student_id: 'stu:1001',
    offering_code: 'CE-IV-20',
    offering_title: 'IV Therapy & Smart-Pump CEU',
    modality: 'ceu_clock_hour',
    campus_id: 'SAT-NORTH',
    contact_hours: 20,
    tuition_cents: 25000,
  });
  awardCeuCompletion(core, ADVISOR_CTX, ceuSeed.enrollment_id);
  applyPaymentOrAid(core, ADVISOR_CTX, { student_id: 'stu:1001', source: 'pell_title_iv', amount_cents: 50000 });
  applyPaymentOrAid(core, ADVISOR_CTX, { student_id: 'stu:1001', source: 'workforce_sponsor', amount_cents: 25000 });

  // Seed Campus Auxiliary Ops (CMMS, Bookstore HEOA, Print Shop, Library, Software Licenses)
  createWorkOrder(core, FACULTY_CTX, {
    campus_id: 'MAIN',
    room_id: 'rm-main-sim1',
    asset_tag: 'SIM-MAN-04',
    priority: 'HIGH',
    summary: 'IV smart-pump calibration drift flagged before NUR-201 clinical block',
  });
  const adp1 = adoptCourseText(core, COMMITTEE_CTX, {
    course_id: 'NUR-201',
    isbn: '978-0-323-81234-5',
    title: 'Clinical Pharmacology & Safe Dosage (Inclusive Access)',
    author: 'Kee, Hayes & McCuistion',
    unit_price_cents: 8400,
    inclusive_access: true,
  });
  adoptCourseText(core, COMMITTEE_CTX, {
    course_id: 'ENG-101',
    isbn: 'OER-OPENSTAX-WRIT',
    title: 'Writing Guide with Handbook (Zero-Cost OER)',
    author: 'OpenStax / Rice University',
    unit_price_cents: 0,
    oer_free: true,
  });
  processBookstorePurchaseOrOptOut(core, ADVISOR_CTX, { student_id: 'stu:1001', adoption_id: adp1.adoption_id, action: 'VOUCHER' });
  submitPrintJobAndChargeback(core, FACULTY_CTX, {
    dept_code: 'NURSING',
    requester_id: 'fac:keller',
    job_title: 'NUR-201 Clinical Competency Checklists (Bound)',
    pages: 24,
    copies: 30,
    color: false,
    binding: true,
  });
  checkoutLibraryItem(core, ADVISOR_CTX, {
    barcode: 'LIB-LAP-104',
    title: 'Nursing Simulation Laptop + LTE Hotspot Kit',
    borrower_id: 'stu:1002',
    item_type: 'LAPTOP_HOTSPOT',
    due_days: 30,
  });
  registerOrAllocateLicenseSeat(core, COMMITTEE_CTX, {
    software_name: 'ATI Dosage & NCLEX Sim Suite',
    campus_id: 'MAIN',
    room_type: 'SIM_LAB',
    total_seats: 120,
    allocate_delta: 86,
  });
  registerOrAllocateLicenseSeat(core, COMMITTEE_CTX, {
    software_name: 'AutoCAD & SolidWorks Edu',
    campus_id: 'SAT-NORTH',
    room_type: 'CAD_LAB',
    total_seats: 60,
    allocate_delta: 42,
  });

  // Seed Specialized College Operations (Clinics, CDL/Aviation, CCAMPIS, ABE/NRS, Box Office, FOIA/Clery)
  bookAndSettleClinicAppointment(core, FACULTY_CTX, {
    clinic_type: 'DENTAL_HYGIENE',
    patient_alias: 'Public Patient #P-408',
    student_id: 'stu:1004',
    procedure_code: 'D1110-PROPHY',
    fee_cents: 2500,
    consent_signed: true,
    faculty_signoff: 'fac:keller',
  });
  logAcademySkillHours(core, FACULTY_CTX, {
    academy_type: 'CDL_ELDT',
    cadet_id: 'stu:1006',
    hour_category: 'Behind-the-Wheel Public Road',
    hours: 6.5,
    medical_clearance_valid: true,
  });
  checkInChildcareWithRatioGuard(core, ADVISOR_CTX, {
    room_name: 'CCAMPIS-Toddler-A',
    child_alias: 'Child #C-19',
    parent_student_id: 'stu:1003',
    ccampis_eligible: true,
    staff_on_duty: 2,
    max_ratio_per_staff: 4,
  });
  recordAbeNrsAssessment(core, ADVISOR_CTX, {
    learner_id: 'abe:901',
    instrument: 'TABE_11_12',
    domain: 'MATH',
    test_stage: 'PRE_TEST',
    scale_score: 495,
    instructional_hours: 0,
  });
  recordAbeNrsAssessment(core, ADVISOR_CTX, {
    learner_id: 'abe:901',
    instrument: 'TABE_11_12',
    domain: 'MATH',
    test_stage: 'POST_TEST',
    scale_score: 542,
    instructional_hours: 48,
  });
  issueBoxOfficeTicket(core, ADVISOR_CTX, {
    event_name: 'Fall Nursing Pinning & Civic Symphony',
    venue: 'Founders Auditorium',
    seat_code: 'ORCH-C14',
    patron_name: 'Community Patron #882',
    price_cents: 1500,
  });
  logFoiaOrCleryEvent(core, COMMITTEE_CTX, {
    category: 'FOIA_REQUEST',
    title: 'FOIA #2026-14: Campus Solar RFP Contract & Redacted Vendor Rates',
    redaction_reason: 'ORC 149.43 Trade Secret Pricing',
  });

  // Seed College-Operated & Community-Partner Programs in the Guide to Resources
  upsertOrToggleSupportResource(core, COMMITTEE_CTX, {
    resource_id: 'sup-pantry',
    campus_id: 'ALL',
    name: 'Campus Food Pantry & Career-Clothing Closet',
    barrier_tags: ['food', 'clothing', 'basic_needs'],
    eligibility_rule: 'Any enrolled credit, CEU, or ABE student',
    contact_channel: 'Student Life Basic-Needs Hub (Bldg C-102)',
    provider_type: 'COLLEGE_OPERATED',
    college_administered: true,
  });
  upsertOrToggleSupportResource(core, COMMITTEE_CTX, {
    resource_id: 'sup-dental-clinic',
    campus_id: 'MAIN',
    name: 'College Dental Hygiene Teaching Clinic (Sliding-Scale)',
    barrier_tags: ['dental', 'health', 'clinic'],
    eligibility_rule: 'Students & Community Residents',
    contact_channel: 'Health Sciences Clinic Desk',
    provider_type: 'COLLEGE_OPERATED',
    college_administered: true,
  });
  upsertOrToggleSupportResource(core, COMMITTEE_CTX, {
    resource_id: 'sup-transit-211',
    campus_id: 'ALL',
    name: 'Regional Transit Authority Bus Pass & County 211 / SNAP Hub',
    barrier_tags: ['transport', 'bus', 'snap', 'utilities'],
    eligibility_rule: 'County resident / Pell or low-income attestation',
    contact_channel: 'Community Partner Portal + Advising Warm Handoff',
    provider_type: 'COMMUNITY_PARTNER',
    college_administered: false,
  });

  return core;
}
