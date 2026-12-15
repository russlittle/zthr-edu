import assert from 'node:assert/strict';
import { test } from 'node:test';
import { measureCollegeHealth } from '../src/measure.ts';
import { createSeededNursingCollege } from '../src/seed.ts';

test('MEASURE-01: Live College Metrology Scorecard measures balanced GL, valid ledger, unified enrollments & 17-persona Intent Lock', () => {
  const core = createSeededNursingCollege();
  const m = measureCollegeHealth(core, [
    [4, 4, 4],
    [3, 3, 3],
    [2, 2, 2],
    [4, 3, 4],
  ]);

  assert.equal(m.ledger.valid, true);
  assert.ok(m.ledger.count > 0);
  assert.equal(m.double_entry_gl.balanced, true);
  assert.equal(m.double_entry_gl.total_debits_cents, m.double_entry_gl.total_credits_cents);
  assert.ok(m.double_entry_gl.total_debits_cents > 0);
  assert.equal(m.enrollments.total, 2);
  assert.equal(m.intent_lock.locked, true);
  assert.equal(m.intent_lock.persona_count, 17);
  assert.equal(m.intent_lock.registered_intent_count, 17);
  assert.ok(m.metrology_irr.alpha >= 0.8);
});
