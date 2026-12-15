import type { ZthrEduCore } from './core.ts';
import { getCampusAuxSnapshot } from './campus_aux_ops.ts';
import { getSystemDocsTrainingStatus } from './docs_training_engine.ts';
import { computeGasbFundTrialBalance } from './finaid_gasb_ext.ts';
import { getComplianceHookStatus } from './ipeds_compliance_hooks.ts';
import { getSisStudentRecord } from './sis_engine.ts';

export interface UnifiedCollegeSpineSnapshot {
  readonly student: {
    readonly student_id: string;
    readonly full_name: string;
    readonly banner_id: string;
    readonly program_code: string;
    readonly residency: string;
    readonly sap_status: string;
    readonly enrolled_credits: number;
    readonly bursar_balance_cents: number;
    readonly active_holds: number;
  };
  readonly finance_spine: {
    readonly gl_journals: number;
    readonly gl_balanced: boolean;
  };
  readonly operations_spine: {
    readonly open_work_orders: number;
    readonly textbook_adoptions: number;
    readonly active_library_loans: number;
  };
  readonly governance_and_hooks: {
    readonly ledger_valid: boolean;
    readonly ipeds_freshness: 'VERIFIED_FRESH' | 'STALE_NEEDS_REGEN';
    readonly docs_freshness: 'VERIFIED_FRESH' | 'STALE_NEEDS_REGEN';
  };
}

/**
 * Single Unified Community College Domain Spine:
 * Joins Student Identity/Enrollment, Subledger/GASB GL, Campus Aux Operations,
 * Hash-Chained Ledger, IPEDS Hooks, and System-Generated Docs/Training into one coherent state graph.
 */
export function getUnifiedCollegeSpineSnapshot(core: ZthrEduCore, studentId = 'stu:1001'): UnifiedCollegeSpineSnapshot {
  const rec = getSisStudentRecord(core, studentId);
  const enrolledCredits = rec.transcript
    .filter((t) => t.status === 'in_progress')
    .reduce((acc, t) => acc + t.credits, 0);

  const tb = computeGasbFundTrialBalance(core);
  let debits = 0;
  let credits = 0;
  for (const f of Object.values(tb.funds)) {
    debits += f.debits_cents;
    credits += f.credits_cents;
  }

  const aux = getCampusAuxSnapshot(core);
  const openWo = (aux.workOrders as Array<{ status: string }>).filter((w) => w.status === 'OPEN').length;
  const activeLoans = (aux.libraryLoans as Array<{ status: string }>).filter((l) => l.status === 'CHECKED_OUT').length;

  const ledger = core.verifyLedgerIntegrity();
  const ipeds = getComplianceHookStatus(core);
  const docs = getSystemDocsTrainingStatus(core);

  return {
    student: {
      student_id: rec.student.student_id,
      full_name: rec.student.full_name,
      banner_id: rec.student.banner_id,
      program_code: rec.student.program_code,
      residency: rec.student.residency,
      sap_status: rec.student.sap_status,
      enrolled_credits: enrolledCredits,
      bursar_balance_cents: rec.bursar.balance_cents,
      active_holds: (JSON.parse(rec.student.holds_json || '[]') as unknown[]).length,
    },
    finance_spine: {
      gl_journals: tb.total_journals,
      gl_balanced: debits === credits && debits > 0,
    },
    operations_spine: {
      open_work_orders: openWo,
      textbook_adoptions: aux.adoptions.length,
      active_library_loans: activeLoans,
    },
    governance_and_hooks: {
      ledger_valid: ledger.valid,
      ipeds_freshness: ipeds.freshness,
      docs_freshness: docs.freshness,
    },
  };
}
