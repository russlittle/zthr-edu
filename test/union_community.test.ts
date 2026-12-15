import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getPublicCommunityAndVoterPortal, submitAdvisoryRecommendation } from '../src/boards_community.ts';
import { COMMITTEE_CTX, createSeededNursingCollege } from '../src/seed.ts';
import { createEduServer } from '../src/server.ts';
import { assignSectionBySeniority, evaluateFacultyUnionLoad } from '../src/union_flac.ts';
import { billEmployerSponsor, logApprenticeshipProgress, registerWorkforceTrack } from '../src/workforce.ts';

test('UNION-01: FLAC computes exact lecture + lab + release load, overload pay, over-cap stipends & cross-dept ACA guard', () => {
  const ft = evaluateFacultyUnionLoad({
    faculty_id: 'fac:keller',
    faculty_type: 'full_time',
    base_load_hours: 15,
    release_time_hours: 3,
    max_adjunct_aca_hours: 11.9,
    lab_factor: 0.75,
    overload_rate_cents: 95000,
    over_cap_stipend_per_student_cents: 15000,
    assignments: [
      { section_id: 'NUR-201-01', department: 'NURSING', campus_id: 'MAIN', lecture_hours: 6, lab_hours: 8, enrolled: 14, contract_cap: 12 },
      { section_id: 'NUR-101-02', department: 'NURSING', campus_id: 'SAT-NORTH', lecture_hours: 3, lab_hours: 0, enrolled: 18, contract_cap: 20 },
    ],
  });
  assert.equal(ft.total_load_hours, 18); // 6 + 6(lab) + 3 + 3(release)
  assert.equal(ft.overload_hours, 3);
  assert.equal(ft.over_cap_students, 2);
  assert.equal(ft.over_cap_stipend_cents, 30000);
  assert.equal(ft.compliance_status, 'OVER_CAP_STIPEND_DUE');

  // Cross-department adjunct ACA threshold alert
  const adj = evaluateFacultyUnionLoad({
    faculty_id: 'adj:smith',
    faculty_type: 'adjunct',
    base_load_hours: 0,
    release_time_hours: 0,
    max_adjunct_aca_hours: 11.9,
    lab_factor: 0.75,
    overload_rate_cents: 0,
    over_cap_stipend_per_student_cents: 0,
    assignments: [
      { section_id: 'MAT-101', department: 'MATH', campus_id: 'MAIN', lecture_hours: 6, lab_hours: 0, enrolled: 20, contract_cap: 25 },
      { section_id: 'BUS-101', department: 'BUSINESS', campus_id: 'SAT-NORTH', lecture_hours: 6, lab_hours: 0, enrolled: 20, contract_cap: 25 },
    ],
  });
  assert.equal(adj.aca_threshold_breached, true);
  assert.deepEqual(adj.departments_spanned, ['MATH', 'BUSINESS']);
});

test('UNION-02: Seniority bidding picks highest-seniority qualified faculty with capacity', () => {
  const core = createSeededNursingCollege();
  const res = assignSectionBySeniority(core, COMMITTEE_CTX, {
    section_id: 'NUR-201-03',
    course_id: 'NUR-201',
    section_load_hours: 4,
    candidates: [
      { faculty_id: 'f-junior', name: 'Dr. Junior', seniority_rank: 5, qualified_courses: ['NUR-201'], current_load_hours: 6, max_load_hours: 15 },
      { faculty_id: 'f-senior-full', name: 'Dr. Full', seniority_rank: 1, qualified_courses: ['NUR-201'], current_load_hours: 14, max_load_hours: 15 },
      { faculty_id: 'f-senior-open', name: 'Prof. Senior', seniority_rank: 2, qualified_courses: ['NUR-201'], current_load_hours: 9, max_load_hours: 15 },
    ],
  });
  assert.equal(res.assigned_to?.faculty_id, 'f-senior-open');
});

test('BOARD-COMMUNITY-01: Program Advisory recommendation & Public BoardDocs + Voter/Taxpayer ROI portal', () => {
  const core = createSeededNursingCollege();
  const rec = submitAdvisoryRecommendation(core, COMMITTEE_CTX, {
    program_id: 'ADN-NURSING',
    employer_partner: 'Premier Health',
    skill_gap: 'Add sepsis early-recognition simulation scenario',
  });
  assert.equal(rec.status, 'queued_for_canon');

  const portal = getPublicCommunityAndVoterPortal(core);
  assert.equal(portal.schema, 'zthr.edu.community_voter_portal/1');
  assert.ok(portal.taxpayer_roi.tuition_payback_years < 1);
  assert.ok(portal.board_docs_agendas.length >= 1);
  assert.ok(portal.workforce_advisory_feed.length >= 2);
});

test('WORKFORCE-01: Workforce/Apprenticeship OJT hours, credential readiness, sponsor billing & full HTTP suite', async () => {
  const core = createSeededNursingCollege();
  registerWorkforceTrack(core, COMMITTEE_CTX, {
    track_id: 'WF-CNC-1',
    sector_mode: 'workforce_board',
    title: 'Precision CNC Machinist Apprenticeship',
    industry_credential: 'NIMS Level 1',
    required_ojt_hours: 100,
    stackable_canon_course_id: 'NUR-101',
    employer_sponsor: 'Dayton-Precision',
  });
  const step1 = logApprenticeshipProgress(core, COMMITTEE_CTX, {
    track_id: 'WF-CNC-1',
    learner_id: 'stu:2001',
    hours_added: 60,
    preceptor_id: 'prec:1',
    competency_verified: true,
  });
  assert.equal(step1.credential_ready, false);

  const step2 = logApprenticeshipProgress(core, COMMITTEE_CTX, {
    track_id: 'WF-CNC-1',
    learner_id: 'stu:2001',
    hours_added: 40,
    preceptor_id: 'prec:1',
    competency_verified: true,
    placed_wage_cents: 5800000,
  });
  assert.equal(step2.credential_ready, true);
  assert.equal(step2.cpl_bridge_eligible, true);

  const bill = billEmployerSponsor(core, COMMITTEE_CTX, {
    employer_sponsor: 'Dayton-Precision',
    track_id: 'WF-CNC-1',
    learner_count: 4,
    fee_per_learner_cents: 150000,
  });
  assert.equal(bill.total_cents, 600000);
  assert.equal(core.verifyLedgerIntegrity().valid, true);

  const srv = createEduServer(0);
  const addr = srv.address();
  const port = typeof addr === 'object' && addr ? addr.port : 3080;
  const base = `http://127.0.0.1:${port}`;
  try {
    for (const p of ['/api/work/portfolio', '/api/union/load', '/api/community/portal', '/api/workforce', '/api/exec/board', '/api/gov/org', '/api/hooks/verify']) {
      const r = await fetch(base + p);
      assert.equal(r.status, 200, `${p} must return 200`);
    }
  } finally {
    await new Promise<void>((resolve) => srv.close(() => resolve()));
  }
});
