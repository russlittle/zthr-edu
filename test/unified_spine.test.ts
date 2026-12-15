import assert from 'node:assert/strict';
import test from 'node:test';
import { createSeededNursingCollege } from '../src/seed.ts';
import { getUnifiedCollegeSpineSnapshot } from '../src/spine.ts';

test('SPINE-01: Unified College Domain Spine joins Student, Finance GL, Campus Aux, IPEDS & Docs Freshness', () => {
  const core = createSeededNursingCollege();
  const spine = getUnifiedCollegeSpineSnapshot(core, 'stu:1001');

  assert.equal(spine.student.student_id, 'stu:1001');
  assert.ok(spine.student.enrolled_credits >= 4);
  assert.equal(spine.finance_spine.gl_balanced, true);
  assert.ok(spine.operations_spine.textbook_adoptions >= 2);
  assert.equal(spine.governance_and_hooks.ledger_valid, true);
  assert.equal(spine.governance_and_hooks.ipeds_freshness, 'VERIFIED_FRESH');
  assert.equal(spine.governance_and_hooks.docs_freshness, 'VERIFIED_FRESH');
});
