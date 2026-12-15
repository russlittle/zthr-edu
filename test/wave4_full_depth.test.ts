import assert from 'node:assert/strict';
import test from 'node:test';
import { ADVISOR_CTX, COMMITTEE_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';
import { dispatchCampusPoliceCadAndClery } from '../src/specialized_wave3_ext.ts';
import {
  awardFoundationScholarshipToStudent,
  bookFacilityRoomSlot,
  exportIpedsCsvBundle,
  getWave4OperationsSnapshot,
  resolvePoliceCadIncident,
  restockOrDispensePantryItem,
} from '../src/wave4_full_depth.ts';

test('WAVE4-DEPTH: IPEDS RFC4180 CSV, Bookings 15-min Buffer Guard, Foundation Stewardship, Pantry Stock & CAD Resolution', () => {
  const core = createSeededNursingCollege();

  // 1. Factory tabular RFC 4180 IPEDS CSV export
  const csv = exportIpedsCsvBundle(core);
  assert.ok(csv.includes('IPEDS_EF,Total Headcount'));
  assert.ok(csv.includes('IPEDS_F1B,GASB GL Volume USD'));

  // 2. Factory Bookings block prevents double-booking & enforces 15-min turnover buffer
  const b1 = bookFacilityRoomSlot(core, FACULTY_CTX, {
    room_id: 'rm-main-sim1',
    title: 'NUR-201 Dosage Sim Lab',
    start_iso: '2026-10-15T09:00:00Z',
    end_iso: '2026-10-15T11:00:00Z',
  });
  assert.ok(b1.booking_id.startsWith('rmb:'));
  assert.throws(
    () =>
      bookFacilityRoomSlot(core, FACULTY_CTX, {
        room_id: 'rm-main-sim1',
        title: 'Conflicting Lab',
        start_iso: '2026-10-15T11:05:00Z', // Within 15-min turnover buffer!
        end_iso: '2026-10-15T12:00:00Z',
      }),
    /that time has just been taken/
  );

  // 3. 501(c)(3) Foundation stewardship gate blocks award without thank-you note, succeeds with thank-you
  assert.throws(
    () =>
      awardFoundationScholarshipToStudent(core, COMMITTEE_CTX, {
        student_id: 'stu:1001',
        fund_name: 'Nursing Opportunity Fund',
        amount_cents: 50000,
        thank_you_submitted: false,
      }),
    /STEWARDSHIP_GATE_BLOCKED/
  );
  const sch = awardFoundationScholarshipToStudent(core, COMMITTEE_CTX, {
    student_id: 'stu:1001',
    fund_name: 'Nursing Opportunity Fund',
    amount_cents: 50000,
    thank_you_submitted: true,
  });
  assert.equal(sch.amount_cents, 50000);

  // 4. Pantry inventory CRUD blocks negative stock
  const restock = restockOrDispensePantryItem(core, ADVISOR_CTX, {
    item_name: 'Shelf-Stable Family Meal Box',
    category: 'FOOD_PANTRY',
    delta_qty: 5,
  });
  assert.ok(restock.qty_on_hand >= 5);
  assert.throws(
    () =>
      restockOrDispensePantryItem(core, ADVISOR_CTX, {
        item_name: 'Shelf-Stable Family Meal Box',
        category: 'FOOD_PANTRY',
        delta_qty: -999,
      }),
    /PANTRY_OUT_OF_STOCK/
  );

  // 5. Police CAD incident resolution persists disposition
  const cad = dispatchCampusPoliceCadAndClery(core, COMMITTEE_CTX, {
    unit_id: 'UNIT-02',
    parcel_type: 'ON_CAMPUS',
    offense: 'Safety Escort',
    victim_pii_redacted: true,
  });
  const res = resolvePoliceCadIncident(core, COMMITTEE_CTX, {
    cad_id: cad.cad_id,
    disposition: 'CLOSED_CLEARED',
  });
  assert.equal(res.disposition, 'CLOSED_CLEARED');

  const snap = getWave4OperationsSnapshot(core);
  assert.ok(snap.roomBookings.length >= 1);
  assert.ok(snap.pantryInventory.length >= 2);
  assert.ok(snap.foundationLedger.length >= 1);
});
