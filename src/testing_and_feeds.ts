import { randomUUID } from 'node:crypto';
import { integer, text } from '../blocks/validate/index.ts';
import type { CallerContext, ZthrEduCore } from './core.ts';

export type ExamFamily = 'ACCUPLACER' | 'ACT' | 'SAT' | 'AP' | 'CLEP' | 'TEAS' | 'GED' | 'TOEFL';

const EXAM_RULES: Record<ExamFamily, { min: number; max: number; cut: number; cplEligible: boolean; defaultEquiv: string }> = {
  ACCUPLACER: { min: 200, max: 300, cut: 250, cplEligible: false, defaultEquiv: 'MTH-150 / ENG-101 Placement' },
  ACT: { min: 1, max: 36, cut: 22, cplEligible: false, defaultEquiv: 'College-Ready Math/Eng Placement' },
  SAT: { min: 400, max: 1600, cut: 1100, cplEligible: false, defaultEquiv: 'College-Ready Math/Eng Placement' },
  AP: { min: 1, max: 5, cut: 3, cplEligible: true, defaultEquiv: '3 Cr Exam Credit (GEN-101)' },
  CLEP: { min: 20, max: 80, cut: 50, cplEligible: true, defaultEquiv: '3 Cr CLEP Equivalency' },
  TEAS: { min: 0, max: 100, cut: 75, cplEligible: false, defaultEquiv: 'Selective Nursing Eligible' },
  GED: { min: 100, max: 200, cut: 165, cplEligible: false, defaultEquiv: 'College-Ready HSE Placement' },
  TOEFL: { min: 0, max: 120, cut: 79, cplEligible: false, defaultEquiv: 'Direct ENG-101 (No ESL Hold)' },
};

export function initTestingAndFeedsTables(core: ZthrEduCore): void {
  core.gov.exec(`
    CREATE TABLE IF NOT EXISTS testing_score_record (
      score_id            TEXT PRIMARY KEY,
      student_id          TEXT NOT NULL,
      exam_family         TEXT NOT NULL,
      subtest             TEXT NOT NULL,
      score_value         INTEGER NOT NULL,
      verification_status TEXT NOT NULL CHECK (verification_status IN ('OFFICIAL_FEED','SELF_REPORTED','PROCTORED_LOCAL')),
      placement_result    TEXT NOT NULL,
      cpl_credit_posted   INTEGER NOT NULL DEFAULT 0,
      recorded_at         TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS external_feed_connector (
      connector_id        TEXT PRIMARY KEY,
      provider_name       TEXT NOT NULL,
      domain_area         TEXT NOT NULL,
      protocol            TEXT NOT NULL,
      direction           TEXT NOT NULL,
      cadence             TEXT NOT NULL,
      privacy_guard       TEXT NOT NULL,
      secret_rotation_ok  INTEGER NOT NULL DEFAULT 1,
      records_synced      INTEGER NOT NULL DEFAULT 0,
      last_sync_at        TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS external_feed_quarantine (
      quarantine_id       TEXT PRIMARY KEY,
      connector_id        TEXT NOT NULL,
      external_ref        TEXT NOT NULL,
      reason              TEXT NOT NULL,
      payload_summary     TEXT NOT NULL,
      status              TEXT NOT NULL DEFAULT 'QUARANTINED',
      created_at          TEXT NOT NULL
    );
  `);

  const now = new Date().toISOString();
  const connectors: Array<[string, string, string, string, string, string, string, number]> = [
    ['feed:ipeds', 'NCES IPEDS Data Center & Urban API', 'Statutory Reporting & Benchmarking', 'REST / RFC4180 CSV', 'BIDIRECTIONAL', 'Census + Annual', 'FERPA Small-Cell Suppression (<10 masked)', 42],
    ['feed:fsa-cod', 'U.S. Dept. of Ed FSA COD & NSLDS / ISIR', 'Title IV Pell, Direct Loans & LEU', 'PESC XML / SAIG', 'BIDIRECTIONAL', 'Daily Batch', 'SSN/SAI Encrypted + SAP 3-Check Gate', 128],
    ['feed:sevis', 'DHS SEVIS RTI / Batch Exchange', 'F-1 International Visa Compliance', 'SOAP / XML', 'BIDIRECTIONAL', 'Term + 15d Drop', '3-Credit Online Cap Enforcement', 19],
    ['feed:va-once', 'VA Enrollment Manager (GI Bill SCO)', 'Veteran Ch. 33 / Ch. 31 Certification', 'REST / Batch', 'OUTBOUND', 'Add/Drop + Census', 'Minimum-Necessary Credit & Tuition', 31],
    ['feed:collegeboard', 'College Board Score Feed (SAT / AP / CLEP)', 'National Testing & Exam Credit', 'SFTP / JSON', 'INBOUND', 'Weekly + On-Demand', 'Official Feed Required for CPL Credit', 84],
    ['feed:act', 'ACT National Score Exchange', 'Admissions & Placement Testing', 'PESC XML / SFTP', 'INBOUND', 'Weekly', 'Cut-Score Range Validated (1-36)', 63],
    ['feed:nsc-parchment', 'National Student Clearinghouse & Parchment', 'Transcripts, Enrollment & DegreeVerify', 'PESC XML / REST', 'BIDIRECTIONAL', 'Monthly + Census', 'FERPA Directory Opt-Out Masked', 215],
    ['feed:bls-onet', 'BLS / O*NET & State Labor Market API', 'Workforce Wages & FVT/GE Earnings', 'REST / JSON', 'INBOUND', 'Quarterly', 'Public Aggregate CIP/SOC Crosswalk', 50],
    ['feed:sam-irs', 'SAM.gov Exclusion & IRS TIN/W-9 Check', 'Purchasing & AP Fraud Prevention', 'REST / JSON', 'OUTBOUND', 'Pre-PO / Pre-AP', 'Blocks Debarred Vendors Automatically', 27],
    ['feed:county-gis', 'County Auditor Tax-District GIS API', 'In-District Tuition Residency', 'REST / GeoJSON', 'INBOUND', 'Admissions', 'Parcel-Only Verification (No Tax Return)', 48],
  ];
  const insConn = core.gov.prepare(
    `INSERT OR IGNORE INTO external_feed_connector (connector_id, provider_name, domain_area, protocol, direction, cadence, privacy_guard, records_synced, last_sync_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const c of connectors) insConn.run(...c, now);

  core.gov
    .prepare(
      `INSERT OR IGNORE INTO external_feed_quarantine (quarantine_id, connector_id, external_ref, reason, payload_summary, status, created_at)
       VALUES (?, ?, ?, ?, ?, 'QUARANTINED', ?)`
    )
    .run(
      'quar:cb-9941',
      'feed:collegeboard',
      'CB-AP-2026-9941',
      'Fuzzy DOB match (applicant missing Banner ID) — held before transcript posting',
      'AP Biology Score=4 · Candidate: Maya Lin (DOB mismatch 1 day)',
      now
    );
}

export function recordTestScore(
  core: ZthrEduCore,
  ctx: CallerContext,
  args: {
    student_id: string;
    exam_family: ExamFamily;
    subtest: string;
    score_value: number;
    verification_status: 'OFFICIAL_FEED' | 'SELF_REPORTED' | 'PROCTORED_LOCAL';
    post_cpl_credit?: boolean;
  }
) {
  initTestingAndFeedsTables(core);
  const rule = EXAM_RULES[args.exam_family];
  if (!rule) throw new Error(`Unsupported exam_family: ${args.exam_family}`);

  const subCheck = text({ min: 1, max: 80, trim: true }).check(args.subtest, 'subtest');
  if (!subCheck.ok) throw new Error('Subtest name is required');

  const scoreCheck = integer({ min: rule.min, max: rule.max }).check(args.score_value, 'score_value');
  if (!scoreCheck.ok) {
    throw new Error(`INVALID_TEST_SCORE: ${args.exam_family} score must be between ${rule.min} and ${rule.max}`);
  }

  let effectiveCut = rule.cut;
  let effectiveEquiv = rule.defaultEquiv;
  try {
    const adminRule = core.gov
      .prepare(`SELECT cut_score, equivalency_txt FROM admin_cut_score_rule WHERE exam_family = ?`)
      .get(args.exam_family) as { cut_score: number; equivalency_txt: string } | undefined;
    if (adminRule) {
      effectiveCut = adminRule.cut_score;
      effectiveEquiv = adminRule.equivalency_txt;
    }
  } catch {
    // admin_cut_score_rule may not be initialized yet if called standalone
  }

  const meetsCut = scoreCheck.value >= effectiveCut;
  if (args.post_cpl_credit) {
    if (args.verification_status !== 'OFFICIAL_FEED') {
      throw new Error('TEST_CREDIT_REQUIRES_OFFICIAL_FEED: Self-reported or provisional scores cannot post transcript exam credit');
    }
    if (!rule.cplEligible || !meetsCut) {
      throw new Error(`TEST_CREDIT_INELIGIBLE: ${args.exam_family} score ${scoreCheck.value} does not qualify for exam credit (cut=${effectiveCut})`);
    }
  }

  const placementResult = meetsCut
    ? `${effectiveEquiv}${args.verification_status === 'SELF_REPORTED' ? ' (Provisional)' : ''}`
    : `Developmental / Prerequisite Support Recommended (score ${scoreCheck.value} < ${effectiveCut})`;

  const scoreId = `tst:${randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  core.gov
    .prepare(
      `INSERT INTO testing_score_record (score_id, student_id, exam_family, subtest, score_value, verification_status, placement_result, cpl_credit_posted, recorded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      scoreId,
      args.student_id,
      args.exam_family,
      subCheck.value,
      scoreCheck.value,
      args.verification_status,
      placementResult,
      args.post_cpl_credit ? 1 : 0,
      now
    );

  core.recordLedger(ctx, 'testing.score_recorded', 'FERPA', {
    score_id: scoreId,
    student_id: args.student_id,
    exam_family: args.exam_family,
    score_value: scoreCheck.value,
    cpl_credit_posted: Boolean(args.post_cpl_credit),
  });

  return {
    score_id: scoreId,
    student_id: args.student_id,
    exam_family: args.exam_family,
    subtest: subCheck.value,
    score_value: scoreCheck.value,
    verification_status: args.verification_status,
    placement_result: placementResult,
    cpl_credit_posted: Boolean(args.post_cpl_credit),
  };
}

export function syncExternalFeed(core: ZthrEduCore, ctx: CallerContext, connectorId: string) {
  initTestingAndFeedsTables(core);
  const conn = core.gov
    .prepare(`SELECT * FROM external_feed_connector WHERE connector_id = ?`)
    .get(connectorId) as { connector_id: string; provider_name: string; records_synced: number } | undefined;
  if (!conn) throw new Error(`External feed connector ${connectorId} not found`);

  const now = new Date().toISOString();
  const nextSynced = conn.records_synced + 1;
  core.gov
    .prepare(`UPDATE external_feed_connector SET records_synced = ?, last_sync_at = ? WHERE connector_id = ?`)
    .run(nextSynced, now, connectorId);

  core.recordLedger(ctx, 'feeds.connector_synced', 'OPS', { connector_id: connectorId, records_synced: nextSynced });
  return { connector_id: connectorId, provider_name: conn.provider_name, records_synced: nextSynced, last_sync_at: now };
}

export function resolveQuarantinedFeedRecord(
  core: ZthrEduCore,
  ctx: CallerContext,
  quarantineId: string,
  action: 'RESOLVED_POSTED' | 'REJECTED_INVALID'
) {
  initTestingAndFeedsTables(core);
  const q = core.gov
    .prepare(`SELECT quarantine_id FROM external_feed_quarantine WHERE quarantine_id = ?`)
    .get(quarantineId) as { quarantine_id: string } | undefined;
  if (!q) throw new Error(`Quarantine record ${quarantineId} not found`);

  core.gov.prepare(`UPDATE external_feed_quarantine SET status = ? WHERE quarantine_id = ?`).run(action, quarantineId);
  core.recordLedger(ctx, 'feeds.quarantine_resolved', 'OPS', { quarantine_id: quarantineId, status: action });
  return { quarantine_id: quarantineId, status: action };
}

export function getTestingAndFeedsSnapshot(core: ZthrEduCore) {
  initTestingAndFeedsTables(core);
  return {
    schema: 'zthr.edu.testing_and_feeds/1',
    testScores: core.gov.prepare(`SELECT * FROM testing_score_record ORDER BY recorded_at DESC LIMIT 50`).all(),
    connectors: core.gov.prepare(`SELECT * FROM external_feed_connector ORDER BY domain_area, provider_name`).all(),
    quarantine: core.gov.prepare(`SELECT * FROM external_feed_quarantine ORDER BY created_at DESC LIMIT 25`).all(),
    management_controls: [
      'API Credential Vault & Secret Rotation Tracking (Zero Client Exposure)',
      'Inbound Schema & Cut-Score Drift Quarantine (Zero Silent Corruption)',
      'Outbound FERPA Small-Cell Suppression & Minimum-Necessary Contracts',
      'Immutable Audit Ledger Provenance on Every Score & Feed Sync',
    ],
  };
}
