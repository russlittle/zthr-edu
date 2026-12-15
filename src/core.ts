import { createHash, randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

export type EduRole =
  | 'canon_committee'
  | 'faculty'
  | 'student'
  | 'advisor'
  | 'clinical_coordinator'
  | 'compliance_officer'
  | 'auditor';

export interface CallerContext {
  readonly user_id: string;
  readonly role: EduRole;
  readonly campus_id: string;
  readonly section_ids?: readonly string[];
  readonly caseload_ids?: readonly string[];
}

export interface StudentRecord {
  readonly student_id: string;
  readonly full_name: string;
  readonly campus_id: string;
  readonly program_id: string;
  readonly directory_opt_out: number;
  readonly placement_math_level: string;
  readonly placement_eng_level: string;
}

export class ZthrEduCore {
  readonly gov: DatabaseSync;
  readonly work: DatabaseSync;

  constructor(govPath = ':memory:', workPath = ':memory:') {
    this.gov = new DatabaseSync(govPath);
    this.work = new DatabaseSync(workPath);
    this.initSchema();
  }

  private initSchema(): void {
    this.gov.exec(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS governing_entry (
        entry_key TEXT PRIMARY KEY,
        entry_kind TEXT NOT NULL,
        value_json TEXT NOT NULL,
        locked_by TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TRIGGER IF NOT EXISTS trg_gov_no_update BEFORE UPDATE ON governing_entry
      BEGIN
        SELECT RAISE(ABORT, 'governing_entry is immutable; use versioned amendment');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_gov_no_delete BEFORE DELETE ON governing_entry
      BEGIN
        SELECT RAISE(ABORT, 'governing_entry cannot be deleted');
      END;

      CREATE TABLE IF NOT EXISTS ledger_entry (
        seq INTEGER PRIMARY KEY AUTOINCREMENT,
        ledger_id TEXT UNIQUE NOT NULL,
        event_type TEXT NOT NULL,
        actor_id TEXT NOT NULL,
        actor_role TEXT NOT NULL,
        compartment TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        prev_hash TEXT NOT NULL,
        entry_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TRIGGER IF NOT EXISTS trg_ledger_no_update BEFORE UPDATE ON ledger_entry
      BEGIN
        SELECT RAISE(ABORT, 'ledger_entry is append-only');
      END;

      CREATE TRIGGER IF NOT EXISTS trg_ledger_no_delete BEFORE DELETE ON ledger_entry
      BEGIN
        SELECT RAISE(ABORT, 'ledger_entry cannot be deleted');
      END;

      CREATE TABLE IF NOT EXISTS student (
        student_id TEXT PRIMARY KEY,
        full_name TEXT NOT NULL,
        campus_id TEXT NOT NULL,
        program_id TEXT NOT NULL,
        directory_opt_out INTEGER NOT NULL DEFAULT 0,
        placement_math_level TEXT NOT NULL,
        placement_eng_level TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS enrollment (
        student_id TEXT NOT NULL,
        section_id TEXT NOT NULL,
        course_id TEXT NOT NULL,
        PRIMARY KEY (student_id, section_id)
      );

      CREATE TABLE IF NOT EXISTS advisor_caseload (
        advisor_id TEXT NOT NULL,
        student_id TEXT NOT NULL,
        PRIMARY KEY (advisor_id, student_id)
      );

      CREATE TABLE IF NOT EXISTS hipaa_clinical_record (
        student_id TEXT PRIMARY KEY,
        immunization_verified INTEGER NOT NULL,
        background_check_passed INTEGER NOT NULL,
        cpr_valid_until TEXT NOT NULL,
        raw_medical_notes TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS facility_room (
        room_id TEXT PRIMARY KEY,
        campus_id TEXT NOT NULL,
        building TEXT NOT NULL,
        room_code TEXT NOT NULL,
        room_type TEXT NOT NULL,
        capabilities_json TEXT NOT NULL,
        station_capacity INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS support_resource (
        resource_id TEXT PRIMARY KEY,
        campus_id TEXT NOT NULL,
        name TEXT NOT NULL,
        barrier_tags_json TEXT NOT NULL,
        eligibility_rule TEXT NOT NULL,
        contact_channel TEXT NOT NULL
      );
    `);

    this.work.exec(`
      CREATE TABLE IF NOT EXISTS working_event (
        event_id TEXT PRIMARY KEY,
        event_type TEXT NOT NULL,
        actor_id TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS faculty_course_shell (
        shell_id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL,
        section_id TEXT NOT NULL,
        faculty_id TEXT NOT NULL,
        variant TEXT NOT NULL,
        syllabus_late_policy TEXT NOT NULL,
        pedagogy_notes_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS action_plan (
        plan_id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        barrier TEXT NOT NULL,
        matched_resource_id TEXT NOT NULL,
        status TEXT NOT NULL,
        ai_steps_json TEXT NOT NULL,
        escalated_to_human INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
    `);
  }

  recordLedger(actor: CallerContext, event_type: string, compartment: 'FERPA' | 'HIPAA' | 'CANON' | 'LEDGER' | 'OPS', payload: unknown): string {
    const last = this.gov.prepare(`SELECT entry_hash FROM ledger_entry ORDER BY seq DESC LIMIT 1`).get() as { entry_hash: string } | undefined;
    const prevHash = last?.entry_hash ?? 'GENESIS';
    const ledgerId = `led:${randomUUID()}`;
    const createdAt = new Date().toISOString();
    const payloadJson = JSON.stringify(payload);
    const entryHash = createHash('sha256').update(`${prevHash}|${event_type}|${actor.user_id}|${compartment}|${payloadJson}|${createdAt}`).digest('hex');

    this.gov
      .prepare(
        `INSERT INTO ledger_entry (ledger_id, event_type, actor_id, actor_role, compartment, payload_json, prev_hash, entry_hash, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(ledgerId, event_type, actor.user_id, actor.role, compartment, payloadJson, prevHash, entryHash, createdAt);
    return entryHash;
  }

  verifyLedgerIntegrity(): { valid: boolean; count: number; head_hash: string } {
    const rows = this.gov.prepare(`SELECT * FROM ledger_entry ORDER BY seq ASC`).all() as {
      event_type: string;
      actor_id: string;
      compartment: string;
      payload_json: string;
      prev_hash: string;
      entry_hash: string;
      created_at: string;
    }[];
    let expectedPrev = 'GENESIS';
    for (const r of rows) {
      if (r.prev_hash !== expectedPrev) return { valid: false, count: rows.length, head_hash: expectedPrev };
      const calc = createHash('sha256')
        .update(`${r.prev_hash}|${r.event_type}|${r.actor_id}|${r.compartment}|${r.payload_json}|${r.created_at}`)
        .digest('hex');
      if (calc !== r.entry_hash) return { valid: false, count: rows.length, head_hash: r.entry_hash };
      expectedPrev = r.entry_hash;
    }
    return { valid: true, count: rows.length, head_hash: expectedPrev };
  }

  // Kernel-enforced FERPA Row-Level Security (RLS)
  queryStudents(ctx: CallerContext): StudentRecord[] {
    let rows: StudentRecord[] = [];
    if (ctx.role === 'canon_committee' || ctx.role === 'auditor' || ctx.role === 'compliance_officer') {
      rows = this.gov.prepare(`SELECT * FROM student ORDER BY student_id`).all() as unknown as StudentRecord[];
    } else if (ctx.role === 'student') {
      rows = this.gov.prepare(`SELECT * FROM student WHERE student_id = ?`).all(ctx.user_id) as unknown as StudentRecord[];
    } else if (ctx.role === 'faculty') {
      const secs = ctx.section_ids ?? [];
      if (secs.length === 0) return [];
      const placeholders = secs.map(() => '?').join(',');
      rows = this.gov
        .prepare(
          `SELECT DISTINCT s.* FROM student s
           JOIN enrollment e ON e.student_id = s.student_id
           WHERE e.section_id IN (${placeholders}) ORDER BY s.student_id`
        )
        .all(...secs) as unknown as StudentRecord[];
    } else if (ctx.role === 'advisor' || ctx.role === 'clinical_coordinator') {
      rows = this.gov
        .prepare(
          `SELECT s.* FROM student s
           JOIN advisor_caseload c ON c.student_id = s.student_id
           WHERE c.advisor_id = ? ORDER BY s.student_id`
        )
        .all(ctx.user_id) as unknown as StudentRecord[];
    }

    this.recordLedger(ctx, 'ferpa.rls_read', 'FERPA', { returned_count: rows.length });
    return rows.map((r) => (r.directory_opt_out && ctx.role === 'auditor' ? { ...r, full_name: '[FERPA OPT-OUT]' } : r));
  }

  // Kernel-enforced HIPAA Compartment: schedulers only see cleared | pending; raw medical notes require compliance_officer
  getClinicalClearance(ctx: CallerContext, studentId: string): { student_id: string; clearance: 'cleared' | 'pending' } {
    if (!['clinical_coordinator', 'compliance_officer', 'advisor'].includes(ctx.role) && !(ctx.role === 'student' && ctx.user_id === studentId)) {
      throw new Error(`403 FORBIDDEN: role ${ctx.role} lacks clinical clearance access`);
    }
    const rec = this.gov
      .prepare(`SELECT immunization_verified, background_check_passed FROM hipaa_clinical_record WHERE student_id = ?`)
      .get(studentId) as { immunization_verified: number; background_check_passed: number } | undefined;
    const cleared = Boolean(rec && rec.immunization_verified === 1 && rec.background_check_passed === 1);
    this.recordLedger(ctx, 'hipaa.clearance_status_read', 'HIPAA', { student_id: studentId, clearance: cleared ? 'cleared' : 'pending' });
    return { student_id: studentId, clearance: cleared ? 'cleared' : 'pending' };
  }

  getRawHipaaRecord(ctx: CallerContext, studentId: string): { student_id: string; raw_medical_notes: string; cpr_valid_until: string } {
    if (ctx.role !== 'compliance_officer') {
      this.recordLedger(ctx, 'hipaa.raw_access_denied', 'HIPAA', { student_id: studentId, role: ctx.role });
      throw new Error(`403 FORBIDDEN: raw HIPAA medical records isolated to compliance_officer (denied for ${ctx.role})`);
    }
    const rec = this.gov.prepare(`SELECT * FROM hipaa_clinical_record WHERE student_id = ?`).get(studentId) as
      | { student_id: string; raw_medical_notes: string; cpr_valid_until: string }
      | undefined;
    if (!rec) throw new Error(`404 NOT FOUND: no HIPAA record for ${studentId}`);
    this.recordLedger(ctx, 'hipaa.raw_record_read', 'HIPAA', { student_id: studentId });
    return { student_id: rec.student_id, raw_medical_notes: rec.raw_medical_notes, cpr_valid_until: rec.cpr_valid_until };
  }

  appendWorking(actor: CallerContext, eventType: string, payload: unknown): string {
    const id = `wrk:${randomUUID()}`;
    this.work
      .prepare(`INSERT INTO working_event (event_id, event_type, actor_id, payload_json, created_at) VALUES (?, ?, ?, ?, ?)`)
      .run(id, eventType, actor.user_id, JSON.stringify(payload), new Date().toISOString());
    return id;
  }
}
