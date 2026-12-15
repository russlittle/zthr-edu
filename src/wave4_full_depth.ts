import { randomUUID } from 'node:crypto';
import { Bookings } from '../blocks/booking/index.ts';
import { money } from '../blocks/money/index.ts';
import { toCsv } from '../blocks/tabular/index.ts';
import { integer, text } from '../blocks/validate/index.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { applyPaymentOrAid } from './enrollment_money.ts';
import { getComplianceHookStatus } from './ipeds_compliance_hooks.ts';
import { initCcMissingAreasTables } from './cc_missing_areas_ext.ts';
import { initSpecializedWave3Tables } from './specialized_wave3_ext.ts';

export function initWave4Tables(core: ZthrEduCore): void {
  initCcMissingAreasTables(core);
  initSpecializedWave3Tables(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS facility_room_booking (
      booking_id TEXT PRIMARY KEY,
      room_id TEXT NOT NULL,
      title TEXT NOT NULL,
      start_iso TEXT NOT NULL,
      end_iso TEXT NOT NULL,
      booked_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS basic_needs_inventory (
      item_id TEXT PRIMARY KEY,
      item_name TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      qty_on_hand INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS police_cad_disposition (
      cad_id TEXT PRIMARY KEY,
      disposition TEXT NOT NULL,
      resolved_by TEXT NOT NULL,
      resolved_at TEXT NOT NULL
    );
  `);
  const now = new Date().toISOString();
  core.gov
    .prepare(`INSERT OR IGNORE INTO basic_needs_inventory (item_id, item_name, category, qty_on_hand, updated_at) VALUES (?, ?, ?, ?, ?)`)
    .run('bni:meal-kit', 'Shelf-Stable Family Meal Box', 'FOOD_PANTRY', 24, now);
  core.gov
    .prepare(`INSERT OR IGNORE INTO basic_needs_inventory (item_id, item_name, category, qty_on_hand, updated_at) VALUES (?, ?, ?, ?, ?)`)
    .run('bni:bus-pass', 'Regional Transit 30-Day Bus Pass', 'TRANSIT_PASS', 15, now);
}

/**
 * Generates an RFC 4180 CSV (with spreadsheet formula-injection defusal)
 * using the certified zthr-factory `tabular` block.
 */
export function exportIpedsCsvBundle(core: ZthrEduCore): string {
  const status = getComplianceHookStatus(core);
  const ip = status.latest_snapshot.ipeds;
  const rows: unknown[][] = [
    ['Survey', 'Metric', 'Value', 'Snapshot_ID', 'Source_Digest'],
    ['IPEDS_EF', 'Total Headcount', ip.ipeds_ef_headcount, status.latest_snapshot.snapshot_id, status.latest_snapshot.source_digest],
    ['IPEDS_EF', 'Full-Time Count', ip.ipeds_ef_ft_count, status.latest_snapshot.snapshot_id, status.latest_snapshot.source_digest],
    ['IPEDS_EF', 'Part-Time Count', ip.ipeds_ef_pt_count, status.latest_snapshot.snapshot_id, status.latest_snapshot.source_digest],
    ['IPEDS_EF_PUBLIC', 'FERPA Small-Cell Guarded', ip.ipeds_ef_public_cell, status.latest_snapshot.snapshot_id, status.latest_snapshot.source_digest],
    ['IPEDS_C', 'Completions CIP 51.3801', ip.ipeds_c_completions_cip_51_3801, status.latest_snapshot.snapshot_id, status.latest_snapshot.source_digest],
    ['IPEDS_SFA', 'Aid Awarded USD', (ip.ipeds_sfa_aid_awarded_cents / 100).toFixed(2), status.latest_snapshot.snapshot_id, status.latest_snapshot.source_digest],
    ['IPEDS_F1B', 'GASB GL Volume USD', (ip.ipeds_f1b_total_gl_volume_cents / 100).toFixed(2), status.latest_snapshot.snapshot_id, status.latest_snapshot.source_digest],
    ['IPEDS_HR', 'Active Instructional Staff', ip.ipeds_hr_active_instructors, status.latest_snapshot.snapshot_id, status.latest_snapshot.source_digest],
  ];
  return toCsv(rows);
}

/**
 * Books a campus facility room using zthr-factory's `Bookings` block
 * with a 15-minute turnover buffer so double-booking is structurally impossible.
 */
export function bookFacilityRoomSlot(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { room_id: string; title: string; start_iso: string; end_iso: string }
) {
  initWave4Tables(core);
  const titleCheck = text({ min: 1, max: 120, trim: true }).check(args.title, 'title');
  if (!titleCheck.ok) throw new Error('Room booking requires a non-empty title');

  const startMs = Date.parse(args.start_iso);
  const endMs = Date.parse(args.end_iso);
  const bookings = new Bookings({ bufferMinutes: 15 });

  const existing = core.gov
    .prepare(`SELECT room_id, start_iso, end_iso, booked_by FROM facility_room_booking WHERE room_id = ?`)
    .all(args.room_id) as Array<{ room_id: string; start_iso: string; end_iso: string; booked_by: string }>;

  for (const b of existing) {
    const h = bookings.hold(b.room_id, { start: Date.parse(b.start_iso), end: Date.parse(b.end_iso) }, b.booked_by);
    bookings.confirm(h.id, b.booked_by);
  }

  const held = bookings.hold(args.room_id, { start: startMs, end: endMs }, ctx.user_id);
  bookings.confirm(held.id, ctx.user_id);

  const bookingId = `rmb:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO facility_room_booking (booking_id, room_id, title, start_iso, end_iso, booked_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(bookingId, args.room_id, titleCheck.value, args.start_iso, args.end_iso, ctx.user_id, new Date().toISOString());
  core.recordLedger(ctx, 'facilities.room_booked', 'OPS', { booking_id: bookingId, room_id: args.room_id, start_iso: args.start_iso });
  return { booking_id: bookingId, room_id: args.room_id, title: titleCheck.value, start_iso: args.start_iso, end_iso: args.end_iso };
}

export function awardFoundationScholarshipToStudent(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { student_id: string; fund_name: string; amount_cents: number; thank_you_submitted: boolean }
) {
  initWave4Tables(core);
  if (!args.thank_you_submitted) {
    throw new Error('STEWARDSHIP_GATE_BLOCKED: Donor thank-you note required before scholarship disbursement');
  }
  const amtCheck = integer({ min: 100, max: 5000000 }).check(args.amount_cents, 'amount_cents');
  if (!amtCheck.ok) throw new Error('Scholarship amount_cents must be >= 100');

  const m = money(amtCheck.value, 'USD');
  const fgId = `sch:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT INTO foundation_501c3_ledger (fg_id, donor_name, fund_name, gift_cents, endowment_spendable_cents, recorded_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(fgId, `Scholarship Award -> ${args.student_id}`, args.fund_name, -Number(m.minor), Number(m.minor), new Date().toISOString());

  const aid = applyPaymentOrAid(core, ctx, {
    student_id: args.student_id,
    source: 'institutional_scholarship',
    amount_cents: Number(m.minor),
  });
  core.recordLedger(ctx, 'foundation.scholarship_disbursed', 'LEDGER', { fg_id: fgId, student_id: args.student_id, amount_cents: Number(m.minor) });
  return { fg_id: fgId, student_id: args.student_id, amount_cents: Number(m.minor), bursar_balance_after_cents: aid.balance_after_cents };
}

export function restockOrDispensePantryItem(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { item_name: string; category: string; delta_qty: number }
) {
  initWave4Tables(core);
  const existing = core.gov
    .prepare(`SELECT item_id, qty_on_hand FROM basic_needs_inventory WHERE item_name = ?`)
    .get(args.item_name) as { item_id: string; qty_on_hand: number } | undefined;

  const nextQty = (existing?.qty_on_hand ?? 0) + args.delta_qty;
  if (nextQty < 0) {
    throw new Error(`PANTRY_OUT_OF_STOCK: Cannot dispense ${Math.abs(args.delta_qty)} of ${args.item_name} (on hand=${existing?.qty_on_hand ?? 0})`);
  }

  const itemId = existing?.item_id ?? `bni:${randomUUID().slice(0, 8)}`;
  core.gov
    .prepare(`INSERT OR REPLACE INTO basic_needs_inventory (item_id, item_name, category, qty_on_hand, updated_at) VALUES (?, ?, ?, ?, ?)`)
    .run(itemId, args.item_name, args.category, nextQty, new Date().toISOString());
  core.recordLedger(ctx, 'studentlife.pantry_inventory_updated', 'OPS', { item_id: itemId, item_name: args.item_name, qty_on_hand: nextQty });
  return { item_id: itemId, item_name: args.item_name, category: args.category, qty_on_hand: nextQty };
}

export function resolvePoliceCadIncident(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { cad_id: string; disposition: 'CLOSED_CLEARED' | 'REFERRED_CONDUCT' | 'MUTUAL_AID_HANDOFF' }
) {
  initWave4Tables(core);
  const cad = core.gov.prepare(`SELECT cad_id FROM police_cad_clery WHERE cad_id = ?`).get(args.cad_id) as { cad_id: string } | undefined;
  if (!cad) throw new Error(`CAD incident ${args.cad_id} not found`);

  const now = new Date().toISOString();
  core.gov
    .prepare(`INSERT OR REPLACE INTO police_cad_disposition (cad_id, disposition, resolved_by, resolved_at) VALUES (?, ?, ?, ?)`)
    .run(args.cad_id, args.disposition, ctx.user_id, now);
  core.recordLedger(ctx, 'police.cad_resolved', 'OPS', { cad_id: args.cad_id, disposition: args.disposition });
  return { cad_id: args.cad_id, disposition: args.disposition, resolved_at: now };
}

export function getWave4OperationsSnapshot(core: ZthrEduCore) {
  initWave4Tables(core);
  return {
    roomBookings: core.gov.prepare(`SELECT * FROM facility_room_booking ORDER BY start_iso DESC LIMIT 50`).all(),
    pantryInventory: core.gov.prepare(`SELECT * FROM basic_needs_inventory ORDER BY item_name`).all(),
    foundationLedger: core.gov.prepare(`SELECT * FROM foundation_501c3_ledger ORDER BY rowid DESC LIMIT 50`).all(),
    sbdcRecords: core.gov.prepare(`SELECT * FROM sbdc_impact_record ORDER BY rowid DESC LIMIT 50`).all(),
    policeCadLogs: core.gov
      .prepare(
        `SELECT p.*, COALESCE(d.disposition, 'ACTIVE_DISPATCH') AS disposition
         FROM police_cad_clery p
         LEFT JOIN police_cad_disposition d ON d.cad_id = p.cad_id
         ORDER BY p.rowid DESC LIMIT 50`
      )
      .all(),
  };
}
