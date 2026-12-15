import { createHash } from 'node:crypto';
import type { ZthrEduCore } from './core.ts';

export interface BlockContractHook {
  readonly block_id: string;
  readonly source_spec: string;
  readonly source_hash: string;
  readonly generated_docs_md: string;
  readonly generated_training_md: string;
  readonly docs_source_hash: string;
  readonly training_source_hash: string;
}

function sha(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

/**
 * Mandatory Block-to-Block Documentation & Training Hook:
 * - No human manual edits permitted (author_type === 'human' -> 403).
 * - Docs & Training must be generated directly from source_spec; freshness test FAILS if source changes without regeneration.
 */
export function generateHookedDocsAndTraining(
  blockId: string,
  sourceSpec: string,
  authorType: 'generator' | 'human'
): BlockContractHook {
  if (authorType === 'human') {
    throw new Error(`403 FORBIDDEN: Manual human edits to docs/training for ${blockId} are prohibited; regenerate from block contract.`);
  }
  const sourceHash = sha(sourceSpec);
  return {
    block_id: blockId,
    source_spec: sourceSpec,
    source_hash: sourceHash,
    generated_docs_md: `# ${blockId} Reference\n\n- Contract Hash: \`${sourceHash.slice(0, 12)}\`\n- Spec: ${sourceSpec}\n`,
    generated_training_md: `# ${blockId} Staff & Faculty Training\n\n- Verified Hash: \`${sourceHash.slice(0, 12)}\`\n- Checklist: Follow ${sourceSpec}\n`,
    docs_source_hash: sourceHash,
    training_source_hash: sourceHash,
  };
}

export function verifyHookFreshness(hook: BlockContractHook, currentSourceSpec: string): { fresh: boolean; reason: string } {
  const currentHash = sha(currentSourceSpec);
  if (hook.docs_source_hash !== currentHash || hook.training_source_hash !== currentHash) {
    return {
      fresh: false,
      reason: `STALE HOOK FAILURE: ${hook.block_id} source changed (${currentHash.slice(0, 12)}), but generated docs/training still point to ${hook.docs_source_hash.slice(0, 12)}.`,
    };
  }
  return { fresh: true, reason: `Fresh: docs and training match ${currentHash.slice(0, 12)}.` };
}

/**
 * Flow Process Mining: detects repeated manual working_event sequences and proposes an automated Flow rule.
 */
export function detectRepeatedProcesses(core: ZthrEduCore, minOccurrences = 3): { event_type: string; count: number; proposal: string }[] {
  const rows = core.work
    .prepare(`SELECT event_type, COUNT(*) as c FROM working_event GROUP BY event_type HAVING c >= ? ORDER BY c DESC`)
    .all(minOccurrences) as { event_type: string; c: number }[];
  return rows.map((r) => ({
    event_type: r.event_type,
    count: r.c,
    proposal: `Flow Automation Proposal: ${r.event_type} occurred ${r.c} times; promote to deterministic Flow trigger + Outbox handler.`,
  }));
}

/**
 * Native Git & Gate Unsticking Diagnosis (Track + Flow):
 * Identifies why a branch/build is stuck and returns deterministic auto-remediation steps.
 */
export function diagnoseStuckGitWork(args: {
  branch: string;
  failing_check: 'stale_docs' | 'unbalanced_gl' | 'missing_prereq' | 'tier2_human_quorum';
}): { auto_fixable: boolean; action: string; command_or_next_step: string } {
  if (args.failing_check === 'stale_docs') {
    return { auto_fixable: true, action: 'REGENERATE_HOOKED_DOCS', command_or_next_step: 'Regenerate docs & training from block source and commit.' };
  }
  if (args.failing_check === 'unbalanced_gl') {
    return { auto_fixable: true, action: 'REJECT_AND_RECOMPUTE_JOURNAL', command_or_next_step: 'Re-run postDoubleEntry with balanced debit/credit lines.' };
  }
  if (args.failing_check === 'missing_prereq') {
    return { auto_fixable: true, action: 'INSERT_COREQ_PATHWAY', command_or_next_step: 'Auto-insert missing prerequisite/corequisite in Pathway.' };
  }
  return {
    auto_fixable: false,
    action: 'ROUTE_TO_HUMAN_QUORUM',
    command_or_next_step: `Branch ${args.branch} requires human_principal + multi_family Tier-2 sign-off.`,
  };
}
