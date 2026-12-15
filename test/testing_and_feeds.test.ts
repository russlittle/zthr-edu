import assert from 'node:assert/strict';
import test from 'node:test';
import { COMMITTEE_CTX, createSeededNursingCollege } from '../src/seed.ts';
import { getTestingAndFeedsSnapshot, recordTestScore, resolveQuarantinedFeedRecord, syncExternalFeed } from '../src/testing_and_feeds.ts';

test('TESTING-FEEDS-01: National score range/CPL verification gates, 10 external college APIs & quarantine resolution', () => {
  const core = createSeededNursingCollege(':memory:');
  try {
    assert.throws(
      () => recordTestScore(core, COMMITTEE_CTX, { student_id: 'stu:1001', exam_family: 'ACT', subtest: 'Composite', score_value: 42, verification_status: 'OFFICIAL_FEED' }),
      /INVALID_TEST_SCORE/
    );
    assert.throws(
      () => recordTestScore(core, COMMITTEE_CTX, { student_id: 'stu:1001', exam_family: 'AP', subtest: 'Biology', score_value: 4, verification_status: 'SELF_REPORTED', post_cpl_credit: true }),
      /TEST_CREDIT_REQUIRES_OFFICIAL_FEED/
    );

    const ap = recordTestScore(core, COMMITTEE_CTX, {
      student_id: 'stu:1001',
      exam_family: 'AP',
      subtest: 'Biology',
      score_value: 4,
      verification_status: 'OFFICIAL_FEED',
      post_cpl_credit: true,
    });
    assert.equal(ap.cpl_credit_posted, true);

    const snap1 = getTestingAndFeedsSnapshot(core);
    assert.equal(snap1.connectors.length, 10);
    assert.equal(snap1.quarantine.length, 1);

    const synced = syncExternalFeed(core, COMMITTEE_CTX, 'feed:ipeds');
    assert.equal(synced.records_synced, 43);

    const resolved = resolveQuarantinedFeedRecord(core, COMMITTEE_CTX, 'quar:cb-9941', 'RESOLVED_POSTED');
    assert.equal(resolved.status, 'RESOLVED_POSTED');
  } finally {
    core.gov.close();
  }
});
