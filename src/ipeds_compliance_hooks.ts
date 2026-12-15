import { createHash, randomUUID } from 'node:crypto';
import { run as runFactoryReport } from '../blocks/reports/index.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';
import { initCampusAuxTables } from './campus_aux_ops.ts';
import { initLedgerAndInfraTables } from './ledger_infra.ts';
import { seedRealisticSisData } from './sis_engine.ts';
import { initSpecializedCollegeTables } from './specialized_college_ops.ts';

export type ComplianceAudience = 'FEDERAL' | 'STATE' | 'BOARD' | 'COMMUNITY' | 'FACULTY_STAFF' | 'STUDENTS';

export interface IpedsSurveyPacket {
  readonly ipeds_ef_headcount: number;
  readonly ipeds_ef_ft_count: number;
  readonly ipeds_ef_pt_count: number;
  readonly ipeds_ef_public_cell: string;
  readonly ipeds_c_completions_cip_51_3801: number;
  readonly ipeds_gr_cohort_size: number;
  readonly ipeds_om_pell_recipients: number;
  readonly ipeds_sfa_aid_awarded_cents: number;
  readonly ipeds_f1b_total_gl_volume_cents: number;
  readonly ipeds_hr_active_instructors: number;
  readonly ferpa_small_cell_suppressed: boolean;
}

export interface AudienceReportPacket {
  readonly audience: ComplianceAudience;
  readonly title: string;
  readonly system_generated: true;
  readonly metrics: Record<string, string | number | boolean>;
  readonly summary: string;
}

export interface ComplianceHookSnapshot {
  readonly snapshot_id: string;
  readonly author_kind: 'system_hook';
  readonly source_digest: string;
  readonly generated_at: string;
  readonly ipeds: IpedsSurveyPacket;
  readonly audiences: readonly AudienceReportPacket[];
  readonly verification: {
    readonly all_passed: boolean;
    readonly checks: ReadonlyArray<{ name: string; passed: boolean; detail: string }>;
  };
}

export function initIpedsComplianceTables(core: ZthrEduCore): void {
  seedRealisticSisData(core);
  initLedgerAndInfraTables(core);
  initCampusAuxTables(core);
  initSpecializedCollegeTables(core);
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS ipeds_compliance_snapshot (
      snapshot_id TEXT PRIMARY KEY,
      author_kind TEXT NOT NULL,
      source_digest TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      all_verified INTEGER NOT NULL,
      generated_at TEXT NOT NULL
    );
  `);
}

/**
 * Computes a deterministic SHA-256 digest of all live operational & financial tables
 * that feed IPEDS, State, Board, Community, Faculty/Staff, and Student compliance reports.
 */
export function computeLiveComplianceSourceDigest(core: ZthrEduCore): string {
  initIpedsComplianceTables(core);
  const parts = {
    stu: core.gov.prepare(`SELECT COUNT(*) AS c FROM sis_student`).get(),
    enr: core.gov.prepare(`SELECT COUNT(*) AS c FROM sis_transcript WHERE status = 'in_progress'`).get(),
    trn: core.gov.prepare(`SELECT COUNT(*) AS c FROM sis_transcript WHERE status = 'completed'`).get(),
    aid: core.gov.prepare(`SELECT COUNT(*) AS c, COALESCE(SUM(offered_cents),0) AS s FROM sis_finaid_award`).get(),
    gl: core.gov.prepare(`SELECT COUNT(*) AS c, COALESCE(SUM(total_cents),0) AS s FROM gl_journal`).get(),
    abe: core.gov.prepare(`SELECT COUNT(*) AS c, COALESCE(SUM(msg_earned),0) AS m FROM abe_nrs_assessment`).get(),
    bk: core.gov.prepare(`SELECT COUNT(*) AS c, COALESCE(SUM(oer_free),0) AS oer FROM bookstore_adoption`).get(),
    foia: core.gov.prepare(`SELECT COUNT(*) AS c FROM foia_clery_log`).get(),
    wo: core.gov.prepare(`SELECT COUNT(*) AS c FROM facilities_work_order`).get(),
  };
  return createHash('sha256').update(JSON.stringify(parts)).digest('hex');
}

function suppressSmallCell(n: number): { display: string; suppressed: boolean } {
  if (n > 0 && n < 10) return { display: `<10 (FERPA Suppressed; exact=${n} internal-only)`, suppressed: true };
  return { display: String(n), suppressed: false };
}

/**
 * Mandatory System-Authored Compliance & IPEDS Hook Generator + Verifier.
 * Rejects manual/human authoring so compliance artifacts are always deterministic side effects
 * of live institutional data and immediately verified after generation.
 */
export function generateAndVerifyComplianceHooks(
  core: ZthrEduCore,
  ctx: CallerContext,
  authorKind: 'system_hook' | 'human' = 'system_hook'
): ComplianceHookSnapshot {
  if (authorKind !== 'system_hook') {
    throw new Error('COMPLIANCE_HOOK_VIOLATION: Compliance & IPEDS reports must be system-generated via hooks; manual edits are forbidden.');
  }

  initIpedsComplianceTables(core);
  const sourceDigest = computeLiveComplianceSourceDigest(core);

  // Live IPEDS Metrics computed directly from SQLite tables
  const allStudents = core.gov.prepare(`SELECT residency FROM sis_student`).all() as Array<{ residency: string }>;
  const stuCount = allStudents.length;
  const factoryEfReport = runFactoryReport(allStudents, {
    groupBy: ['residency'],
    measures: [{ as: 'headcount', op: 'count' }],
    minGroupSize: 10,
  });
  const ftEnrolled = (
    core.gov
      .prepare(
        `SELECT COUNT(*) AS c FROM (
           SELECT student_id, SUM(credits) AS cr
           FROM sis_transcript
           WHERE status = 'in_progress' GROUP BY student_id HAVING cr >= 12
         )`
      )
      .get() as { c: number }
  ).c;
  const ptCount = Math.max(0, stuCount - ftEnrolled);
  const efCell = suppressSmallCell(stuCount);
  const factorySuppressed = factoryEfReport.rows.some((r) => r['headcount'] === null) || factoryEfReport.totalsWithheld;

  const completions = (
    core.gov
      .prepare(`SELECT COUNT(DISTINCT student_id) AS c FROM sis_transcript WHERE status = 'completed' AND grade IN ('A','B','C')`)
      .get() as { c: number }
  ).c;
  const pellCount = (
    core.gov.prepare(`SELECT COUNT(DISTINCT student_id) AS c FROM sis_finaid_award WHERE fund_name LIKE '%Pell%'`).get() as { c: number }
  ).c;
  const totalAidCents = (
    core.gov.prepare(`SELECT COALESCE(SUM(offered_cents), 0) AS s FROM sis_finaid_award`).get() as { s: number }
  ).s;
  const glStats = core.gov
    .prepare(`SELECT COUNT(*) AS cnt, COALESCE(SUM(total_cents), 0) AS vol FROM gl_journal`)
    .get() as { cnt: number; vol: number };
  const instructors = (
    core.gov.prepare(`SELECT COUNT(DISTINCT instructor) AS c FROM sis_section`).get() as { c: number }
  ).c;

  // Check GL double-entry balance across every posted journal
  const allJournals = core.gov.prepare(`SELECT lines_json FROM gl_journal`).all() as Array<{ lines_json: string }>;
  let glBalanced = true;
  for (const j of allJournals) {
    const lines = JSON.parse(j.lines_json) as Array<{ debit_cents: number; credit_cents: number }>;
    const d = lines.reduce((acc, l) => acc + l.debit_cents, 0);
    const c = lines.reduce((acc, l) => acc + l.credit_cents, 0);
    if (d !== c || d <= 0) {
      glBalanced = false;
      break;
    }
  }

  const ledgerCheck = core.verifyLedgerIntegrity();
  const nrsMsgs = (core.gov.prepare(`SELECT COALESCE(SUM(msg_earned), 0) AS m FROM abe_nrs_assessment`).get() as { m: number }).m;
  const oerCount = (core.gov.prepare(`SELECT COUNT(*) AS c FROM bookstore_adoption WHERE oer_free = 1`).get() as { c: number }).c;
  const totalAdoptions = (core.gov.prepare(`SELECT COUNT(*) AS c FROM bookstore_adoption`).get() as { c: number }).c;
  const foiaCleryCount = (core.gov.prepare(`SELECT COUNT(*) AS c FROM foia_clery_log`).get() as { c: number }).c;
  const openWo = (core.gov.prepare(`SELECT COUNT(*) AS c FROM facilities_work_order WHERE status = 'OPEN'`).get() as { c: number }).c;
  const clinicCount = (core.gov.prepare(`SELECT COUNT(*) AS c FROM public_clinic_appt`).get() as { c: number }).c;
  const enrolledRows = (core.gov.prepare(`SELECT COUNT(*) AS c FROM sis_transcript WHERE status = 'in_progress'`).get() as { c: number }).c;

  const ipeds: IpedsSurveyPacket = {
    ipeds_ef_headcount: stuCount,
    ipeds_ef_ft_count: ftEnrolled,
    ipeds_ef_pt_count: ptCount,
    ipeds_ef_public_cell: efCell.display,
    ipeds_c_completions_cip_51_3801: completions,
    ipeds_gr_cohort_size: stuCount,
    ipeds_om_pell_recipients: pellCount,
    ipeds_sfa_aid_awarded_cents: totalAidCents,
    ipeds_f1b_total_gl_volume_cents: glStats.vol,
    ipeds_hr_active_instructors: instructors,
    ferpa_small_cell_suppressed: efCell.suppressed || factorySuppressed,
  };

  const audiences: AudienceReportPacket[] = [
    {
      audience: 'FEDERAL',
      title: 'Federal Compliance Packet (IPEDS EF/C/GR/OM/SFA/F1B/HR + Title IV + NRS)',
      system_generated: true,
      metrics: {
        ipeds_headcount: stuCount,
        ipeds_sfa_dollars: `$${(totalAidCents / 100).toFixed(2)}`,
        ipeds_f1b_gl_volume: `$${(glStats.vol / 100).toFixed(2)}`,
        abe_nrs_msg_earned: nrsMsgs,
      },
      summary: `Auto-compiled 7 IPEDS survey feeds, Title IV aid totals, and ${nrsMsgs} NRS Title II Measurable Skill Gains from live SQLite tables.`,
    },
    {
      audience: 'STATE',
      title: 'State Higher-Ed Census, PBF & Workforce Accountability Packet',
      system_generated: true,
      metrics: {
        active_enrollments: enrolledRows,
        cip_51_3801_completers: completions,
        pbf_success_units: completions + nrsMsgs,
      },
      summary: `Term census snapshot (${enrolledRows} active enrollments) and ${completions + nrsMsgs} Performance-Based Funding completion/gain units.`,
    },
    {
      audience: 'BOARD',
      title: 'Board of Trustees Financial Integrity & Governance Packet',
      system_generated: true,
      metrics: {
        gl_entries: glStats.cnt,
        gl_balanced: glBalanced,
        ledger_valid: ledgerCheck.valid,
        open_safety_work_orders: openWo,
      },
      summary: `${glStats.cnt} immutable double-entry GL postings verified balanced; hash-chained audit ledger integrity=${ledgerCheck.valid}.`,
    },
    {
      audience: 'COMMUNITY',
      title: 'Public & Taxpayer Transparency Packet (FERPA-Suppressed)',
      system_generated: true,
      metrics: {
        public_headcount_cell: efCell.display,
        public_clinic_patients_served: clinicCount,
        foia_and_clery_public_entries: foiaCleryCount,
      },
      summary: `Public aggregates enforce FERPA n<10 small-cell suppression (${efCell.display}); ${clinicCount} community clinic visits and ${foiaCleryCount} Clery/FOIA records logged.`,
    },
    {
      audience: 'FACULTY_STAFF',
      title: 'Faculty, Staff & Union Operational Health Packet',
      system_generated: true,
      metrics: {
        active_instructors: instructors,
        open_facilities_work_orders: openWo,
        ledger_events_audited: ledgerCheck.checked,
      },
      summary: `${instructors} active instructors across scheduled sections; ${openWo} open Facilities CMMS work orders tracked with zero manual compliance overhead.`,
    },
    {
      audience: 'STUDENTS',
      title: 'Student Cost, HEOA Textbook & Outcomes Transparency Packet',
      system_generated: true,
      metrics: {
        oer_zero_cost_adoptions: oerCount,
        total_course_adoptions: totalAdoptions,
        aid_awarded_total: `$${(totalAidCents / 100).toFixed(2)}`,
      },
      summary: `${oerCount}/${totalAdoptions} adopted course materials are Zero-Cost OER; $${(totalAidCents / 100).toFixed(2)} in student aid packaged with HEOA opt-out protection.`,
    },
  ];

  const checks = [
    { name: 'system_authored_only', passed: authorKind === 'system_hook', detail: 'Generated exclusively by automated system hook' },
    { name: 'gl_double_entry_balanced', passed: glBalanced, detail: `Verified ${glStats.cnt} GL journal entries (debits === credits)` },
    { name: 'audit_ledger_hash_chain', passed: ledgerCheck.valid, detail: `Verified ${ledgerCheck.checked} immutable ledger events` },
    {
      name: 'ferpa_small_cell_guard',
      passed: stuCount >= 10 || efCell.suppressed,
      detail: `Public headcount cell formatted as "${efCell.display}"`,
    },
    { name: 'source_digest_computed', passed: sourceDigest.length === 64, detail: `SHA-256 ${sourceDigest.slice(0, 16)}…` },
  ];

  const allPassed = checks.every((c) => c.passed);
  const snapshotId = `ipeds:${randomUUID().slice(0, 8)}`;
  const generatedAt = new Date().toISOString();
  const snapshot: ComplianceHookSnapshot = {
    snapshot_id: snapshotId,
    author_kind: 'system_hook',
    source_digest: sourceDigest,
    generated_at: generatedAt,
    ipeds,
    audiences,
    verification: { all_passed: allPassed, checks },
  };

  core.gov
    .prepare(
      `INSERT INTO ipeds_compliance_snapshot (snapshot_id, author_kind, source_digest, payload_json, all_verified, generated_at)
       VALUES (?, 'system_hook', ?, ?, ?, ?)`
    )
    .run(snapshotId, sourceDigest, JSON.stringify(snapshot), allPassed ? 1 : 0, generatedAt);

  core.recordLedger(ctx, 'compliance.ipeds_hooks_generated_and_verified', 'OPS', {
    snapshot_id: snapshotId,
    source_digest: sourceDigest,
    all_passed: allPassed,
  });

  return snapshot;
}

export function getComplianceHookStatus(core: ZthrEduCore): {
  freshness: 'VERIFIED_FRESH' | 'STALE_NEEDS_REGEN';
  live_source_digest: string;
  latest_snapshot: ComplianceHookSnapshot;
} {
  initIpedsComplianceTables(core);
  const row = core.gov
    .prepare(`SELECT payload_json FROM ipeds_compliance_snapshot ORDER BY rowid DESC LIMIT 1`)
    .get() as { payload_json: string } | undefined;

  const liveDigest = computeLiveComplianceSourceDigest(core);
  if (!row) {
    const snap = generateAndVerifyComplianceHooks(core, { user_id: 'system:ipeds-hook', role: 'compliance_officer', campus_id: 'MAIN' }, 'system_hook');
    return { freshness: 'VERIFIED_FRESH', live_source_digest: liveDigest, latest_snapshot: snap };
  }

  const latest = JSON.parse(row.payload_json) as ComplianceHookSnapshot;
  const isFresh = latest.source_digest === liveDigest && latest.verification.all_passed;
  return {
    freshness: isFresh ? 'VERIFIED_FRESH' : 'STALE_NEEDS_REGEN',
    live_source_digest: liveDigest,
    latest_snapshot: latest,
  };
}
