import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

const receiptPath = new URL('../.zthr-factory-receipt.json', import.meta.url);
if (!existsSync(receiptPath)) {
  console.error('FOREMAN_GATE_ERROR: Missing .zthr-factory-receipt.json. Run zthr-factory AutonomousCoordinator.issueForemanBuildReceipt first.');
  process.exit(1);
}

const r = JSON.parse(readFileSync(receiptPath, 'utf8'));
const base = {
  foreman: r.foreman,
  cycle_id: r.cycle_id,
  store_hash: r.store_hash,
  spec_id: r.spec_id,
  target_repo: r.target_repo,
  issued_at: r.issued_at,
};
const expected = createHash('sha256').update(JSON.stringify(base)).digest('hex');
if (r.foreman !== 'AutonomousCoordinator' || !r.cycle_id || !r.spec_id || r.receipt_sha256 !== expected) {
  console.error('FOREMAN_GATE_ERROR: Invalid or tampered .zthr-factory-receipt.json');
  process.exit(1);
}
console.log(`Foreman Receipt Verified: ${r.spec_id} (cycle=${r.cycle_id}, sha=${r.receipt_sha256.slice(0, 12)})`);

// Verify bit-for-bit parity of synced Factory blocks when zthr-factory is present alongside zthr-edu
const factoryBlocksRoot = 'C:/Users/19374/Desktop/Source/zthr-factory/intent/blocks';
if (existsSync(factoryBlocksRoot)) {
  for (const b of ['money', 'audit', 'rbac', 'validate', 'reports', 'jobs', 'tabular', 'booking', 'time', 'workflow', 'service', 'outbox', 'notify', 'leases', 'vault']) {
    const fHash = createHash('sha256').update(readFileSync(`${factoryBlocksRoot}/${b}/index.ts`)).digest('hex');
    const eHash = createHash('sha256').update(readFileSync(new URL(`../blocks/${b}/index.ts`, import.meta.url))).digest('hex');
    if (fHash !== eHash) {
      console.error(`FOREMAN_GATE_ERROR: blocks/${b}/index.ts drifted from zthr-factory/intent/blocks/${b}/index.ts`);
      process.exit(1);
    }
  }
  console.log('Factory Block Parity Verified: 15/15 blocks bit-for-bit identical to zthr-factory');
}
