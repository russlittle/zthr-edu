import assert from 'node:assert/strict';
import test from 'node:test';
import { createWorkOrder } from '../src/campus_aux_ops.ts';
import { generateAndVerifyComplianceHooks, getComplianceHookStatus } from '../src/ipeds_compliance_hooks.ts';
import { COMMITTEE_CTX, createSeededNursingCollege, FACULTY_CTX } from '../src/seed.ts';
import { listSupportResourcesWithMeta, upsertOrToggleSupportResource } from '../src/specialized_college_ops.ts';

test('IPEDS-HOOK-01: System-authored IPEDS & 6-audience compliance packets generate, verify, and detect source drift', () => {
  const core = createSeededNursingCollege();

  // Manual/human authoring must be rejected
  assert.throws(
    () => generateAndVerifyComplianceHooks(core, COMMITTEE_CTX, 'human'),
    /COMPLIANCE_HOOK_VIOLATION/
  );

  // Initial hook run generates and verifies all 5 checks + 6 audiences
  const snap = generateAndVerifyComplianceHooks(core, COMMITTEE_CTX, 'system_hook');
  assert.equal(snap.author_kind, 'system_hook');
  assert.equal(snap.verification.all_passed, true);
  assert.equal(snap.audiences.length, 6);
  assert.ok(snap.ipeds.ipeds_ef_headcount >= 4);
  assert.equal(snap.ipeds.ferpa_small_cell_suppressed, true);

  const fresh = getComplianceHookStatus(core);
  assert.equal(fresh.freshness, 'VERIFIED_FRESH');

  // Mutating operational state (opening a work order) marks compliance packet STALE until hook re-runs
  createWorkOrder(core, FACULTY_CTX, {
    campus_id: 'MAIN',
    room_id: 'rm-main-sim1',
    asset_tag: 'AED-01',
    priority: 'HIGH',
    summary: 'Battery replacement check',
  });
  const stale = getComplianceHookStatus(core);
  assert.equal(stale.freshness, 'STALE_NEEDS_REGEN');

  // Re-running hook restores VERIFIED_FRESH
  generateAndVerifyComplianceHooks(core, COMMITTEE_CTX, 'system_hook');
  const refreshed = getComplianceHookStatus(core);
  assert.equal(refreshed.freshness, 'VERIFIED_FRESH');
});

test('RESOURCE-ADMIN-01: Guide to Resources includes College & Community programs and supports admin pause/activate', () => {
  const core = createSeededNursingCollege();
  const initial = listSupportResourcesWithMeta(core) as Array<{ resource_id: string; provider_type: string; active: number }>;
  assert.ok(initial.some((r) => r.provider_type === 'COLLEGE_OPERATED'));
  assert.ok(initial.some((r) => r.provider_type === 'COMMUNITY_PARTNER'));

  const added = upsertOrToggleSupportResource(core, COMMITTEE_CTX, {
    name: 'County Legal Aid Eviction Prevention',
    provider_type: 'COMMUNITY_PARTNER',
    college_administered: false,
    barrier_tags: ['housing', 'legal'],
  });
  assert.equal(added.active, true);
  assert.equal(added.college_administered, false);

  const paused = upsertOrToggleSupportResource(core, COMMITTEE_CTX, {
    resource_id: added.resource_id,
    toggle_active: true,
  });
  assert.equal(paused.active, false);
});
