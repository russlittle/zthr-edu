import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  adoptCourseText,
  assignAndCloseWorkOrder,
  checkoutLibraryItem,
  createCampusRoom,
  createWorkOrder,
  processBookstorePurchaseOrOptOut,
  registerOrAllocateLicenseSeat,
  returnOrFineToBursar,
  submitPrintJobAndChargeback,
} from '../src/campus_aux_ops.ts';
import { ADVISOR_CTX, COMMITTEE_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';
import {
  bookAndSettleClinicAppointment,
  checkInChildcareWithRatioGuard,
  issueBoxOfficeTicket,
  logAcademySkillHours,
  logFoiaOrCleryEvent,
  recordAbeNrsAssessment,
} from '../src/specialized_college_ops.ts';

test('AUX-01: Uncovered 10-area manifest has exactly 500 features (#1501-#2000, 50 per area)', () => {
  const raw = readFileSync(new URL('../intent/UNCOVERED_500_MANIFEST.json', import.meta.url), 'utf8');
  const parsed = JSON.parse(raw) as { total: number; areas: number; features: Array<{ id: number; area: string }> };
  assert.equal(parsed.total, 500);
  assert.equal(parsed.areas, 10);
  assert.equal(parsed.features.length, 500);
  assert.equal(parsed.features[0]?.id, 1501);
  assert.equal(parsed.features[499]?.id, 2000);
});

test('AUX-02: Facilities CMMS room registration, work order close, and GL posting', () => {
  const core = createSeededNursingCollege();
  const room = createCampusRoom(core, COMMITTEE_CTX, {
    campus_id: 'SAT-SOUTH',
    building: 'South Tech',
    room_code: 'ST-102',
    room_type: 'WELDING_BAY',
    capabilities: ['mig-welder', 'fume-extraction'],
    station_capacity: 16,
  });
  assert.equal(room.room_id, 'rm-sat-south-st-102');

  const wo = createWorkOrder(core, FACULTY_CTX, {
    campus_id: 'SAT-SOUTH',
    room_id: room.room_id,
    asset_tag: 'FUME-02',
    priority: 'SAFETY_CRITICAL',
    summary: 'Replace HEPA cartridge',
  });
  const closed = assignAndCloseWorkOrder(core, COMMITTEE_CTX, {
    wo_id: wo.wo_id,
    assigned_to: 'tech:morales',
    resolution_notes: 'Filter replaced & airflow verified',
    cost_cents: 12500,
  });
  assert.equal(closed.status, 'CLOSED');
  assert.ok(closed.journal_id?.startsWith('gl:'));
});

test('AUX-03: Bookstore HEOA Opt-Out GL, Print Shop Chargeback GL, Library Bursar Hold & License Cap', () => {
  const core = createSeededNursingCollege();
  const adp = adoptCourseText(core, COMMITTEE_CTX, {
    course_id: 'BIO-210',
    isbn: '978-1-234-56789-0',
    title: 'Anatomy & Physiology Lab Manual',
    author: 'Marieb',
    unit_price_cents: 9500,
    inclusive_access: true,
  });
  const optOut = processBookstorePurchaseOrOptOut(core, ADVISOR_CTX, {
    student_id: 'stu:1002',
    adoption_id: adp.adoption_id,
    action: 'OPT_OUT',
  });
  assert.equal(optOut.amount_cents, 9500);
  assert.ok(optOut.journal_id?.startsWith('gl:'));

  const printJob = submitPrintJobAndChargeback(core, FACULTY_CTX, {
    dept_code: 'BIOLOGY',
    requester_id: 'fac:keller',
    job_title: 'Lab Safety Manuals',
    pages: 10,
    copies: 10,
    color: true,
    binding: true,
  });
  // 10*10*18c = 1800 + 10*250c = 2500 -> 4300 cents
  assert.equal(printJob.total_cents, 4300);

  const loan = checkoutLibraryItem(core, ADVISOR_CTX, {
    barcode: 'LIB-TEST-99',
    title: 'Surgical Instruments Atlas',
    borrower_id: 'stu:1003',
    item_type: 'RESERVE',
  });
  const fined = returnOrFineToBursar(core, ADVISOR_CTX, { loan_id: loan.loan_id, damaged_or_lost: true, fine_cents: 4500 });
  assert.equal(fined.hold_placed, true);

  assert.throws(
    () =>
      registerOrAllocateLicenseSeat(core, COMMITTEE_CTX, {
        license_id: 'lic-ati-dosage-nclex-sim-suite',
        software_name: 'ATI Dosage & NCLEX Sim Suite',
        campus_id: 'MAIN',
        room_type: 'SIM_LAB',
        allocate_delta: 500,
      }),
    /License seat cap violation/
  );
});

test('SPEC-01: Clinics POS, Academy Medical Gate, Childcare Ratio Guard, ABE NRS MSG & Box Office', () => {
  const core = createSeededNursingCollege();

  assert.throws(
    () =>
      bookAndSettleClinicAppointment(core, FACULTY_CTX, {
        clinic_type: 'COSMETOLOGY',
        patient_alias: 'Public Guest',
        student_id: 'stu:1004',
        procedure_code: 'COS-COLOR',
        fee_cents: 3500,
        consent_signed: false,
        faculty_signoff: 'fac:keller',
      }),
    /consent is required/
  );

  assert.throws(
    () =>
      logAcademySkillHours(core, FACULTY_CTX, {
        academy_type: 'CDL_ELDT',
        cadet_id: 'stu:1006',
        hour_category: 'Road',
        hours: 3,
        medical_clearance_valid: false,
      }),
    /medical clearance required/
  );

  // Toddler-A already has 1 child checked in from seed, staff=1 max=1 -> capacity=1, so 2nd check-in must block
  assert.throws(
    () =>
      checkInChildcareWithRatioGuard(core, ADVISOR_CTX, {
        room_name: 'CCAMPIS-Infant-B',
        child_alias: 'Baby 1',
        parent_student_id: 'stu:1003',
        ccampis_eligible: true,
        staff_on_duty: 1,
        max_ratio_per_staff: 1,
      }) &&
      checkInChildcareWithRatioGuard(core, ADVISOR_CTX, {
        room_name: 'CCAMPIS-Infant-B',
        child_alias: 'Baby 2',
        parent_student_id: 'stu:1005',
        ccampis_eligible: true,
        staff_on_duty: 1,
        max_ratio_per_staff: 1,
      }),
    /State ratio gate blocked/
  );

  recordAbeNrsAssessment(core, ADVISOR_CTX, {
    learner_id: 'abe:test-1',
    instrument: 'TABE_11_12',
    domain: 'READING',
    test_stage: 'PRE_TEST',
    scale_score: 480,
    instructional_hours: 0,
  });
  const post = recordAbeNrsAssessment(core, ADVISOR_CTX, {
    learner_id: 'abe:test-1',
    instrument: 'TABE_11_12',
    domain: 'READING',
    test_stage: 'POST_TEST',
    scale_score: 590,
    instructional_hours: 45,
  });
  assert.equal(post.efl_level, 5);
  assert.equal(post.msg_earned, 1);

  const tkt = issueBoxOfficeTicket(core, ADVISOR_CTX, {
    event_name: 'Spring Jazz Gala',
    venue: 'Founders Auditorium',
    seat_code: 'BALC-B1',
    patron_name: 'Patron A',
    price_cents: 2000,
  });
  assert.ok(tkt.qr_token.startsWith('QR-'));
  assert.throws(
    () =>
      issueBoxOfficeTicket(core, ADVISOR_CTX, {
        event_name: 'Spring Jazz Gala',
        venue: 'Founders Auditorium',
        seat_code: 'BALC-B1',
        patron_name: 'Patron B',
        price_cents: 2000,
      }),
    /already sold/
  );

  const foia = logFoiaOrCleryEvent(core, COMMITTEE_CTX, {
    category: 'CLERY_CRIME_LOG',
    title: 'Daily Crime Log Entry #2026-88',
  });
  assert.equal(foia.compartment, 'CLERY_PUBLIC_LOG');
});
