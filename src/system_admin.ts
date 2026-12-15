import { createHash, randomBytes } from 'node:crypto';
import { integer, text } from '../blocks/validate/index.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { initTestingAndFeedsTables, type ExamFamily } from './testing_and_feeds.ts';

export function initSystemAdminTables(core: ZthrEduCore): void {
  initTestingAndFeedsTables(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS admin_institution_config (
      config_id               TEXT PRIMARY KEY,
      institution_name        TEXT NOT NULL,
      opeid                   TEXT NOT NULL,
      ipeds_unit_id           TEXT NOT NULL,
      active_term             TEXT NOT NULL,
      census_date             TEXT NOT NULL,
      drop_add_deadline       TEXT NOT NULL,
      incomplete_lapse_days   INTEGER NOT NULL,
      in_district_rate_cents  INTEGER NOT NULL,
      out_district_rate_cents INTEGER NOT NULL,
      auto_ipeds_hooks        INTEGER NOT NULL DEFAULT 1,
      auto_docs_drift_guard   INTEGER NOT NULL DEFAULT 1,
      sms_opt_in_enforced     INTEGER NOT NULL DEFAULT 1,
      room_buffer_minutes     INTEGER NOT NULL DEFAULT 15,
      updated_at              TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_cut_score_rule (
      exam_family     TEXT PRIMARY KEY,
      min_valid       INTEGER NOT NULL,
      max_valid       INTEGER NOT NULL,
      cut_score       INTEGER NOT NULL,
      cpl_eligible    INTEGER NOT NULL,
      equivalency_txt TEXT NOT NULL,
      updated_at      TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_role_policy (
      role_id         TEXT PRIMARY KEY,
      role_label      TEXT NOT NULL,
      ferpa_read      INTEGER NOT NULL,
      hipaa_raw_read  INTEGER NOT NULL,
      grade_override  INTEGER NOT NULL,
      gl_post         INTEGER NOT NULL,
      admin_setup     INTEGER NOT NULL,
      active          INTEGER NOT NULL DEFAULT 1,
      updated_at      TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_connector_secret (
      connector_id TEXT PRIMARY KEY,
      endpoint_url TEXT NOT NULL,
      secret_hash  TEXT NOT NULL,
      enabled      INTEGER NOT NULL DEFAULT 1,
      rotated_at   TEXT NOT NULL
    );
  `);

  const now = new Date().toISOString();
  core.gov
    .prepare(
      `INSERT OR IGNORE INTO admin_institution_config
       (config_id, institution_name, opeid, ipeds_unit_id, active_term, census_date, drop_add_deadline, incomplete_lapse_days, in_district_rate_cents, out_district_rate_cents, auto_ipeds_hooks, auto_docs_drift_guard, sms_opt_in_enforced, room_buffer_minutes, updated_at)
       VALUES ('default', 'ZTHR Community & Technical College', '00311900', '205443', '2026FA', '2026-09-08', '2026-09-04', 45, 14800, 26500, 1, 1, 1, 15, ?)`
    )
    .run(now);

  const cutSeeds: Array<[ExamFamily, number, number, number, number, string]> = [
    ['ACCUPLACER', 200, 300, 250, 0, 'MTH-150 / ENG-101 Placement'],
    ['ACT', 1, 36, 22, 0, 'College-Ready Math/Eng Placement'],
    ['SAT', 400, 1600, 1100, 0, 'College-Ready Math/Eng Placement'],
    ['AP', 1, 5, 3, 1, '3 Cr Exam Credit (GEN-101)'],
    ['CLEP', 20, 80, 50, 1, '3 Cr CLEP Equivalency'],
    ['TEAS', 0, 100, 75, 0, 'Selective Nursing Eligible'],
    ['GED', 100, 200, 165, 0, 'College-Ready HSE Placement'],
    ['TOEFL', 0, 120, 79, 0, 'Direct ENG-101 (No ESL Hold)'],
  ];
  const insCut = core.gov.prepare(
    `INSERT OR IGNORE INTO admin_cut_score_rule (exam_family, min_valid, max_valid, cut_score, cpl_eligible, equivalency_txt, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  for (const c of cutSeeds) insCut.run(...c, now);

  const roleSeeds: Array<[string, string, number, number, number, number, number]> = [
    ['role:it-admin', 'IT & System Administrator', 1, 0, 0, 0, 1],
    ['role:compliance', 'HIPAA / Compliance Officer', 1, 1, 0, 0, 1],
    ['role:registrar', 'College Registrar', 1, 0, 1, 0, 0],
    ['role:controller', 'Controller / Bursar', 1, 0, 0, 1, 0],
    ['role:finaid', 'Financial Aid Director', 1, 0, 0, 1, 0],
    ['role:advisor', 'Academic Advisor', 1, 0, 0, 0, 0],
    ['role:faculty', 'Instructional Faculty', 1, 0, 0, 0, 0],
  ];
  const insRole = core.gov.prepare(
    `INSERT OR IGNORE INTO admin_role_policy (role_id, role_label, ferpa_read, hipaa_raw_read, grade_override, gl_post, admin_setup, active, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`
  );
  for (const r of roleSeeds) insRole.run(...r, now);
}

export function getSystemAdminSnapshot(core: ZthrEduCore) {
  initSystemAdminTables(core);
  const institution = core.gov.prepare(`SELECT * FROM admin_institution_config WHERE config_id = 'default'`).get();
  const cutScores = core.gov.prepare(`SELECT * FROM admin_cut_score_rule ORDER BY exam_family`).all();
  const roles = core.gov.prepare(`SELECT * FROM admin_role_policy ORDER BY role_label`).all();
  const connectors = core.gov
    .prepare(
      `SELECT c.connector_id, c.provider_name, c.cadence, c.records_synced,
              COALESCE(s.endpoint_url, 'https://api.example.edu/v1/' || REPLACE(c.connector_id, 'feed:', '')) AS endpoint_url,
              COALESCE(s.enabled, 1) AS enabled,
              COALESCE(s.rotated_at, c.last_sync_at) AS rotated_at
       FROM external_feed_connector c
       LEFT JOIN admin_connector_secret s ON s.connector_id = c.connector_id
       ORDER BY c.provider_name`
    )
    .all();
  return { schema: 'zthr.edu.system_admin/1', institution, cutScores, roles, connectors };
}

export function updateInstitutionConfig(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    institution_name?: string;
    active_term?: string;
    census_date?: string;
    in_district_rate_cents?: number;
    out_district_rate_cents?: number;
    incomplete_lapse_days?: number;
    room_buffer_minutes?: number;
    auto_ipeds_hooks?: boolean;
    auto_docs_drift_guard?: boolean;
  }
) {
  initSystemAdminTables(core);
  const cur = core.gov.prepare(`SELECT * FROM admin_institution_config WHERE config_id = 'default'`).get() as Record<string, unknown>;
  const nameCheck = text({ min: 2, max: 120, trim: true }).check(args.institution_name ?? String(cur['institution_name']), 'institution_name');
  if (!nameCheck.ok) throw new Error('Invalid institution_name');

  const inRate = integer({ min: 1000, max: 500000 }).check(args.in_district_rate_cents ?? Number(cur['in_district_rate_cents']), 'in_district_rate_cents');
  const outRate = integer({ min: 1000, max: 800000 }).check(args.out_district_rate_cents ?? Number(cur['out_district_rate_cents']), 'out_district_rate_cents');
  const lapse = integer({ min: 7, max: 365 }).check(args.incomplete_lapse_days ?? Number(cur['incomplete_lapse_days']), 'incomplete_lapse_days');
  const buf = integer({ min: 0, max: 120 }).check(args.room_buffer_minutes ?? Number(cur['room_buffer_minutes']), 'room_buffer_minutes');
  if (!inRate.ok || !outRate.ok || !lapse.ok || !buf.ok) throw new Error('ADMIN_CONFIG_INVALID: Numeric bounds exceeded');

  const now = new Date().toISOString();
  core.gov
    .prepare(
      `UPDATE admin_institution_config
       SET institution_name = ?, active_term = ?, census_date = ?, in_district_rate_cents = ?, out_district_rate_cents = ?,
           incomplete_lapse_days = ?, room_buffer_minutes = ?, auto_ipeds_hooks = ?, auto_docs_drift_guard = ?, updated_at = ?
       WHERE config_id = 'default'`
    )
    .run(
      nameCheck.value,
      String(args.active_term || cur['active_term']).trim(),
      String(args.census_date || cur['census_date']).trim(),
      inRate.value,
      outRate.value,
      lapse.value,
      buf.value,
      args.auto_ipeds_hooks !== undefined ? (args.auto_ipeds_hooks ? 1 : 0) : Number(cur['auto_ipeds_hooks']),
      args.auto_docs_drift_guard !== undefined ? (args.auto_docs_drift_guard ? 1 : 0) : Number(cur['auto_docs_drift_guard']),
      now
    );

  core.recordLedger(ctx, 'admin.institution_updated', 'OPS', { active_term: args.active_term ?? cur['active_term'], in_district_rate_cents: inRate.value });
  return core.gov.prepare(`SELECT * FROM admin_institution_config WHERE config_id = 'default'`).get();
}

export function updateCutScoreRule(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { exam_family: string; cut_score: number; equivalency_txt?: string }
) {
  initSystemAdminTables(core);
  const row = core.gov
    .prepare(`SELECT * FROM admin_cut_score_rule WHERE exam_family = ?`)
    .get(args.exam_family) as { exam_family: string; min_valid: number; max_valid: number; equivalency_txt: string } | undefined;
  if (!row) throw new Error(`Unknown exam_family: ${args.exam_family}`);

  const cutCheck = integer({ min: row.min_valid, max: row.max_valid }).check(args.cut_score, 'cut_score');
  if (!cutCheck.ok) {
    throw new Error(`INVALID_CUT_SCORE: ${row.exam_family} cut score must be between ${row.min_valid} and ${row.max_valid}`);
  }
  const eq = String(args.equivalency_txt || row.equivalency_txt).trim() || row.equivalency_txt;
  const now = new Date().toISOString();
  core.gov
    .prepare(`UPDATE admin_cut_score_rule SET cut_score = ?, equivalency_txt = ?, updated_at = ? WHERE exam_family = ?`)
    .run(cutCheck.value, eq, now, row.exam_family);

  core.recordLedger(ctx, 'admin.cut_score_updated', 'CANON', { exam_family: row.exam_family, cut_score: cutCheck.value });
  return core.gov.prepare(`SELECT * FROM admin_cut_score_rule WHERE exam_family = ?`).get(row.exam_family);
}

export function rotateConnectorSecret(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { connector_id: string; endpoint_url?: string; enabled?: boolean }
) {
  initSystemAdminTables(core);
  const conn = core.gov.prepare(`SELECT connector_id, provider_name FROM external_feed_connector WHERE connector_id = ?`).get(args.connector_id) as
    | { connector_id: string; provider_name: string }
    | undefined;
  if (!conn) throw new Error(`Connector ${args.connector_id} not found`);

  const plaintextOnce = `zthr_feed_${randomBytes(16).toString('hex')}`;
  const secretHash = createHash('sha256').update(plaintextOnce).digest('hex');
  const url = String(args.endpoint_url || `https://api.example.edu/v1/${args.connector_id.replace('feed:', '')}`).trim();
  const enabled = args.enabled === false ? 0 : 1;
  const now = new Date().toISOString();

  core.gov
    .prepare(
      `INSERT OR REPLACE INTO admin_connector_secret (connector_id, endpoint_url, secret_hash, enabled, rotated_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(conn.connector_id, url, secretHash, enabled, now);

  core.recordLedger(ctx, 'admin.connector_secret_rotated', 'OPS', { connector_id: conn.connector_id, enabled: Boolean(enabled) });
  return { connector_id: conn.connector_id, provider_name: conn.provider_name, endpoint_url: url, enabled: Boolean(enabled), rotated_at: now, key_preview: `${plaintextOnce.slice(0, 14)}...` };
}

export function updateRolePolicy(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: { role_id: string; hipaa_raw_read?: boolean; grade_override?: boolean; gl_post?: boolean; active?: boolean }
) {
  initSystemAdminTables(core);
  const row = core.gov.prepare(`SELECT * FROM admin_role_policy WHERE role_id = ?`).get(args.role_id) as Record<string, unknown> | undefined;
  if (!row) throw new Error(`Role ${args.role_id} not found`);

  if (args.hipaa_raw_read === true && args.role_id !== 'role:compliance') {
    throw new Error('RBAC_HIPAA_ESCALATION_BLOCKED: Raw HIPAA access is strictly isolated to Compliance Officer');
  }
  if (args.active === false && args.role_id === 'role:it-admin') {
    throw new Error('RBAC_ADMIN_LOCKOUT_BLOCKED: Cannot deactivate primary IT & System Administrator role');
  }

  const now = new Date().toISOString();
  core.gov
    .prepare(`UPDATE admin_role_policy SET hipaa_raw_read = ?, grade_override = ?, gl_post = ?, active = ?, updated_at = ? WHERE role_id = ?`)
    .run(
      args.hipaa_raw_read !== undefined ? (args.hipaa_raw_read ? 1 : 0) : Number(row['hipaa_raw_read']),
      args.grade_override !== undefined ? (args.grade_override ? 1 : 0) : Number(row['grade_override']),
      args.gl_post !== undefined ? (args.gl_post ? 1 : 0) : Number(row['gl_post']),
      args.active !== undefined ? (args.active ? 1 : 0) : Number(row['active']),
      now,
      args.role_id
    );

  core.recordLedger(ctx, 'admin.rbac_policy_updated', 'OPS', { role_id: args.role_id });
  return core.gov.prepare(`SELECT * FROM admin_role_policy WHERE role_id = ?`).get(args.role_id);
}
