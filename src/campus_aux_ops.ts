import { randomUUID } from 'node:crypto';
import { add, money, times } from '../blocks/money/index.ts';
import { check as checkWorkflow } from '../blocks/workflow/index.ts';
import { manageStudentHold } from './admin_controls.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { initLedgerAndInfraTables, postDoubleEntry } from './ledger_infra.ts';

export function initCampusAuxTables(core: ZthrEduCore): void {
  initLedgerAndInfraTables(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS facilities_work_order (
      wo_id TEXT PRIMARY KEY,
      campus_id TEXT NOT NULL,
      room_id TEXT NOT NULL,
      asset_tag TEXT NOT NULL,
      priority TEXT NOT NULL,
      summary TEXT NOT NULL,
      status TEXT NOT NULL,
      assigned_to TEXT,
      resolution_notes TEXT,
      cost_cents INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      closed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS bookstore_adoption (
      adoption_id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      isbn TEXT NOT NULL,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      unit_price_cents INTEGER NOT NULL,
      oer_free INTEGER NOT NULL DEFAULT 0,
      inclusive_access INTEGER NOT NULL DEFAULT 0,
      adopted_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookstore_tx (
      tx_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      adoption_id TEXT NOT NULL,
      action TEXT NOT NULL,
      payment_source TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      journal_id TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS print_shop_job (
      job_id TEXT PRIMARY KEY,
      dept_code TEXT NOT NULL,
      requester_id TEXT NOT NULL,
      job_title TEXT NOT NULL,
      pages INTEGER NOT NULL,
      copies INTEGER NOT NULL,
      color INTEGER NOT NULL,
      binding INTEGER NOT NULL,
      total_cents INTEGER NOT NULL,
      journal_id TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS library_loan (
      loan_id TEXT PRIMARY KEY,
      barcode TEXT NOT NULL,
      title TEXT NOT NULL,
      borrower_id TEXT NOT NULL,
      item_type TEXT NOT NULL,
      status TEXT NOT NULL,
      due_at TEXT NOT NULL,
      fine_cents INTEGER NOT NULL DEFAULT 0,
      journal_id TEXT,
      checked_out_at TEXT NOT NULL,
      returned_at TEXT
    );
  `);
}

export function createCampusRoom(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    campus_id: string;
    building: string;
    room_code: string;
    room_type: string;
    capabilities: readonly string[];
    station_capacity: number;
  }
) {
  initCampusAuxTables(core);
  if (args.station_capacity <= 0) throw new Error('station_capacity must be positive');
  const roomId = `rm-${args.campus_id.toLowerCase()}-${args.room_code.toLowerCase()}`;
  core.gov
    .prepare(
      `INSERT OR REPLACE INTO facility_room (room_id, campus_id, building, room_code, room_type, capabilities_json, station_capacity)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(roomId, args.campus_id, args.building, args.room_code, args.room_type, JSON.stringify(args.capabilities), args.station_capacity);
  core.recordLedger(ctx, 'facilities.room_registered', 'OPS', {
    room_id: roomId,
    campus_id: args.campus_id,
    room_type: args.room_type,
    station_capacity: args.station_capacity,
  });
  return { room_id: roomId, ...args };
}

export function createWorkOrder(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    campus_id: string;
    room_id: string;
    asset_tag: string;
    priority: 'LOW' | 'NORMAL' | 'HIGH' | 'SAFETY_CRITICAL';
    summary: string;
  }
) {
  initCampusAuxTables(core);
  const woFlowIssues = checkWorkflow({
    name: 'cmms_work_order',
    start: 'OPEN',
    final: ['CLOSED'],
    transitions: [{ from: 'OPEN', to: 'CLOSED', action: 'close', roles: ['faculty', 'canon_committee'] }],
  });
  if (woFlowIssues.length > 0) throw new Error(`Invalid CMMS workflow: ${woFlowIssues.join(', ')}`);
  const woId = `wo:${randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  core.gov
    .prepare(
      `INSERT INTO facilities_work_order (wo_id, campus_id, room_id, asset_tag, priority, summary, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'OPEN', ?)`
    )
    .run(woId, args.campus_id, args.room_id, args.asset_tag, args.priority, args.summary, now);
  core.recordLedger(ctx, 'facilities.work_order_opened', 'OPS', {
    wo_id: woId,
    room_id: args.room_id,
    priority: args.priority,
    asset_tag: args.asset_tag,
  });
  return { wo_id: woId, status: 'OPEN', ...args, created_at: now };
}

export function assignAndCloseWorkOrder(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    wo_id: string;
    assigned_to: string;
    resolution_notes: string;
    cost_cents: number;
    dept_account?: string;
  }
) {
  initCampusAuxTables(core);
  const row = core.gov
    .prepare(`SELECT wo_id, campus_id, status FROM facilities_work_order WHERE wo_id = ?`)
    .get(args.wo_id) as { wo_id: string; campus_id: string; status: string } | undefined;
  if (!row) throw new Error(`Work order ${args.wo_id} not found`);
  if (args.cost_cents < 0 || !Number.isInteger(args.cost_cents)) throw new Error('cost_cents must be non-negative integer');

  let journalId: string | null = null;
  if (args.cost_cents > 0) {
    const gl = postDoubleEntry(core, ctx, `CMMS Work Order ${args.wo_id} parts/labor`, [
      { account: args.dept_account ?? 'FACILITIES_MAINT_EXP', debit_cents: args.cost_cents, credit_cents: 0, fund: 'GENERAL', campus_id: row.campus_id },
      { account: 'FACILITIES_PARTS_INV', debit_cents: 0, credit_cents: args.cost_cents, fund: 'GENERAL', campus_id: row.campus_id },
    ]);
    journalId = gl.journal_id;
  }

  const closedAt = new Date().toISOString();
  core.gov
    .prepare(
      `UPDATE facilities_work_order SET status = 'CLOSED', assigned_to = ?, resolution_notes = ?, cost_cents = ?, closed_at = ? WHERE wo_id = ?`
    )
    .run(args.assigned_to, args.resolution_notes, args.cost_cents, closedAt, args.wo_id);
  core.recordLedger(ctx, 'facilities.work_order_closed', 'OPS', {
    wo_id: args.wo_id,
    assigned_to: args.assigned_to,
    cost_cents: args.cost_cents,
    journal_id: journalId,
  });
  return { wo_id: args.wo_id, status: 'CLOSED', cost_cents: args.cost_cents, journal_id: journalId, closed_at: closedAt };
}

export function adoptCourseText(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    course_id: string;
    isbn: string;
    title: string;
    author: string;
    unit_price_cents: number;
    oer_free?: boolean;
    inclusive_access?: boolean;
  }
) {
  initCampusAuxTables(core);
  const price = args.oer_free ? 0 : args.unit_price_cents;
  if (price < 0 || !Number.isInteger(price)) throw new Error('unit_price_cents must be non-negative integer');
  const adoptionId = `bk:${args.course_id}:${args.isbn}`;
  const now = new Date().toISOString();
  core.gov
    .prepare(
      `INSERT OR REPLACE INTO bookstore_adoption (adoption_id, course_id, isbn, title, author, unit_price_cents, oer_free, inclusive_access, adopted_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(adoptionId, args.course_id, args.isbn, args.title, args.author, price, args.oer_free ? 1 : 0, args.inclusive_access ? 1 : 0, ctx.user_id, now);
  core.recordLedger(ctx, 'bookstore.heoa_isbn_adopted', 'CANON', {
    adoption_id: adoptionId,
    course_id: args.course_id,
    isbn: args.isbn,
    unit_price_cents: price,
    oer_free: Boolean(args.oer_free),
  });
  return { adoption_id: adoptionId, course_id: args.course_id, isbn: args.isbn, unit_price_cents: price };
}

export function processBookstorePurchaseOrOptOut(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    student_id: string;
    adoption_id: string;
    action: 'PURCHASE' | 'OPT_OUT' | 'VOUCHER';
    payment_source?: 'CARD' | 'TITLE_IV_VOUCHER' | 'STUDENT_CREDIT';
  }
) {
  initCampusAuxTables(core);
  const adoption = core.gov
    .prepare(`SELECT adoption_id, title, unit_price_cents, inclusive_access FROM bookstore_adoption WHERE adoption_id = ?`)
    .get(args.adoption_id) as { adoption_id: string; title: string; unit_price_cents: number; inclusive_access: number } | undefined;
  if (!adoption) throw new Error(`Bookstore adoption ${args.adoption_id} not found`);

  const txId = `bktx:${randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const source = args.payment_source ?? (args.action === 'VOUCHER' ? 'TITLE_IV_VOUCHER' : args.action === 'OPT_OUT' ? 'STUDENT_CREDIT' : 'CARD');
  let journalId: string | null = null;
  const amount = adoption.unit_price_cents;

  if (amount > 0) {
    if (args.action === 'OPT_OUT') {
      const gl = postDoubleEntry(core, ctx, `HEOA Inclusive-Access Opt-Out Credit: ${args.student_id}`, [
        { account: 'AUX_BOOKSTORE_REV', debit_cents: amount, credit_cents: 0, fund: 'AUXILIARY', campus_id: ctx.campus_id },
        { account: 'BURSAR_STUDENT_AR', debit_cents: 0, credit_cents: amount, fund: 'AUXILIARY', campus_id: ctx.campus_id },
      ]);
      journalId = gl.journal_id;
    } else {
      const debitAcct = source === 'TITLE_IV_VOUCHER' ? 'TITLE_IV_BOOK_VOUCHER_AR' : 'AUX_CASH_CLEARING';
      const fund = source === 'TITLE_IV_VOUCHER' ? 'TITLE_IV' : 'AUXILIARY';
      const gl = postDoubleEntry(core, ctx, `Bookstore ${args.action}: ${adoption.title} (${args.student_id})`, [
        { account: debitAcct, debit_cents: amount, credit_cents: 0, fund, campus_id: ctx.campus_id },
        { account: 'AUX_BOOKSTORE_REV', debit_cents: 0, credit_cents: amount, fund: 'AUXILIARY', campus_id: ctx.campus_id },
      ]);
      journalId = gl.journal_id;
    }
  }

  core.gov
    .prepare(`INSERT INTO bookstore_tx (tx_id, student_id, adoption_id, action, payment_source, amount_cents, journal_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(txId, args.student_id, args.adoption_id, args.action, source, amount, journalId, now);
  core.recordLedger(ctx, 'bookstore.transaction_recorded', 'LEDGER', {
    tx_id: txId,
    student_id: args.student_id,
    action: args.action,
    amount_cents: amount,
    journal_id: journalId,
  });
  return { tx_id: txId, action: args.action, amount_cents: amount, journal_id: journalId };
}

export function submitPrintJobAndChargeback(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    dept_code: string;
    requester_id: string;
    job_title: string;
    pages: number;
    copies: number;
    color?: boolean;
    binding?: boolean;
  }
) {
  initCampusAuxTables(core);
  if (args.pages <= 0 || args.copies <= 0) throw new Error('pages and copies must be positive');
  const perPage = money(args.color ? 18 : 4, 'USD');
  const pageCost = times(perPage, BigInt(args.pages * args.copies), 1n);
  const bindCost = args.binding ? times(money(250, 'USD'), BigInt(args.copies), 1n) : money(0, 'USD');
  const totalCents = Number(add(pageCost, bindCost).minor);
  const jobId = `prt:${randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();

  const gl = postDoubleEntry(core, ctx, `Duplicating Chargeback ${args.dept_code}: ${args.job_title}`, [
    { account: `DEPT_${args.dept_code.toUpperCase()}_SUPPLIES`, debit_cents: totalCents, credit_cents: 0, fund: 'CHARGEBACK', campus_id: ctx.campus_id },
    { account: 'AUX_PRINT_SHOP_RECOVERY', debit_cents: 0, credit_cents: totalCents, fund: 'CHARGEBACK', campus_id: ctx.campus_id },
  ]);

  core.gov
    .prepare(
      `INSERT INTO print_shop_job (job_id, dept_code, requester_id, job_title, pages, copies, color, binding, total_cents, journal_id, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'QUEUED_AND_CHARGED', ?)`
    )
    .run(jobId, args.dept_code.toUpperCase(), args.requester_id, args.job_title, args.pages, args.copies, args.color ? 1 : 0, args.binding ? 1 : 0, totalCents, gl.journal_id, now);
  core.recordLedger(ctx, 'duplicating.print_job_charged', 'LEDGER', {
    job_id: jobId,
    dept_code: args.dept_code.toUpperCase(),
    total_cents: totalCents,
    journal_id: gl.journal_id,
  });
  return { job_id: jobId, total_cents: totalCents, journal_id: gl.journal_id, status: 'QUEUED_AND_CHARGED' };
}

export function checkoutLibraryItem(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    barcode: string;
    title: string;
    borrower_id: string;
    item_type: 'BOOK' | 'RESERVE' | 'LAPTOP_HOTSPOT';
    due_days?: number;
  }
) {
  initCampusAuxTables(core);
  const loanId = `lib:${randomUUID().slice(0, 8)}`;
  const now = new Date();
  const due = new Date(now.getTime() + (args.due_days ?? 14) * 86400_000).toISOString();
  core.gov
    .prepare(
      `INSERT INTO library_loan (loan_id, barcode, title, borrower_id, item_type, status, due_at, fine_cents, checked_out_at)
       VALUES (?, ?, ?, ?, ?, 'CHECKED_OUT', ?, 0, ?)`
    )
    .run(loanId, args.barcode, args.title, args.borrower_id, args.item_type, due, now.toISOString());
  core.recordLedger(ctx, 'library.item_checked_out', 'OPS', {
    loan_id: loanId,
    barcode: args.barcode,
    borrower_id: args.borrower_id,
    item_type: args.item_type,
  });
  return { loan_id: loanId, status: 'CHECKED_OUT', due_at: due };
}

export function returnOrFineToBursar(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { loan_id: string; damaged_or_lost?: boolean; fine_cents?: number }
) {
  initCampusAuxTables(core);
  const loan = core.gov
    .prepare(`SELECT loan_id, borrower_id, title, status FROM library_loan WHERE loan_id = ?`)
    .get(args.loan_id) as { loan_id: string; borrower_id: string; title: string; status: string } | undefined;
  if (!loan) throw new Error(`Library loan ${args.loan_id} not found`);

  const fineCents = args.fine_cents ?? (args.damaged_or_lost ? 4500 : 0);
  const status = args.damaged_or_lost ? 'FINED_BURSAR' : 'RETURNED';
  const now = new Date().toISOString();
  let journalId: string | null = null;
  let holdPlaced = false;

  if (fineCents > 0) {
    const gl = postDoubleEntry(core, ctx, `Library Fine/Replacement: ${loan.title} (${loan.borrower_id})`, [
      { account: 'BURSAR_STUDENT_AR', debit_cents: fineCents, credit_cents: 0, fund: 'AUXILIARY', campus_id: ctx.campus_id },
      { account: 'LIBRARY_FINES_REV', debit_cents: 0, credit_cents: fineCents, fund: 'AUXILIARY', campus_id: ctx.campus_id },
    ]);
    journalId = gl.journal_id;
    if (fineCents >= 2500 || args.damaged_or_lost) {
      manageStudentHold(core, ctx, {
        student_id: loan.borrower_id,
        action: 'place',
        hold_code: 'HOLD_LIB_FINE',
        reason: `Unpaid Library fine/replacement ($${(fineCents / 100).toFixed(2)})`,
      });
      holdPlaced = true;
    }
  }

  core.gov
    .prepare(`UPDATE library_loan SET status = ?, fine_cents = ?, journal_id = ?, returned_at = ? WHERE loan_id = ?`)
    .run(status, fineCents, journalId, now, args.loan_id);
  core.recordLedger(ctx, 'library.loan_resolved', 'LEDGER', {
    loan_id: args.loan_id,
    status,
    fine_cents: fineCents,
    hold_placed: holdPlaced,
    journal_id: journalId,
  });
  return { loan_id: args.loan_id, status, fine_cents: fineCents, hold_placed: holdPlaced, journal_id: journalId };
}

export function registerOrAllocateLicenseSeat(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    license_id?: string;
    software_name: string;
    campus_id: string;
    room_type: string;
    total_seats?: number;
    allocate_delta?: number;
  }
) {
  initCampusAuxTables(core);
  const licId = args.license_id ?? `lic-${args.software_name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const existing = core.gov
    .prepare(`SELECT license_id, total_seats, assigned_seats FROM software_license WHERE license_id = ?`)
    .get(licId) as { license_id: string; total_seats: number; assigned_seats: number } | undefined;

  const totalSeats = args.total_seats ?? existing?.total_seats ?? 25;
  const nextAssigned = (existing?.assigned_seats ?? 0) + (args.allocate_delta ?? 0);
  if (nextAssigned < 0 || nextAssigned > totalSeats) {
    throw new Error(`License seat cap violation for ${licId}: ${nextAssigned}/${totalSeats}`);
  }

  core.gov
    .prepare(
      `INSERT OR REPLACE INTO software_license (license_id, software_name, campus_id, room_type, total_seats, assigned_seats)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(licId, args.software_name, args.campus_id, args.room_type, totalSeats, nextAssigned);
  core.recordLedger(ctx, 'software.license_seat_updated', 'OPS', {
    license_id: licId,
    software_name: args.software_name,
    assigned_seats: nextAssigned,
    total_seats: totalSeats,
  });
  return { license_id: licId, software_name: args.software_name, total_seats: totalSeats, assigned_seats: nextAssigned };
}

export function getCampusAuxSnapshot(core: ZthrEduCore) {
  initCampusAuxTables(core);
  const rooms = core.gov.prepare(`SELECT * FROM facility_room ORDER BY campus_id, building, room_code`).all();
  const workOrders = core.gov.prepare(`SELECT * FROM facilities_work_order ORDER BY rowid DESC LIMIT 50`).all();
  const adoptions = core.gov.prepare(`SELECT * FROM bookstore_adoption ORDER BY rowid DESC LIMIT 50`).all();
  const bookstoreTx = core.gov.prepare(`SELECT * FROM bookstore_tx ORDER BY rowid DESC LIMIT 50`).all();
  const printJobs = core.gov.prepare(`SELECT * FROM print_shop_job ORDER BY rowid DESC LIMIT 50`).all();
  const libraryLoans = core.gov.prepare(`SELECT * FROM library_loan ORDER BY rowid DESC LIMIT 50`).all();
  const licenses = core.gov.prepare(`SELECT * FROM software_license ORDER BY software_name`).all();
  return { rooms, workOrders, adoptions, bookstoreTx, printJobs, libraryLoans, licenses };
}
