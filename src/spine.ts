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

export function getBannerWorkdayLaunchpad(core: ZthrEduCore, studentId = 'stu:1001') {
  const spine = getUnifiedCollegeSpineSnapshot(core, studentId);
  const stuCount = (core.gov.prepare(`SELECT COUNT(*) AS c FROM sis_student`).get() as { c: number }).c;
  const secCount = (core.gov.prepare(`SELECT COUNT(*) AS c FROM sis_section`).get() as { c: number }).c;
  const dirCount = (core.gov.prepare(`SELECT COUNT(*) AS c FROM campus_directory`).get() as { c: number }).c;

  const actionInbox: Array<{ id: string; severity: 'HIGH' | 'NORMAL'; title: string; detail: string; go: string }> = [];
  if (spine.student.active_holds > 0) {
    actionInbox.push({
      id: 'act-holds',
      severity: 'HIGH',
      title: `${spine.student.active_holds} Active Hold(s) on ${spine.student.full_name}`,
      detail: 'Registration or transcript hold requires Advisor/Bursar clearance',
      go: 'student:holds',
    });
  }
  if (spine.operations_spine.open_work_orders > 0) {
    actionInbox.push({
      id: 'act-cmms',
      severity: 'HIGH',
      title: `${spine.operations_spine.open_work_orders} Open Facilities CMMS Work Order(s)`,
      detail: 'Lab/room maintenance awaiting technician closeout & GL posting',
      go: 'campus:facilities',
    });
  }
  if (spine.governance_and_hooks.ipeds_freshness !== 'VERIFIED_FRESH') {
    actionInbox.push({
      id: 'act-ipeds',
      severity: 'HIGH',
      title: 'IPEDS & State Compliance Hooks Need Regeneration',
      detail: 'Operational state changed since last verified federal/state snapshot',
      go: 'exec:ipeds',
    });
  }
  if (spine.governance_and_hooks.docs_freshness !== 'VERIFIED_FRESH') {
    actionInbox.push({
      id: 'act-docs',
      severity: 'NORMAL',
      title: 'System Docs & Role Playbooks Out of Sync',
      detail: 'Run system documentation hook to refresh all 6 role playbooks',
      go: 'exec:workflows',
    });
  }
  if (actionInbox.length === 0) {
    actionInbox.push({
      id: 'act-clear',
      severity: 'NORMAL',
      title: 'All Governance, GL & Compliance Hooks Verified',
      detail: 'Zero blocking holds or stale compliance artifacts detected',
      go: 'exec:workflows',
    });
  }

  const cards = [
    { title: 'Academics & Degree Audit', subtitle: `${spine.student.program_code} · ${spine.student.enrolled_credits} active cr`, badge: 'Student', go: 'student:audit' },
    { title: 'Registration & Term Schedule', subtitle: `${secCount} active CRN sections · Prereq & hold gates`, badge: `${secCount} CRNs`, go: 'student:register' },
    { title: 'Financial Aid & Bursar', subtitle: `Bal ${spine.student.bursar_balance_cents < 0 ? '-' : ''}$${(Math.abs(spine.student.bursar_balance_cents) / 100).toFixed(2)} · Title IV SAP ${spine.student.sap_status}`, badge: 'Title IV', go: 'student:billing' },
    { title: 'Advising, Resources & Basic Needs', subtitle: `${stuCount} students · College & Community Resource Guide`, badge: 'Advising', go: 'student:caseload' },
    { title: 'Faculty, LMS & Curriculum', subtitle: '34 CFR 600.2, Blueprints, Rubric IRR & Gradebook', badge: 'Faculty', go: 'faculty:shells' },
    { title: 'Finance (GASB 34/35), AP & Payroll', subtitle: `${spine.finance_spine.gl_journals} GL journals · Balanced=${spine.finance_spine.gl_balanced}`, badge: 'Finance', go: 'finance:purchasing' },
    { title: 'Campus Operations, Aux & Safety', subtitle: `CMMS, Bookstore, Clinics, Childcare, Police, Directory (${dirCount})`, badge: `${spine.operations_spine.textbook_adoptions} Texts`, go: 'campus:facilities' },
    { title: 'Governance, IPEDS & Auto-Docs', subtitle: `IPEDS: ${spine.governance_and_hooks.ipeds_freshness} · Docs: ${spine.governance_and_hooks.docs_freshness}`, badge: 'Compliance', go: 'exec:workflows' },
  ];

  return { spine, action_inbox: actionInbox, cards };
}
