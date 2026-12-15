import { computeKrippendorffAlpha } from './bench.ts';
import { generateCatalogFromCanon } from './canon.ts';
import type { ZthrEduCore } from './core.ts';

/**
 * ZTHR Pulse — Deterministic Side-Effect Statutory & Accreditor Reporting:
 * Emits State Board of Nursing / ACEN Accreditation Evidence Packet and IPEDS/Census summary
 * directly from live governing.db, ledger_entry, and working.db records.
 */
export function generateAccreditationAndStatutoryPacket(
  core: ZthrEduCore,
  sampleRatingsMatrix: readonly (readonly (number | null)[])[]
) {
  const catalog = generateCatalogFromCanon(core);
  const ledgerStatus = core.verifyLedgerIntegrity();
  const irr = computeKrippendorffAlpha(sampleRatingsMatrix);

  const studentCount = (core.gov.prepare(`SELECT COUNT(*) as c FROM student`).get() as { c: number }).c;
  const clinicalCleared = (
    core.gov
      .prepare(`SELECT COUNT(*) as c FROM hipaa_clinical_record WHERE immunization_verified = 1 AND background_check_passed = 1`)
      .get() as { c: number }
  ).c;
  const facilityCount = (core.gov.prepare(`SELECT COUNT(*) as c FROM facility_room`).get() as { c: number }).c;
  const actionPlans = (core.work.prepare(`SELECT COUNT(*) as c FROM action_plan`).get() as { c: number }).c;
  const escalatedPlans = (core.work.prepare(`SELECT COUNT(*) as c FROM action_plan WHERE escalated_to_human = 1`).get() as { c: number }).c;

  return {
    schema: 'zthr.edu.pulse.packet/1',
    generated_at: new Date().toISOString(),
    accreditation_targets: ['State Board of Nursing', 'ACEN', 'NCLEX-RN', 'Regional Institutional Accreditor'],
    canon_catalog_summary: {
      program: catalog.program,
      total_credits: catalog.total_credits,
      total_clinical_hours: catalog.total_clinical_hours,
      course_count: catalog.courses.length,
    },
    assessment_metrology_irr: irr,
    clinical_and_facilities: {
      enrolled_students: studentCount,
      clinically_cleared_count: clinicalCleared,
      typed_facilities_registered: facilityCount,
    },
    beacon_retention_ops: {
      active_action_plans: actionPlans,
      human_escalations: escalatedPlans,
      ai_handled_pct: actionPlans > 0 ? Number((((actionPlans - escalatedPlans) / actionPlans) * 100).toFixed(1)) : 100,
    },
    ledger_attestation: ledgerStatus,
  };
}
