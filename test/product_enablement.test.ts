import assert from 'node:assert/strict';
import test from 'node:test';
import { getPlatformGlassBoxSnapshot, recordAdoptionProgress } from '../src/product_enablement.ts';
import { COMMITTEE_CTX, createSeededNursingCollege } from '../src/seed.ts';

test('ENABLEMENT-01: Glass Box snapshot provides value story, 3 guided demos (what/how/why), story feed & adoption progression', () => {
  const core = createSeededNursingCollege(':memory:');
  try {
    const snap1 = getPlatformGlassBoxSnapshot(core);
    assert.equal(snap1.schema, 'zthr.edu.glass_box/1');
    assert.equal(snap1.guided_demos.length, 3);
    for (const d of snap1.guided_demos) {
      assert.ok(d.what.length > 10 && d.how.includes('->') && d.why.length > 10);
    }
    assert.equal(snap1.adoption_scorecard.status, 'ENABLEMENT_IN_PROGRESS');
    assert.equal(snap1.adoption_scorecard.targets_met, 2);

    // Advance Student & Advising and Campus Ops & Faculty to reach ADOPTION_PROVEN (4/4)
    recordAdoptionProgress(core, COMMITTEE_CTX, { metric_id: 'adp:student-reg', delta_proficient: 20 });
    recordAdoptionProgress(core, COMMITTEE_CTX, { metric_id: 'adp:ops-cmms', delta_proficient: 10 });

    const snap2 = getPlatformGlassBoxSnapshot(core);
    assert.equal(snap2.adoption_scorecard.targets_met, 4);
    assert.equal(snap2.adoption_scorecard.status, 'ADOPTION_PROVEN');
    assert.ok(snap2.story_feed.some((e) => e.action === 'enablement.adoption_recorded'));
  } finally {
    core.gov.close();
  }
});
