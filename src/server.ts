import { createServer } from 'node:http';
import { computeKrippendorffAlpha, evaluateGenericCpl, getThreeCourseVariants, runStudentCompanion } from './bench.ts';
import { generateCatalogFromCanon, getCanonCourses, validateConstructiveAlignment, type BloomCognitive } from './canon.ts';
import { getPublicCommunityAndVoterPortal } from './boards_community.ts';
import { applyPaymentOrAid, enrollLearnerAnyModality, getStudentBursarBalance, type EnrollmentModality, type PaymentSource } from './enrollment_money.ts';
import { buildCredentialDefenseDossier, recordBlindRaterVerdict, submitLearningArtifact } from './evidence_defense.ts';
import { getExecutiveBoardPacket, getOrgChartAndDirectory, submitPurchaseOrder } from './governance_purchasing_exec.ts';
import { generateHookedDocsAndTraining, verifyHookFreshness } from './hooks_and_flow.ts';
import { auditPathwayPlan, scheduleSectionToFacility, triggerSupportEarlyAlert } from './pathway_beacon.ts';
import { generateAccreditationAndStatutoryPacket } from './pulse.ts';
import { evaluateTitleIvSap } from './registrar_finaid.ts';
import { issueLearningPassport } from './rings_2_to_5.ts';
import { aggregateObservatoryTelemetry, simulatePolicyTwin } from './rings_6_to_8.ts';
import { ADVISOR_CTX, createSeededNursingCollege, FACULTY_CTX } from './seed.ts';
import { evaluateFacultyUnionLoad } from './union_flac.ts';
import { createWorkTask, getPortfolioSummary, transitionWorkTask, type WorkStatus } from './work_engine.ts';
import { getWorkforceSummary } from './workforce.ts';

const core = createSeededNursingCollege(
  process.env['ZTHR_EDU_DATA_DIR'] ? `${process.env['ZTHR_EDU_DATA_DIR']}/governing.db` : ':memory:',
  process.env['ZTHR_EDU_DATA_DIR'] ? `${process.env['ZTHR_EDU_DATA_DIR']}/working.db` : ':memory:'
);
const SAMPLE_IRR_MATRIX = [
  [4, 4, 4],
  [3, 3, 3],
  [2, 2, 2],
  [4, 3, 4],
] as const;

const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ZTHR EDU · Unified College Workspace</title>
<style>
  :root { --bg:#f4f7f5; --nav:#0f1915; --card:#ffffff; --ink:#13201b; --muted:#4b5c54; --accent:#186a43; --border:#cfd8d2; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--ink); line-height:1.45; }
  .shell { display:grid; grid-template-columns:230px 1fr; min-height:100vh; }
  @media (max-width:860px) { .shell { grid-template-columns:1fr; } .rail { position:static !important; } }
  .rail { background:var(--nav); color:#eaf2ed; padding:14px; display:flex; flex-direction:column; gap:6px; position:sticky; top:0; align-self:start; min-height:100vh; }
  @media (max-width:860px) { .rail { min-height:auto; } }
  .brand { font-weight:700; font-size:1rem; padding-bottom:10px; border-bottom:1px solid #263a31; margin-bottom:6px; }
  .brand span { display:block; font-weight:400; font-size:0.75rem; color:#94b7a5; }
  .navbtn { text-align:left; background:transparent; color:#cfe0d6; border:1px solid transparent; padding:8px 10px; border-radius:6px; cursor:pointer; font:inherit; font-size:0.88rem; }
  .navbtn[aria-current="page"] { background:#1c3228; color:#fff; border-color:#2e7d57; font-weight:600; }
  .main { padding:16px 18px 36px; min-width:0; }
  .top { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px; }
  .top h1 { margin:0; font-size:1.25rem; }
  .kpis { display:grid; grid-template-columns:repeat(auto-fit, minmax(155px, 1fr)); gap:10px; margin-bottom:14px; }
  .kpi { background:var(--card); border:1px solid var(--border); border-radius:8px; padding:10px 12px; }
  .kpi .lbl { font-size:0.75rem; color:var(--muted); text-transform:uppercase; letter-spacing:0.04em; }
  .kpi .val { font-size:1.25rem; font-weight:700; margin-top:2px; }
  .card { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:14px; margin-bottom:12px; }
  .card h2 { margin:0 0 10px; font-size:1rem; }
  .tabs { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px; }
  .tab { font:inherit; font-size:0.83rem; font-weight:600; padding:6px 10px; border-radius:6px; border:1px solid var(--border); background:#eef3f0; color:var(--ink); cursor:pointer; }
  .tab[aria-selected="true"] { background:var(--nav); color:#fff; border-color:var(--nav); }
  .board { display:grid; grid-template-columns:repeat(auto-fit, minmax(165px, 1fr)); gap:10px; }
  .col { background:#f8faf9; border:1px solid var(--border); border-radius:8px; padding:8px; }
  .col h3 { margin:0 0 8px; font-size:0.82rem; text-transform:uppercase; color:var(--muted); }
  .task { background:#fff; border:1px solid var(--border); border-radius:6px; padding:8px; margin-bottom:8px; cursor:pointer; }
  .task:hover { border-color:var(--accent); }
  .badge { display:inline-block; font-size:0.7rem; font-weight:700; padding:2px 6px; border-radius:4px; background:#e3efe8; color:#0f5132; font-family:monospace; }
  .badge.crit { background:#fde2e4; color:#842029; }
  .badge.blk { background:#fff3cd; color:#664d03; }
  table { width:100%; border-collapse:collapse; font-size:0.86rem; }
  th, td { text-align:left; padding:8px; border-bottom:1px solid #e4ebe6; }
  th { font-size:0.75rem; text-transform:uppercase; color:var(--muted); }
  .btn { font:inherit; font-size:0.84rem; font-weight:600; padding:7px 11px; border-radius:6px; border:1px solid var(--accent); background:var(--accent); color:#fff; cursor:pointer; }
  .btn.sec { background:#eef3f0; color:var(--ink); border-color:var(--border); }
  .drawer { position:fixed; right:0; top:0; bottom:0; width:min(420px, 100vw); background:#fff; border-left:1px solid var(--border); padding:16px; box-shadow:-8px 0 24px rgba(0,0,0,0.12); overflow:auto; z-index:20; }
  .drawer[hidden] { display:none; }
  :focus-visible { outline:2px solid #2ea369; outline-offset:2px; }
</style>
</head>
<body>
<div class="shell">
  <nav class="rail" aria-label="Unified ZTHR EDU Tiers">
    <div class="brand">ZTHR EDU <span>Apache-2.0 College OS</span></div>
    <button class="navbtn" aria-current="page" data-view="work">1. Work &amp; Dependencies</button>
    <button class="navbtn" data-view="canon">2. Canon &amp; Mobile Bench</button>
    <button class="navbtn" data-view="beacon">3. Pathway, Beacon &amp; Ops</button>
    <button class="navbtn" data-view="exec">4. Executive, Ledger &amp; Pulse</button>
    <button class="navbtn" data-view="union">5. Union &amp; FLAC Load</button>
    <button class="navbtn" data-view="community">6. Advisory &amp; Voter ROI</button>
    <button class="navbtn" data-view="workforce">7. Workforce &amp; Apprenticeships</button>
  </nav>
  <main class="main">
    <div class="top">
      <h1 id="view-title">Portfolio &amp; Dependency Execution · ADN Nursing</h1>
      <span class="badge" id="ledger-pill">Ledger: verifying…</span>
    </div>
    <div class="kpis" id="kpi-strip"></div>
    <section id="panel-work" class="card">
      <div class="tabs" role="tablist">
        <button class="tab" role="tab" aria-selected="true" data-sub="board">Board (With Blockers)</button>
        <button class="tab" role="tab" aria-selected="false" data-sub="list">Dependency List</button>
        <button class="tab" role="tab" aria-selected="false" data-sub="workload">Owner Workload</button>
      </div>
      <div id="work-body"></div>
    </section>
    <section id="panel-canon" class="card" hidden></section>
    <section id="panel-beacon" class="card" hidden></section>
    <section id="panel-exec" class="card" hidden></section>
    <section id="panel-union" class="card" hidden></section>
    <section id="panel-community" class="card" hidden></section>
    <section id="panel-workforce" class="card" hidden></section>
  </main>
</div>
<aside class="drawer" id="drawer" hidden aria-label="Record Inspector">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
    <strong id="drw-title">Record</strong>
    <button class="btn sec" id="drw-close">Close</button>
  </div>
  <div id="drw-body"></div>
</aside>
<script>
let portfolio = null;
let workSub = 'board';
const esc = (s) => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

async function refreshAll() {
  const [port, cat, exec, health] = await Promise.all([
    fetch('/api/work/portfolio').then(r => r.json()),
    fetch('/api/canon/catalog').then(r => r.json()),
    fetch('/api/exec/board').then(r => r.json()),
    fetch('/health').then(r => r.json()),
  ]);
  portfolio = port;
  document.getElementById('ledger-pill').textContent = 'Ledger: ' + (health.ledger?.valid ? 'VERIFIED' : 'INVALID') + ' (' + (health.ledger?.count || 0) + ' entries)';
  document.getElementById('kpi-strip').innerHTML = [
    ['Portfolio Done', port.completion_pct + '% (' + port.verified_count + '/' + port.total_tasks + ')'],
    ['ADN Credits / Clinicals', cat.total_credits + ' cr · ' + cat.total_clinical_hours + ' hrs'],
    ['Budget Available', '$' + ((exec.financial_stewardship.available_cents || 0) / 100).toLocaleString()],
    ['Active Beacon Plans', String(exec.student_and_academic_health.beacon_action_plans_active)],
  ].map(([l,v]) => '<div class="kpi"><div class="lbl">' + esc(l) + '</div><div class="val">' + esc(v) + '</div></div>').join('');
  renderWork();
}

function renderWork() {
  const el = document.getElementById('work-body');
  if (!portfolio) return;
  if (workSub === 'board') {
    const cols = [['planned','Planned'],['in_progress','In Progress'],['review','Review'],['verified','Verified']];
    el.innerHTML = '<div class="board">' + cols.map(([st, lbl]) => {
      const items = portfolio.tasks.filter(t => t.status === st);
      return '<div class="col"><h3>' + lbl + ' (' + items.length + ')</h3>' + items.map(t => {
        const blk = t.blocked_by.length ? '<span class="badge blk">Blocked by ' + t.blocked_by.length + '</span> ' : '';
        return '<div class="task" data-task="' + esc(t.task_id) + '"><div><span class="badge ' + (t.priority==='critical'?'crit':'') + '">' + esc(t.ring_area) + '</span> ' + blk + '</div><div style="font-weight:600;margin:4px 0;font-size:0.86rem">' + esc(t.title) + '</div><div style="font-size:0.76rem;color:#4b5c54">' + esc(t.owner_id) + ' · Due ' + esc(t.due_iso) + '</div></div>';
      }).join('') + '</div>';
    }).join('') + '</div>';
  } else if (workSub === 'list') {
    el.innerHTML = '<table><thead><tr><th>Task</th><th>Ring</th><th>Owner</th><th>Status</th><th>Blocked By</th></tr></thead><tbody>' +
      portfolio.tasks.map(t => '<tr data-task="' + esc(t.task_id) + '" style="cursor:pointer"><td><strong>' + esc(t.title) + '</strong></td><td><span class="badge">' + esc(t.ring_area) + '</span></td><td>' + esc(t.owner_id) + '</td><td>' + esc(t.status) + '</td><td>' + (t.blocked_by.map(esc).join(', ') || 'None') + '</td></tr>').join('') +
      '</tbody></table>';
  } else {
    el.innerHTML = '<table><thead><tr><th>Owner</th><th>Open Tasks</th><th>Estimated Hours</th></tr></thead><tbody>' +
      Object.entries(portfolio.workload_by_owner).map(([o, w]) => '<tr><td><strong>' + esc(o) + '</strong></td><td>' + w.open_tasks + '</td><td>' + w.open_hours + 'h</td></tr>').join('') +
      '</tbody></table>';
  }
}

document.addEventListener('click', async (e) => {
  const nav = e.target.closest('[data-view]');
  if (nav) {
    const v = nav.dataset.view;
    document.querySelectorAll('.navbtn').forEach(b => b.setAttribute('aria-current', b === nav ? 'page' : 'false'));
    ['work','canon','beacon','exec','union','community','workforce'].forEach(p => { document.getElementById('panel-' + p).hidden = (p !== v); });
    if (v === 'canon') {
      const [vars, def] = await Promise.all([
        fetch('/api/bench/variants?course=NUR-201').then(r => r.json()),
        fetch('/api/evidence/defense?student=stu:1001&course=NUR-201').then(r => r.json()),
      ]);
      document.getElementById('panel-canon').innerHTML = '<h2>NUR-201 · Credential Defense ("How You Know") &amp; 3 Course Variants</h2>' +
        '<div class="card" style="background:#f8faf9;margin-bottom:10px"><div><span class="badge">' + (def.defensible_credential_earned ? 'CREDENTIAL DEFENSIBLE' : 'HOLD') + '</span> <strong>' + esc(def.outcome_id) + ' (' + esc(def.bloom_standard) + ')</strong> · Krippendorff α = <strong>' + def.rater_triangulation.krippendorff_alpha + '</strong></div>' +
        '<div style="font-size:0.82rem;color:#4b5c54;margin-top:4px">Artifact SHA-256: <code>' + esc(def.artifact.sha256.slice(0, 24)) + '…</code> · Rater Families: ' + esc(def.rater_triangulation.distinct_families.join(', ')) + '</div>' +
        '<table style="margin-top:8px"><thead><tr><th>Criterion</th><th>Required</th><th>Blind Scores</th><th>Met?</th></tr></thead><tbody>' +
        def.non_compensatory_criteria.map(c => '<tr><td>' + esc(c.criterion_id + ': ' + c.description) + '</td><td>≥ ' + c.required_milestone + '</td><td>' + esc(c.rater_scores.join(', ')) + ' (avg ' + c.avg_score + ')</td><td>' + (c.criterion_met ? 'YES' : 'NO') + '</td></tr>').join('') +
        '</tbody></table></div>' +
        '<div class="card" style="background:#fff;margin-bottom:10px"><strong>Live Artifact &amp; Blind Rater Submission</strong>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><select id="art-stu"><option value="stu:1001">Maya Lin (stu:1001)</option><option value="stu:1002">Jordan Reyes (stu:1002)</option></select>' +
        '<input id="art-title" value="IV Titration & Safety Check" style="flex:1;min-width:180px">' +
        '<select id="art-scores"><option value="4,4">Scores: [4, 4] (Pass)</option><option value="1,4">Scores: [1, 4] (Fail Non-Compensatory C1)</option></select>' +
        '<button class="btn" id="btn-submit-art">Submit &amp; Score Live</button></div><p id="art-msg" style="font-size:0.84rem;margin:6px 0 0"></p></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-bottom:10px">' +
        vars.map(x => '<div class="card" style="margin-bottom:0"><strong>' + esc(x.label) + '</strong><div style="font-size:0.81rem;color:#4b5c54">' + esc(x.target_audience) + '</div></div>').join('') +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="run-adv">Test Syllabus Advocate</button><button class="btn sec" id="run-ghost">Test Anti-Ghostwriting</button><button class="btn sec" id="run-align">Test Anti-Shortcut Alignment</button></div><p id="comp-msg" style="font-size:0.88rem;margin-top:8px"></p>';
    }
    if (v === 'beacon') {
      const [aud, obs] = await Promise.all([
        fetch('/api/pathway/audit?student=stu:1001&courses=MATH-090,NUR-201').then(r => r.json()),
        fetch('/api/rings/observatory').then(r => r.json()),
      ]);
      document.getElementById('panel-beacon').innerHTML = '<h2>CCRC Guided Pathways &amp; Support-Only Beacon</h2>' +
        aud.flags.map(f => '<div class="card" style="margin-bottom:8px"><span class="badge blk">' + esc(f.code) + '</span> <strong>' + esc(f.message) + '</strong><div style="font-size:0.83rem;color:#4b5c54">' + esc(f.recommendation) + '</div></div>').join('') +
        '<div class="card" style="background:#f8faf9;margin-top:10px"><strong>Dispatch Live Support-Only Early Alert</strong><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">' +
        '<select id="bcn-stu"><option value="stu:1003">Carlos Vega (stu:1003)</option><option value="stu:1001">Maya Lin (stu:1001)</option><option value="stu:1005">Elena Rostova (stu:1005)</option></select>' +
        '<select id="bcn-bar"><option value="childcare shift change">Childcare / Shift Change</option><option value="dosage math coreq">Dosage Math Coreq</option><option value="car transport emergency">Transport / Financial</option></select>' +
        '<button class="btn" id="btn-bcn-go">Dispatch Action Plan</button></div><p id="bcn-msg" style="font-size:0.84rem;margin:6px 0 0"></p></div>' +
        '<p style="font-size:0.85rem">Observatory PII-Free Interventions Logged: <strong id="obs-cnt">' + obs.total_interventions + '</strong></p>';
    }
    if (v === 'exec') {
      const [pkt, twin, bursar] = await Promise.all([
        fetch('/api/pulse/packet').then(r => r.json()),
        fetch('/api/rings/twin').then(r => r.json()),
        fetch('/api/bursar/account?student=stu:1001').then(r => r.json()),
      ]);
      document.getElementById('panel-exec').innerHTML = '<h2>Executive, Bursar (Credit/CE/Pell), Board &amp; Pulse Compliance</h2>' +
        '<table><tbody><tr><th>ACEN / State Board IRR (Krippendorff α)</th><td><strong>' + pkt.assessment_metrology_irr.alpha + ' (' + pkt.assessment_metrology_irr.calibration_status + ')</strong></td></tr>' +
        '<tr><th>Clinically Cleared Students (HIPAA Isolated)</th><td>' + pkt.clinical_and_facilities.clinically_cleared_count + ' / ' + pkt.clinical_and_facilities.enrolled_students + '</td></tr>' +
        '<tr><th>Digital Twin Sim-Lab Capacity Projection</th><td>' + twin.baseline_sim_seats + ' → ' + twin.projected_sim_seats + ' seats (+' + twin.projected_capacity_gain_pct + '%)</td></tr>' +
        '<tr><th>Maya Lin Unified Bursar (Credit + CEU)</th><td id="bursar-bal">Charges: $' + (bursar.charges_cents/100).toFixed(2) + ' · Paid (Pell/Sponsor): $' + (bursar.payments_cents/100).toFixed(2) + ' · <strong>Balance: $' + (bursar.balance_cents/100).toFixed(2) + '</strong></td></tr></tbody></table>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-top:12px">' +
        '<div class="card" style="background:#f8faf9;margin:0"><strong>Unified Enrollment (Credit / CE / CEU / Workforce)</strong><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><select id="enr-mod"><option value="continuing_ed">Continuing Ed</option><option value="ceu_clock_hour">CEU / Clock-Hr</option><option value="workforce_apprenticeship">Workforce</option><option value="credit">Credit</option></select><input id="enr-code" value="CE-BLS-10" style="width:95px"><input id="enr-fee" type="number" value="150" style="width:70px" aria-label="Fee Dollars"><button class="btn" id="btn-enroll">Enroll &amp; Charge</button></div><p id="enr-msg" style="font-size:0.82rem;margin:6px 0 0"></p></div>' +
        '<div class="card" style="background:#f8faf9;margin:0"><strong>Apply Payment / Pell / Sponsor Voucher</strong><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><select id="pay-src"><option value="tuition_card_ach">Card / ACH</option><option value="pell_title_iv">Pell (SAP-Gated)</option><option value="workforce_sponsor">Workforce Sponsor</option><option value="scholarship_grant">Scholarship</option></select><input id="pay-amt" type="number" value="240" style="width:80px" aria-label="Payment Dollars"><button class="btn" id="btn-pay">Post Payment</button></div><p id="pay-msg" style="font-size:0.82rem;margin:6px 0 0"></p></div>' +
        '<div class="card" style="background:#f8faf9;margin:0"><strong>Live Title IV SAP 3-Check Oracle</strong><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><input id="sap-gpa" type="number" step="0.1" value="1.85" style="width:80px" aria-label="GPA"><input id="sap-att" type="number" value="24" style="width:70px" aria-label="Attempted"><input id="sap-ear" type="number" value="18" style="width:70px" aria-label="Earned"><button class="btn" id="btn-sap">Evaluate SAP</button></div><p id="sap-msg" style="font-size:0.82rem;margin:6px 0 0"></p></div>' +
        '<div class="card" style="background:#f8faf9;margin:0"><strong>Submit Nursing PO (BUD-NUR-FY27)</strong><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><input id="po-ven" value="Laerdal" style="width:100px" aria-label="Vendor"><input id="po-amt" type="number" value="1200" style="width:90px" aria-label="Amount Dollars"><button class="btn" id="btn-po">Encumber PO ($)</button></div><p id="po-msg" style="font-size:0.82rem;margin:6px 0 0"></p></div></div>';
    }
    if (v === 'union') {
      const u = await fetch('/api/union/load').then(r => r.json());
      document.getElementById('panel-union').innerHTML = '<h2>Union Contract &amp; FLAC Load Compliance</h2>' +
        '<table><tbody><tr><th>Faculty</th><td>' + esc(u.faculty_id) + ' (' + esc(u.faculty_type) + ')</td></tr>' +
        '<tr><th>Total Contract Load (Lecture + 0.75×Lab + Release)</th><td><strong>' + u.total_load_hours + ' hrs</strong></td></tr>' +
        '<tr><th>Overload Pay &amp; Over-Cap Stipend</th><td>$' + (u.overload_pay_cents/100).toFixed(2) + ' overload · $' + (u.over_cap_stipend_cents/100).toFixed(2) + ' over-cap</td></tr>' +
        '<tr><th>Compliance Status</th><td><span class="badge">' + esc(u.compliance_status) + '</span></td></tr></tbody></table>';
    }
    if (v === 'community') {
      const c = await fetch('/api/community/portal').then(r => r.json());
      document.getElementById('panel-community').innerHTML = '<h2>Program Advisory Boards, Public BoardDocs &amp; Taxpayer ROI</h2>' +
        '<table><tbody><tr><th>ADN Net Tuition vs. Starting RN Wage</th><td>$' + (c.taxpayer_roi.net_tuition_out_of_pocket_cents/100).toLocaleString() + ' net cost → $' + (c.taxpayer_roi.median_graduate_wage_cents/100).toLocaleString() + '/yr (' + c.taxpayer_roi.tuition_payback_years + ' yr payback)</td></tr>' +
        '<tr><th>Open BoardDocs Motions</th><td>' + c.board_docs_agendas.map(a => esc(a.meeting_date + ': ' + a.title + ' (' + a.vote_result + ')')).join('<br>') + '</td></tr>' +
        '<tr><th>Employer Advisory Feed</th><td>' + c.workforce_advisory_feed.map(f => esc(f.employer_partner + ': ' + f.skill_gap)).join('<br>') + '</td></tr></tbody></table>';
    }
    if (v === 'workforce') {
      const wf = await fetch('/api/workforce').then(r => r.json());
      document.getElementById('panel-workforce').innerHTML = '<h2>Workforce Boards, Apprenticeships &amp; Micro-Credential Stacking</h2>' +
        '<table><thead><tr><th>Track</th><th>Mode</th><th>Credential</th><th>OJT Req</th><th>Bridges To</th><th>Sponsor</th></tr></thead><tbody>' +
        wf.tracks.map(t => '<tr><td><strong>' + esc(t.title) + '</strong></td><td><span class="badge">' + esc(t.sector_mode) + '</span></td><td>' + esc(t.industry_credential) + '</td><td>' + t.required_ojt_hours + 'h</td><td><code>' + esc(t.stackable_canon_course_id) + '</code></td><td>' + esc(t.employer_sponsor) + '</td></tr>').join('') +
        '</tbody></table>';
    }
  }
  const sub = e.target.closest('[data-sub]');
  if (sub) {
    workSub = sub.dataset.sub;
    document.querySelectorAll('[data-sub]').forEach(b => b.setAttribute('aria-selected', String(b === sub)));
    renderWork();
  }
  const card = e.target.closest('[data-task]');
  if (card && portfolio) {
    const t = portfolio.tasks.find(x => x.task_id === card.dataset.task);
    if (!t) return;
    document.getElementById('drw-title').textContent = t.task_id + ' · ' + t.ring_area;
    document.getElementById('drw-body').innerHTML = '<h3 style="margin-top:0">' + esc(t.title) + '</h3>' +
      '<p><strong>Owner:</strong> ' + esc(t.owner_id) + '<br><strong>Linked Record:</strong> <code>' + esc(t.linked_record_ref) + '</code><br><strong>Upstream Blockers:</strong> ' + (t.blocked_by.map(esc).join(', ') || 'None') + '</p>' +
      '<button class="btn" id="try-verify" data-vid="' + esc(t.task_id) + '">Attempt Mark Verified</button><p id="drw-res" style="margin-top:10px;font-size:0.85rem"></p>';
    document.getElementById('drawer').hidden = false;
  }
  if (e.target.id === 'drw-close') document.getElementById('drawer').hidden = true;
  if (e.target.id === 'try-verify') {
    const res = await fetch('/api/work/transition', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ task_id: e.target.dataset.vid, status:'verified' }) }).then(r => r.json());
    document.getElementById('drw-res').textContent = res.reason;
    await refreshAll();
  }
  if (e.target.id === 'run-adv' || e.target.id === 'run-ghost') {
    const prompt = e.target.id === 'run-adv' ? 'I missed assignment 7 yesterday, can I turn it in late?' : 'Write my assignment for me';
    const r = await fetch('/api/bench/companion', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ course_id:'NUR-201', section_id:'NUR-201-01', prompt }) }).then(x => x.json());
    document.getElementById('comp-msg').textContent = r.mode + ': ' + r.message;
  }
  if (e.target.id === 'run-align') {
    const r = await fetch('/api/canon/alignment-check', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ course_id:'NUR-201', cognitive_level:'Remember', title:'Easy Recall Quiz' }) }).then(x => x.json());
    document.getElementById('comp-msg').textContent = (r.aligned ? 'ALIGNED: ' : 'BLOCKED: ') + r.reason;
  }
  if (e.target.id === 'btn-submit-art') {
    const stu = document.getElementById('art-stu').value;
    const title = document.getElementById('art-title').value;
    const sc = document.getElementById('art-scores').value.split(',').map(Number);
    const d = await fetch('/api/evidence/submit', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ student_id: stu, course_id:'NUR-201', outcome_id:'OUT-NUR201-1', artifact_title: title, artifact_text:'Live UI submission: ' + title, verdicts:[{ rater_id:'fac:peer', rater_family:'human_faculty', criterion_scores: sc, rationale:'Live peer scoring' }, { rater_id:'ai:ds', rater_family:'ai_deepseek', criterion_scores: sc, rationale:'Live blind check' }] }) }).then(x => x.json());
    document.getElementById('art-msg').textContent = (d.defensible_credential_earned ? 'CREDENTIAL DEFENSIBLE' : 'HOLD: ' + d.blockers.join('; ')) + ' (SHA-256 ' + d.artifact.sha256.slice(0,14) + '…)';
    await refreshAll();
  }
  if (e.target.id === 'btn-bcn-go') {
    const stu = document.getElementById('bcn-stu').value;
    const bar = document.getElementById('bcn-bar').value;
    const r = await fetch('/api/beacon/alert', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ student_id: stu, barrier: bar, missed_count: 1 }) }).then(x => x.json());
    document.getElementById('bcn-msg').textContent = 'Plan ' + r.plan_id + ' -> ' + (r.matched_resource?.name || 'Advisor') + ' (auto_drop_or_gate_permitted=' + r.auto_drop_or_gate_permitted + ')';
    await refreshAll();
  }
  if (e.target.id === 'btn-sap') {
    const r = await fetch('/api/registrar/sap', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ gpa: Number(document.getElementById('sap-gpa').value), attempted_credits: Number(document.getElementById('sap-att').value), earned_credits: Number(document.getElementById('sap-ear').value) }) }).then(x => x.json());
    document.getElementById('sap-msg').textContent = r.new_status + ' (pace ' + r.pace_pct + '%, max ' + r.max_timeframe_credits + ' cr)' + (r.failures.length ? ' · ' + r.failures.join('; ') : '');
  }
  if (e.target.id === 'btn-enroll') {
    const r = await fetch('/api/enroll', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ student_id:'stu:1001', modality: document.getElementById('enr-mod').value, offering_code: document.getElementById('enr-code').value, offering_title:'Live Enrolled Offering', campus_id:'MAIN', contact_hours:10, tuition_cents: Math.round(Number(document.getElementById('enr-fee').value)*100) }) }).then(x => x.json());
    document.getElementById('enr-msg').textContent = 'Enrolled ' + r.enrollment_id + ' · New Balance: $' + (r.balance_cents/100).toFixed(2);
    await refreshAll();
  }
  if (e.target.id === 'btn-pay') {
    const r = await fetch('/api/bursar/pay', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ student_id:'stu:1001', source: document.getElementById('pay-src').value, amount_cents: Math.round(Number(document.getElementById('pay-amt').value)*100) }) }).then(x => x.json());
    document.getElementById('pay-msg').textContent = r.reason + ' · Balance: $' + (r.balance_after_cents/100).toFixed(2);
    await refreshAll();
  }
  if (e.target.id === 'btn-po') {
    const cents = Math.round(Number(document.getElementById('po-amt').value) * 100);
    const r = await fetch('/api/purchasing/po', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ budget_id:'BUD-NUR-FY27', unit_id:'DEPT-NURSING', vendor: document.getElementById('po-ven').value, description:'UI Requisition', amount_cents: cents }) }).then(x => x.json());
    document.getElementById('po-msg').textContent = r.reason + ' (Remaining: $' + (r.available_after_cents/100).toLocaleString() + ')';
    await refreshAll();
  }
});

refreshAll();
</script>
</body>
</html>`;

export function createEduServer(port = Number(process.env['PORT'] || 3080)) {
  const srv = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const json = (status: number, data: unknown) =>
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(data));

    if (url.pathname === '/' || url.pathname === '/index.html') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(HTML);
      return;
    }
    if (url.pathname === '/health') return json(200, { status: 'ok', ledger: core.verifyLedgerIntegrity() });
    if (url.pathname === '/api/work/portfolio') return json(200, getPortfolioSummary(core));
    if (url.pathname === '/api/canon/catalog') return json(200, generateCatalogFromCanon(core));
    if (url.pathname === '/api/evidence/defense') {
      return json(200, buildCredentialDefenseDossier(core, url.searchParams.get('student') || 'stu:1001', url.searchParams.get('course') || 'NUR-201'));
    }
    if (url.pathname === '/api/bench/variants') return json(200, getThreeCourseVariants(core, url.searchParams.get('course') || 'NUR-201'));
    if (url.pathname === '/api/bench/irr') return json(200, computeKrippendorffAlpha(SAMPLE_IRR_MATRIX));
    if (url.pathname === '/api/pathway/audit') {
      const courses = (url.searchParams.get('courses') || 'BIO-151,NUR-101,NUR-201').split(',').filter(Boolean);
      return json(200, auditPathwayPlan(core, url.searchParams.get('student') || 'stu:1001', courses));
    }
    if (url.pathname === '/api/pulse/packet') return json(200, generateAccreditationAndStatutoryPacket(core, SAMPLE_IRR_MATRIX));
    if (url.pathname === '/api/rings/passport') {
      return json(200, issueLearningPassport(core, ADVISOR_CTX, url.searchParams.get('student') || 'stu:1001', process.env['ZTHR_PASSPORT_SECRET'] || 'dev-passport-secret'));
    }
    if (url.pathname === '/api/rings/observatory') return json(200, aggregateObservatoryTelemetry(core));
    if (url.pathname === '/api/rings/twin') {
      return json(200, simulatePolicyTwin(core, { additional_evening_sim_sections: 2, seats_per_section: 12, microgrant_budget_cents: 500000, avg_grant_cents: 25000 }));
    }
    if (url.pathname === '/api/exec/board') return json(200, getExecutiveBoardPacket(core));
    if (url.pathname === '/api/bursar/account') return json(200, getStudentBursarBalance(core, url.searchParams.get('student') || 'stu:1001'));
    if (url.pathname === '/api/gov/org') return json(200, getOrgChartAndDirectory(core));
    if (url.pathname === '/api/union/load') {
      return json(
        200,
        evaluateFacultyUnionLoad({
          faculty_id: 'fac:keller',
          faculty_type: 'full_time',
          base_load_hours: 15,
          release_time_hours: 3,
          max_adjunct_aca_hours: 11.9,
          lab_factor: 0.75,
          overload_rate_cents: 95000,
          over_cap_stipend_per_student_cents: 15000,
          assignments: [
            { section_id: 'NUR-201-01', department: 'NURSING', campus_id: 'MAIN', lecture_hours: 6, lab_hours: 8, enrolled: 13, contract_cap: 12 },
            { section_id: 'NUR-101-02', department: 'NURSING', campus_id: 'SAT-NORTH', lecture_hours: 3, lab_hours: 0, enrolled: 18, contract_cap: 20 },
          ],
        })
      );
    }
    if (url.pathname === '/api/community/portal') return json(200, getPublicCommunityAndVoterPortal(core));
    if (url.pathname === '/api/workforce') return json(200, getWorkforceSummary(core));
    if (url.pathname === '/api/hooks/verify') {
      const hook = generateHookedDocsAndTraining('canon-nursing', 'NUR-201 Evaluate dosage safety', 'generator');
      return json(200, verifyHookFreshness(hook, 'NUR-201 Evaluate dosage safety'));
    }

    if (req.method === 'POST') {
      const chunks: Buffer[] = [];
      let total = 0;
      for await (const c of req) {
        total += (c as Buffer).length;
        if (total > 64 * 1024) return json(413, { error: 'Payload too large' });
        chunks.push(c as Buffer);
      }
      let body: Record<string, unknown> = {};
      try {
        body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') as Record<string, unknown>;
      } catch {
        return json(400, { error: 'Invalid JSON' });
      }
      if (url.pathname === '/api/work/transition') {
        return json(200, transitionWorkTask(core, FACULTY_CTX, String(body['task_id'] || ''), String(body['status'] || 'verified') as WorkStatus));
      }
      if (url.pathname === '/api/enroll') {
        return json(
          200,
          enrollLearnerAnyModality(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            offering_code: String(body['offering_code'] || 'CE-101'),
            offering_title: String(body['offering_title'] || 'Offering'),
            modality: String(body['modality'] || 'continuing_ed') as EnrollmentModality,
            campus_id: String(body['campus_id'] || 'MAIN'),
            credits: Number(body['credits'] || 0),
            contact_hours: Number(body['contact_hours'] || 10),
            tuition_cents: Number(body['tuition_cents'] || 0),
          })
        );
      }
      if (url.pathname === '/api/bursar/pay') {
        return json(
          200,
          applyPaymentOrAid(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            source: String(body['source'] || 'tuition_card_ach') as PaymentSource,
            amount_cents: Number(body['amount_cents'] || 0),
          })
        );
      }
      if (url.pathname === '/api/work/create') {
        return json(
          200,
          createWorkTask(core, FACULTY_CTX, {
            portfolio: 'ADN-NURSING-FALL',
            ring_area: 'Canon',
            title: String(body['title'] || 'New Task'),
            owner_id: String(body['owner_id'] || 'chair:nursing'),
            status: 'planned',
            priority: 'normal',
            due_iso: '2026-08-20',
            est_hours: 2,
            blocked_by: [],
            linked_record_ref: 'canon:adn',
          })
        );
      }
      if (url.pathname === '/api/registrar/sap') {
        return json(
          200,
          evaluateTitleIvSap({
            gpa: Number(body['gpa'] ?? 2.0),
            attempted_credits: Number(body['attempted_credits'] ?? 24),
            earned_credits: Number(body['earned_credits'] ?? 18),
            program_published_credits: 60,
            pell_leu_pct: Number(body['pell_leu_pct'] ?? 150),
            prior_status: 'GOOD',
          })
        );
      }
      if (url.pathname === '/api/canon/alignment-check') {
        const course = getCanonCourses(core).find((c) => c.course_id === String(body['course_id'] || 'NUR-201'));
        if (!course?.outcomes[0]) return json(404, { error: 'Unknown course' });
        return json(
          200,
          validateConstructiveAlignment(course.outcomes[0], {
            assessment_id: 'live-check',
            outcome_id: course.outcomes[0].outcome_id,
            title: String(body['title'] || 'Proposed Assessment'),
            cognitive_level: String(body['cognitive_level'] || 'Remember') as BloomCognitive,
            mode: 'recall_quiz',
            high_stakes: true,
          })
        );
      }
      if (url.pathname === '/api/evidence/submit') {
        const art = submitLearningArtifact(core, FACULTY_CTX, {
          student_id: String(body['student_id'] || 'stu:1001'),
          course_id: String(body['course_id'] || 'NUR-201'),
          outcome_id: String(body['outcome_id'] || 'OUT-NUR201-1'),
          artifact_title: String(body['artifact_title'] || 'Submitted Evidence'),
          artifact_text: String(body['artifact_text'] || ''),
          authorship_provenance: 'sim_lab_observed',
        });
        if (Array.isArray(body['verdicts'])) {
          for (const v of body['verdicts'] as { rater_id: string; rater_family: 'human_faculty' | 'ai_deepseek' | 'ai_gemini' | 'ai_openai'; criterion_scores: number[]; rationale: string }[]) {
            recordBlindRaterVerdict(core, FACULTY_CTX, { artifact_id: art.artifact_id, ...v });
          }
        }
        return json(200, buildCredentialDefenseDossier(core, String(body['student_id'] || 'stu:1001'), String(body['course_id'] || 'NUR-201')));
      }
      if (url.pathname === '/api/purchasing/po') {
        return json(
          200,
          submitPurchaseOrder(core, FACULTY_CTX, {
            budget_id: String(body['budget_id'] || 'BUD-NUR-FY27'),
            unit_id: String(body['unit_id'] || 'DEPT-NURSING'),
            vendor: String(body['vendor'] || 'Vendor'),
            description: String(body['description'] || 'PO'),
            amount_cents: Number(body['amount_cents'] || 0),
          })
        );
      }
      if (url.pathname === '/api/bench/companion') {
        return json(
          200,
          runStudentCompanion(core, { user_id: 'stu:1001', role: 'student', campus_id: 'MAIN' }, {
            course_id: String(body['course_id'] || 'NUR-201'),
            section_id: String(body['section_id'] || 'NUR-201-01'),
            prompt: String(body['prompt'] || ''),
            draft_text: typeof body['draft_text'] === 'string' ? body['draft_text'] : undefined,
          })
        );
      }
      if (url.pathname === '/api/beacon/alert') {
        return json(
          200,
          triggerSupportEarlyAlert(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            campus_id: 'MAIN',
            barrier: String(body['barrier'] || 'dosage math'),
            missed_count: Number(body['missed_count'] || 1),
            observable_signal: 'Missed Assignment 7',
          })
        );
      }
      if (url.pathname === '/api/ops/schedule') {
        return json(
          200,
          scheduleSectionToFacility(core, FACULTY_CTX, {
            course_id: String(body['course_id'] || 'NUR-201'),
            campus_id: String(body['campus_id'] || 'MAIN'),
            enrolled_count: Number(body['enrolled_count'] || 10),
          })
        );
      }
      if (url.pathname === '/api/bench/cpl') {
        return json(
          200,
          evaluateGenericCpl(core, ADVISOR_CTX, {
            student_id: String(body['student_id'] || 'stu:1001'),
            course_id: String(body['course_id'] || 'NUR-201'),
            evidence_source: 'military_jst',
            milestone_scores: Array.isArray(body['milestone_scores']) ? body['milestone_scores'].map(Number) : [4, 3],
          })
        );
      }
    }
    json(404, { error: 'Not found' });
  });
  return srv.listen(port);
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}`) {
  const port = Number(process.env['PORT'] || 3080);
  createEduServer(port);
  console.log(`zthr-edu listening on :${port}`);
}
