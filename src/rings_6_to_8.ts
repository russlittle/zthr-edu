import type { ZthrEduCore } from './core.ts';

// Ring 6 — ZTHR Observatory: Privacy-Preserving Federated Barrier-Intervention Telemetry (Zero PII)
export function aggregateObservatoryTelemetry(core: ZthrEduCore) {
  const rows = core.work.prepare(`SELECT barrier, status, escalated_to_human FROM action_plan`).all() as {
    barrier: string;
    status: string;
    escalated_to_human: number;
  }[];

  const byBarrier: Record<string, { total: number; ai_resolved_or_active: number; human_escalated: number }> = {};
  for (const r of rows) {
    const key = r.barrier.toLowerCase().trim() || 'unspecified';
    const cur = byBarrier[key] ?? { total: 0, ai_resolved_or_active: 0, human_escalated: 0 };
    cur.total += 1;
    if (r.escalated_to_human === 1) cur.human_escalated += 1;
    else cur.ai_resolved_or_active += 1;
    byBarrier[key] = cur;
  }

  return {
    schema: 'zthr.edu.observatory/1',
    pii_stripped: true,
    total_interventions: rows.length,
    barrier_breakdown: byBarrier,
  };
}

// Ring 7 — ZTHR Twin: Read-Only Institutional Policy & Capacity Simulation Twin
export function simulatePolicyTwin(
  core: ZthrEduCore,
  args: { additional_evening_sim_sections: number; seats_per_section: number; microgrant_budget_cents: number; avg_grant_cents: number }
) {
  const currentSimSeats = (
    core.gov.prepare(`SELECT COALESCE(SUM(station_capacity), 0) as s FROM facility_room WHERE room_type = 'SIM_LAB'`).get() as { s: number }
  ).s;
  const addedSeats = args.additional_evening_sim_sections * args.seats_per_section;
  const studentsHelpedByGrants = args.avg_grant_cents > 0 ? Math.floor(args.microgrant_budget_cents / args.avg_grant_cents) : 0;

  return {
    schema: 'zthr.edu.twin/1',
    mutated_live_store: false,
    baseline_sim_seats: currentSimSeats,
    projected_sim_seats: currentSimSeats + addedSeats,
    projected_capacity_gain_pct: currentSimSeats > 0 ? Number(((addedSeats / currentSimSeats) * 100).toFixed(1)) : 0,
    estimated_retention_microgrants_funded: studentsHelpedByGrants,
  };
}

// Ring 8 — ZTHR Civic: Cross-Sector Public-Infrastructure Referral Envelope
export interface CivicReferralEnvelope {
  readonly schema: 'zthr.edu.civic.referral/1';
  readonly source_sector: 'community_college';
  readonly target_sector: 'workforce_board' | 'human_services' | 'k12_district' | 'public_health';
  readonly barrier_category: string;
  readonly consent_verified: boolean;
  readonly status: 'dispatched' | 'blocked_missing_consent';
}

export function dispatchCivicReferral(args: {
  target_sector: CivicReferralEnvelope['target_sector'];
  barrier_category: string;
  student_consent_signed: boolean;
}): CivicReferralEnvelope {
  return {
    schema: 'zthr.edu.civic.referral/1',
    source_sector: 'community_college',
    target_sector: args.target_sector,
    barrier_category: args.barrier_category,
    consent_verified: args.student_consent_signed,
    status: args.student_consent_signed ? 'dispatched' : 'blocked_missing_consent',
  };
}
