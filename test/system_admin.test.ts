import assert from 'node:assert/strict';
import test from 'node:test';
import { COMMITTEE_CTX, createSeededNursingCollege } from '../src/seed.ts';
import {
  getSystemAdminSnapshot,
  rotateConnectorSecret,
  updateCutScoreRule,
  updateInstitutionConfig,
  updateRolePolicy,
} from '../src/system_admin.ts';
import { recordTestScore } from '../src/testing_and_feeds.ts';

test('SYS-ADMIN-01: Institution setup, live cut-score coupling, secret rotation & RBAC escalation guards', () => {
  const core = createSeededNursingCollege(':memory:');
  try {
    const snap = getSystemAdminSnapshot(core);
    assert.equal(snap.schema, 'zthr.edu.system_admin/1');
    assert.equal(snap.cutScores.length, 8);
    assert.equal(snap.roles.length, 7);
    assert.equal(snap.connectors.length, 10);

    const inst = updateInstitutionConfig(core, COMMITTEE_CTX, {
      active_term: '2027SP',
      in_district_rate_cents: 15500,
    }) as { active_term: string; in_district_rate_cents: number };
    assert.equal(inst.active_term, '2027SP');
    assert.equal(inst.in_district_rate_cents, 15500);

    // Raise AP cut score from 3 to 4 -> AP=3 CPL credit must now be blocked
    updateCutScoreRule(core, COMMITTEE_CTX, { exam_family: 'AP', cut_score: 4 });
    assert.throws(
      () =>
        recordTestScore(core, COMMITTEE_CTX, {
          student_id: 'stu:1001',
          exam_family: 'AP',
          subtest: 'Biology',
          score_value: 3,
          verification_status: 'OFFICIAL_FEED',
          post_cpl_credit: true,
        }),
      /TEST_CREDIT_INELIGIBLE/
    );

    const rot = rotateConnectorSecret(core, COMMITTEE_CTX, {
      connector_id: 'feed:ipeds',
      endpoint_url: 'https://nces.ed.gov/ipeds/api/v2',
    });
    assert.ok(rot.key_preview.startsWith('zthr_feed_'));

    assert.throws(
      () => updateRolePolicy(core, COMMITTEE_CTX, { role_id: 'role:advisor', hipaa_raw_read: true }),
      /RBAC_HIPAA_ESCALATION_BLOCKED/
    );
    assert.throws(
      () => updateRolePolicy(core, COMMITTEE_CTX, { role_id: 'role:it-admin', active: false }),
      /RBAC_ADMIN_LOCKOUT_BLOCKED/
    );
  } finally {
    core.gov.close();
  }
});
