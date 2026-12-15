import { readFileSync } from 'node:fs';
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
import { evaluateAcademicRecord, evaluateTitleIvSap, settleThreeWayMatchInvoice, type CourseAttempt } from './registrar_finaid.ts';
import { issueLearningPassport } from './rings_2_to_5.ts';
import { aggregateObservatoryTelemetry, simulatePolicyTwin } from './rings_6_to_8.ts';
import { ADVISOR_CTX, createSeededNursingCollege, FACULTY_CTX } from './seed.ts';
import { evaluateFacultyUnionLoad } from './union_flac.ts';
import { createWorkTask, getPortfolioSummary, transitionWorkTask, type WorkStatus } from './work_engine.ts';
import { getWorkforceSummary } from './workforce.ts';
import { evaluateEmployeeLeave, evaluateStudentLeave, getIntentStudioLockStatus, type EmployeeLeaveType, type StudentLeaveType } from './leave_timeoff.ts';
import { verifyClinicalRotationPlacement } from './clinicals_scheduling_testing.ts';
import { calculateTitleIvR2t4 } from './ledger_infra.ts';
import { measureCollegeHealth } from './measure.ts';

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

let PERSONAS_DATA: { personas: Array<Record<string, unknown>> } = { personas: [] };
try {
  PERSONAS_DATA = JSON.parse(readFileSync(new URL('../intent/PERSONAS_AND_INTENTS.json', import.meta.url), 'utf8')) as {
    personas: Array<Record<string, unknown>>;
  };
} catch {
  PERSONAS_DATA = { personas: [] };
}

const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ZTHR EDU · Community College &amp; Workforce OS</title>
<style>
  :root { --bg:#f3f6f4; --nav:#0d1b16; --card:#ffffff; --ink:#12201b; --muted:#4f625a; --accent:#146c43; --accent2:#0f4c81; --border:#d4ded8; --soft:#f8faf9; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:var(--bg); color:var(--ink); line-height:1.45; }
  .shell { display:grid; grid-template-columns:250px 1fr; min-height:100vh; }
  @media (max-width:900px) { .shell { grid-template-columns:1fr; } .rail { position:static !important; min-height:auto !important; } }
  .rail { background:var(--nav); color:#eaf2ed; padding:16px 14px; display:flex; flex-direction:column; gap:5px; position:sticky; top:0; align-self:start; min-height:100vh; }
  .brand { font-weight:700; font-size:1.05rem; padding-bottom:12px; border-bottom:1px solid #243b31; margin-bottom:8px; }
  .brand span { display:block; font-weight:400; font-size:0.75rem; color:#8eb4a0; margin-top:2px; }
  .rail-lbl { font-size:0.68rem; text-transform:uppercase; letter-spacing:0.08em; color:#7fa390; margin:10px 6px 4px; }
  .navbtn { text-align:left; background:transparent; color:#cfe0d6; border:1px solid transparent; padding:9px 10px; border-radius:7px; cursor:pointer; font:inherit; font-size:0.86rem; display:flex; justify-content:space-between; align-items:center; }
  .navbtn:hover { background:#162b22; }
  .navbtn[aria-current="page"] { background:#19392b; color:#fff; border-color:#2e855c; font-weight:600; }
  .main { padding:18px 22px 44px; min-width:0; }
  .topbar { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:16px; background:var(--card); border:1px solid var(--border); border-radius:10px; padding:12px 16px; }
  .topbar h1 { margin:0; font-size:1.18rem; }
  .topbar .sub { font-size:0.8rem; color:var(--muted); margin-top:2px; }
  .controls { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
  select, input { font:inherit; font-size:0.84rem; padding:6px 9px; border:1px solid var(--border); border-radius:6px; background:#fff; color:var(--ink); }
  .kpis { display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:10px; margin-bottom:14px; }
  .kpi { background:var(--card); border:1px solid var(--border); border-radius:9px; padding:11px 13px; }
  .kpi .lbl { font-size:0.72rem; color:var(--muted); text-transform:uppercase; letter-spacing:0.05em; }
  .kpi .val { font-size:1.22rem; font-weight:700; margin-top:3px; }
  .kpi .hint { font-size:0.74rem; color:var(--muted); margin-top:2px; }
  .grid2 { display:grid; grid-template-columns:repeat(auto-fit, minmax(330px, 1fr)); gap:12px; }
  .card { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:15px; margin-bottom:12px; }
  .card h2 { margin:0 0 10px; font-size:0.98rem; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; }
  .card h3 { margin:0 0 8px; font-size:0.9rem; }
  .tabs { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px; }
  .tab { font:inherit; font-size:0.82rem; font-weight:600; padding:6px 10px; border-radius:6px; border:1px solid var(--border); background:#eef3f0; color:var(--ink); cursor:pointer; }
  .tab[aria-selected="true"] { background:var(--nav); color:#fff; border-color:var(--nav); }
  .board { display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:10px; }
  .col { background:var(--soft); border:1px solid var(--border); border-radius:8px; padding:8px; }
  .col h3 { margin:0 0 8px; font-size:0.78rem; text-transform:uppercase; color:var(--muted); }
  .task { background:#fff; border:1px solid var(--border); border-radius:6px; padding:8px; margin-bottom:8px; cursor:pointer; }
  .task:hover { border-color:var(--accent); }
  .badge { display:inline-block; font-size:0.7rem; font-weight:700; padding:2px 7px; border-radius:4px; background:#e3efe8; color:#0f5132; font-family:ui-monospace,SFMono-Regular,Consolas,monospace; }
  .badge.blue { background:#e2eef8; color:#0f4c81; }
  .badge.crit { background:#fde2e4; color:#842029; }
  .badge.blk { background:#fff3cd; color:#664d03; }
  table { width:100%; border-collapse:collapse; font-size:0.85rem; }
  th, td { text-align:left; padding:8px 7px; border-bottom:1px solid #e6ede9; vertical-align:top; }
  th { font-size:0.73rem; text-transform:uppercase; color:var(--muted); letter-spacing:0.03em; }
  .btn { font:inherit; font-size:0.83rem; font-weight:600; padding:7px 12px; border-radius:6px; border:1px solid var(--accent); background:var(--accent); color:#fff; cursor:pointer; }
  .btn:hover { filter:brightness(1.06); }
  .btn.sec { background:#eef3f0; color:var(--ink); border-color:var(--border); }
  .row { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
  .msg { font-size:0.83rem; margin:8px 0 0; padding:7px 9px; border-radius:6px; background:var(--soft); border:1px solid var(--border); }
  .msg:empty { display:none; }
  .drawer { position:fixed; right:0; top:0; bottom:0; width:min(440px, 100vw); background:#fff; border-left:1px solid var(--border); padding:16px; box-shadow:-8px 0 24px rgba(0,0,0,0.12); overflow:auto; z-index:30; }
  .drawer[hidden] { display:none; }
  :focus-visible { outline:2px solid #2ea369; outline-offset:2px; }
</style>
</head>
<body>
<div class="shell">
  <nav class="rail" aria-label="Role Workspaces">
    <div class="brand">ZTHR EDU <span>Community College &amp; Workforce OS</span></div>
    <div class="rail-lbl">Role Workspaces</div>
    <button class="navbtn" aria-current="page" data-view="student">Student Portal (MAP &amp; Pay)</button>
    <button class="navbtn" data-view="faculty">Faculty, Canon &amp; FLAC</button>
    <button class="navbtn" data-view="advisor">Advisor / SSP &amp; Early Alert</button>
    <button class="navbtn" data-view="bursar">Bursar, Title IV &amp; Purchasing</button>
    <button class="navbtn" data-view="ops">Clinical, Labs &amp; Workforce</button>
    <button class="navbtn" data-view="exec">Dean, Board &amp; Taxpayer ROI</button>
    <div class="rail-lbl">Architecture &amp; Governance</div>
    <button class="navbtn" data-view="work">Accreditation &amp; Project Ops</button>
    <button class="navbtn" data-view="intents">17 Personas &amp; Intent Lock</button>
  </nav>
  <main class="main">
    <div class="topbar">
      <div>
        <h1 id="view-title">Student Portal · Guided Pathway (MAP), Unified Enrollment &amp; Bursar</h1>
        <div class="sub" id="view-sub">Replaces Banner Self-Service, DegreeWorks, Canvas Companion &amp; TouchNet</div>
      </div>
      <div class="controls">
        <label style="font-size:0.8rem;color:var(--muted)">Active Learner:
          <select id="active-stu">
            <option value="stu:1001">Maya Lin (stu:1001 · ADN)</option>
            <option value="stu:1002">Jordan Reyes (stu:1002 · ADN)</option>
            <option value="stu:1003">Carlos Vega (stu:1003 · ADN)</option>
            <option value="stu:1005">Elena Rostova (stu:1005 · ADN)</option>
          </select>
        </label>
        <span class="badge" id="ledger-pill">Ledger: verifying…</span>
      </div>
    </div>
    <div class="kpis" id="kpi-strip"></div>
    <section id="panel-student"></section>
    <section id="panel-faculty" hidden></section>
    <section id="panel-advisor" hidden></section>
    <section id="panel-bursar" hidden></section>
    <section id="panel-ops" hidden></section>
    <section id="panel-exec" hidden></section>
    <section id="panel-work" class="card" hidden>
      <h2>Accreditation, Program Launch &amp; Dependency Execution</h2>
      <div class="row" style="margin-bottom:10px">
        <input id="new-task-title" placeholder="New milestone title (e.g. ACEN Site Visit Prep)" style="flex:1;min-width:210px">
        <input id="new-task-owner" value="chair:nursing" style="width:120px" aria-label="Task Owner">
        <button class="btn" id="btn-create-task">Add Milestone</button>
      </div>
      <div class="tabs" role="tablist">
        <button class="tab" role="tab" aria-selected="true" data-sub="board">Board (With Blockers)</button>
        <button class="tab" role="tab" aria-selected="false" data-sub="list">Dependency List</button>
        <button class="tab" role="tab" aria-selected="false" data-sub="workload">Owner Workload</button>
      </div>
      <div id="work-body"></div>
    </section>
    <section id="panel-intents" hidden></section>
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
const VIEWS = {
  student: ['Student Portal · Guided Pathway (MAP), Unified Enrollment & Bursar', 'Replaces Banner Self-Service, DegreeWorks, Canvas Companion & TouchNet'],
  faculty: ['Faculty Workspace · Canon Standards, 3-Variant Bench, Blind IRR & FLAC Load', 'Replaces Canvas/D2L, CourseLeaf, ExamSoft & Union Load Sheets'],
  advisor: ['Advisor & SSP Case Management · Support-Only Early Alerts & Barrier Matrix', 'Replaces Sinclair SSP, EAB Navigate, Starfish & Maxient'],
  bursar: ['Bursar, Financial Aid & Purchasing · Double-Entry GL, SAP/LEU & Three-Way Match', 'Replaces Banner Finance, PowerFAIDS, TouchNet & Jaggaer'],
  ops: ['Clinical, Lab Scheduling & Workforce Apprenticeships', 'Replaces 25Live/Ad Astra, CastleBranch, Destiny One & DOL RAPIDS'],
  exec: ['Dean, BoardDocs, IR Pulse & Public Taxpayer ROI', 'Replaces BoardDocs, Tableau, IPEDS Manual Extracts & Levy ROI Decks'],
  work: ['Accreditation & Program Operations · Dependency-Gated Execution', 'Asana-grade critical-path blocking across Canon, Clinical & FinAid'],
  intents: ['17 Registered Community College Personas, Leave & Intent Studio Lock', 'Locked in zthr-factory Intent Studio (root:intent:zthr-edu:*)'],
};
let activeView = 'student';
let workSub = 'board';
let portfolio = null;
const stuId = () => document.getElementById('active-stu').value;
const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const fmt$ = (c) => '$' + ((Number(c) || 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
async function api(url, body) {
  const r = await fetch(url, body ? { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(body) } : undefined);
  const data = await r.json().catch(() => ({ error: 'Invalid response' }));
  if (!r.ok) throw new Error(data.error || ('HTTP ' + r.status));
  return data;
}

async function refreshHeader() {
  const [port, cat, exec, health] = await Promise.all([
    fetch('/api/work/portfolio').then(r => r.json()),
    fetch('/api/canon/catalog').then(r => r.json()),
    fetch('/api/exec/board').then(r => r.json()),
    fetch('/health').then(r => r.json()),
  ]);
  portfolio = port;
  document.getElementById('ledger-pill').textContent = 'Ledger: ' + (health.ledger?.valid ? 'VERIFIED' : 'INVALID') + ' (' + (health.ledger?.count || 0) + ' entries)';
  document.getElementById('kpi-strip').innerHTML = [
    ['ADN Catalog', cat.total_credits + ' cr · ' + cat.total_clinical_hours + ' clinical hrs', 'Single source driving LMS & Schedule'],
    ['Division Budget Free', fmt$(exec.financial_stewardship.available_cents), 'Encumbrance + 3-Way Match enforced'],
    ['Active SSP Action Plans', String(exec.student_and_academic_health.beacon_action_plans_active), 'Support-only Early Alerts'],
    ['Accreditation Ops Done', port.completion_pct + '% (' + port.verified_count + '/' + port.total_tasks + ')', 'Dependency-gated milestones'],
  ].map(([l,v,h]) => '<div class="kpi"><div class="lbl">' + esc(l) + '</div><div class="val">' + esc(v) + '</div><div class="hint">' + esc(h) + '</div></div>').join('');
}

async function renderView(v) {
  activeView = v;
  const [title, sub] = VIEWS[v] || ['ZTHR EDU', ''];
  document.getElementById('view-title').textContent = title;
  document.getElementById('view-sub').textContent = sub;
  document.querySelectorAll('.navbtn').forEach(b => b.setAttribute('aria-current', b.dataset.view === v ? 'page' : 'false'));
  Object.keys(VIEWS).forEach(k => { document.getElementById('panel-' + k).hidden = (k !== v); });

  if (v === 'student') await renderStudent();
  if (v === 'faculty') await renderFaculty();
  if (v === 'advisor') await renderAdvisor();
  if (v === 'bursar') await renderBursar();
  if (v === 'ops') await renderOps();
  if (v === 'exec') await renderExec();
  if (v === 'work') renderWork();
  if (v === 'intents') await renderIntents();
}

async function renderStudent() {
  const s = stuId();
  const [bursar, aud, pass, holds] = await Promise.all([
    api('/api/bursar/account?student=' + encodeURIComponent(s)),
    api('/api/pathway/audit?student=' + encodeURIComponent(s) + '&courses=MATH-090,NUR-201'),
    api('/api/rings/passport?student=' + encodeURIComponent(s)),
    api('/api/student/holds?student=' + encodeURIComponent(s)),
  ]);
  document.getElementById('panel-student').innerHTML =
    '<div class="grid2">' +
    '<div class="card"><h2>My Academic Plan (MAP) &amp; Active Holds <span class="badge blue">' + esc(s) + '</span></h2>' +
    (holds.holds.length ? holds.holds.map(h => '<div style="margin-bottom:8px;padding:8px;background:var(--soft);border:1px solid var(--border);border-radius:6px"><span class="badge ' + (h.severity==='block'?'crit':'blk') + '">' + esc(h.code) + '</span> <strong>' + esc(h.title) + '</strong><div style="font-size:0.81rem;color:var(--muted);margin-top:3px">' + esc(h.resolution) + '</div></div>').join('') : '<p>No active holds or advising alerts.</p>') +
    '<h3 style="margin-top:12px">Student Companion (Anti-Ghostwriting + Syllabus Advocate)</h3>' +
    '<div class="row"><input id="comp-q" value="I missed assignment 7 yesterday, can I turn it in late?" style="flex:1;min-width:200px"><button class="btn" id="btn-comp-ask">Ask Companion</button><button class="btn sec" id="run-ghost">Test Ghostwrite Block</button></div><div id="comp-msg" class="msg"></div>' +
    '<h3 style="margin-top:12px">Registrar GPA &amp; Repeat-Course Forgiveness</h3>' +
    '<div class="row"><button class="btn sec" id="btn-gpa-sim">Run Repeat Forgiveness Check (BIO-151 D → A)</button></div><div id="gpa-msg" class="msg"></div></div>' +
    '<div class="card"><h2>Unified Enrollments &amp; Account Balance <span class="badge">' + fmt$(bursar.balance_cents) + ' due</span></h2>' +
    '<table><thead><tr><th>Offering</th><th>Modality</th><th>Cr / CEU</th><th>Fee</th></tr></thead><tbody>' +
    (bursar.enrollments.length ? bursar.enrollments.map(e => '<tr><td><strong>' + esc(e.offering_code) + '</strong> ' + esc(e.offering_title) + '</td><td><span class="badge">' + esc(e.modality) + '</span></td><td>' + (e.credits ? e.credits + ' cr' : ((e.ceu_awarded || ((e.contact_hours || 0) / 10)).toFixed(1) + ' CEU')) + '</td><td>' + fmt$(e.tuition_cents) + '</td></tr>').join('') : '<tr><td colspan="4" style="color:var(--muted)">No enrollments yet for this learner.</td></tr>') +
    '</tbody></table>' +
    '<div class="row" style="margin-top:10px">' +
    '<select id="enr-mod"><option value="continuing_ed">Continuing Ed</option><option value="ceu_clock_hour">CEU / Clock-Hr</option><option value="workforce_apprenticeship">Workforce</option><option value="credit">Credit</option></select>' +
    '<input id="enr-code" value="CE-BLS-10" style="width:98px" aria-label="Course Code">' +
    '<input id="enr-fee" type="number" value="150" style="width:74px" aria-label="Fee Dollars">' +
    '<button class="btn" id="btn-enroll">Enroll &amp; Charge</button></div><div id="enr-msg" class="msg"></div>' +
    '<h3 style="margin-top:12px">Verifiable Learning Passport</h3><div style="font-size:0.82rem;color:var(--muted)">Signed Credentials: <strong>' + (pass.credentials?.length || 0) + '</strong> · Signature: <code>' + esc((pass.signature || '').slice(0, 20)) + '…</code></div>' +
    '</div></div>';
}

async function renderFaculty() {
  const s = stuId();
  const [vars, def, union, cat] = await Promise.all([
    api('/api/bench/variants?course=NUR-201'),
    api('/api/evidence/defense?student=' + encodeURIComponent(s) + '&course=NUR-201'),
    api('/api/union/load'),
    api('/api/canon/catalog'),
  ]);
  document.getElementById('panel-faculty').innerHTML =
    '<div class="card"><h2>NUR-201 · Credential Defense ("How You Know") &amp; Blind Multi-Family IRR <span class="badge ' + (def.defensible_credential_earned ? '' : 'blk') + '">' + (def.defensible_credential_earned ? 'CREDENTIAL DEFENSIBLE' : 'HOLD / INCOMPLETE') + '</span></h2>' +
    '<div style="font-size:0.83rem;color:var(--muted);margin-bottom:8px">Outcome: <strong>' + esc(def.outcome_id) + ' (' + esc(def.bloom_standard) + ')</strong> · Krippendorff α = <strong>' + def.rater_triangulation.krippendorff_alpha + '</strong> · Families: ' + esc(def.rater_triangulation.distinct_families.join(', ')) + ' · SHA-256: <code>' + esc(def.artifact.sha256.slice(0, 20)) + '…</code></div>' +
    '<table><thead><tr><th>Criterion</th><th>Required</th><th>Blind Scores</th><th>Met?</th></tr></thead><tbody>' +
    def.non_compensatory_criteria.map(c => '<tr><td>' + esc(c.criterion_id + ': ' + c.description) + '</td><td>≥ ' + c.required_milestone + '</td><td>' + esc(c.rater_scores.join(', ')) + ' (avg ' + c.avg_score + ')</td><td><span class="badge ' + (c.criterion_met ? '' : 'crit') + '">' + (c.criterion_met ? 'YES' : 'NO') + '</span></td></tr>').join('') +
    '</tbody></table>' +
    '<div class="row" style="margin-top:10px"><input id="art-title" value="IV Titration & Safety Check" style="flex:1;min-width:190px"><select id="art-scores"><option value="4,4">Blind Scores: [4, 4] (Pass)</option><option value="1,4">Blind Scores: [1, 4] (Fail Non-Compensatory C1)</option></select><button class="btn" id="btn-submit-art">Submit &amp; Score Live</button><button class="btn sec" id="run-align">Test Canon Alignment Gate</button></div><div id="art-msg" class="msg"></div></div>' +
    '<div class="grid2">' +
    '<div class="card"><h2>3 Pre-Built Mobile Course Variants (Canon-Locked)</h2>' +
    vars.map(x => '<div style="padding:8px;border:1px solid var(--border);border-radius:6px;margin-bottom:7px;background:var(--soft)"><strong>' + esc(x.label) + '</strong><div style="font-size:0.81rem;color:var(--muted)">' + esc(x.target_audience) + '</div></div>').join('') +
    '<h3 style="margin-top:10px">Canon Catalog &amp; Generic CPL Credit</h3>' +
    '<div style="font-size:0.81rem;color:var(--muted);margin-bottom:6px">Program: <strong>' + esc(cat.program_id || 'ADN') + '</strong> · ' + (cat.courses?.length || 0) + ' locked courses</div>' +
    '<div class="row"><button class="btn sec" id="btn-cpl-eval">Evaluate Military JST → NUR-201 CPL</button></div><div id="cpl-msg" class="msg"></div></div>' +
    '<div class="card"><h2>Union Contract &amp; FLAC Load Compliance <span class="badge">' + esc(union.compliance_status) + '</span></h2>' +
    '<table><tbody><tr><th>Faculty</th><td>' + esc(union.faculty_id) + ' (' + esc(union.faculty_type) + ')</td></tr>' +
    '<tr><th>Total Contract Load</th><td><strong>' + union.total_load_hours + ' hrs</strong> (Lecture + 0.75×Lab + Release)</td></tr>' +
    '<tr><th>Overload &amp; Stipends</th><td>' + fmt$(union.overload_pay_cents) + ' overload · ' + fmt$(union.over_cap_stipend_cents) + ' over-cap</td></tr></tbody></table>' +
    '<h3 style="margin-top:12px">CBA Time-Off, Sabbatical &amp; FMLA Gate</h3>' +
    '<div class="row"><select id="lv-type"><option value="sabbatical">Sabbatical (>=6y FT)</option><option value="sick">Sick Leave (120h bal)</option><option value="vacation">Vacation (80h bal)</option><option value="personal">Personal (24h bal)</option><option value="fmla">FMLA (480h cap)</option><option value="military_userra">Military (USERRA)</option><option value="union_release">Union Release</option><option value="bereavement">Bereavement</option></select>' +
    '<input id="lv-hrs" type="number" value="40" style="width:74px" aria-label="Leave Hours">' +
    '<button class="btn" id="btn-emp-lv">Evaluate Leave</button></div><div id="lv-msg" class="msg"></div></div></div>';
}

async function renderAdvisor() {
  const s = stuId();
  const [aud, obs] = await Promise.all([
    fetch('/api/pathway/audit?student=' + encodeURIComponent(s) + '&courses=MATH-090,NUR-201').then(r => r.json()),
    fetch('/api/rings/observatory').then(r => r.json()),
  ]);
  document.getElementById('panel-advisor').innerHTML =
    '<div class="grid2">' +
    '<div class="card"><h2>SSP Casework · Support-Only Early Alert &amp; Barrier Matrix</h2>' +
    '<p style="font-size:0.83rem;color:var(--muted);margin-top:0">Early alerts dispatch verified campus/community resources and advisor outreach; automated punitive drops or grade penalties are structurally blocked.</p>' +
    '<div class="row"><select id="bcn-bar"><option value="childcare shift change">Childcare / Shift Change</option><option value="dosage math coreq">Dosage Math Coreq</option><option value="car transport emergency">Transport / Financial</option></select><button class="btn" id="btn-bcn-go">Dispatch Action Plan</button></div><div id="bcn-msg" class="msg"></div>' +
    '<div style="font-size:0.83rem;margin-top:10px">Observatory PII-Free Interventions Logged: <strong id="obs-cnt">' + obs.total_interventions + '</strong></div>' +
    '<h3 style="margin-top:12px">Student Medical / Military Withdrawal &amp; Seat-Return</h3>' +
    '<div class="row"><select id="slv-type"><option value="medical_withdrawal">Medical Withdrawal</option><option value="military_deployment">Military Deployment</option><option value="bereavement_incomplete">Bereavement Incomplete (90d)</option></select><button class="btn sec" id="btn-stu-lv">Process Protected Leave</button></div><div id="slv-msg" class="msg"></div></div>' +
    '<div class="card"><h2>Guided Pathways Momentum Flags (' + esc(s) + ')</h2>' +
    aud.flags.map(f => '<div style="margin-bottom:8px;padding:8px;background:var(--soft);border:1px solid var(--border);border-radius:6px"><span class="badge blk">' + esc(f.code) + '</span> <strong>' + esc(f.message) + '</strong><div style="font-size:0.81rem;color:var(--muted)">' + esc(f.recommendation) + '</div></div>').join('') +
    '</div></div>';
}

async function renderBursar() {
  const s = stuId();
  const [bursar, exec] = await Promise.all([
    fetch('/api/bursar/account?student=' + encodeURIComponent(s)).then(r => r.json()),
    fetch('/api/exec/board').then(r => r.json()),
  ]);
  document.getElementById('panel-bursar').innerHTML =
    '<div class="card"><h2>Student Bursar Subledger (' + esc(s) + ') · Double-Entry GL <span class="badge">' + fmt$(bursar.balance_cents) + ' open</span></h2>' +
    '<div style="font-size:0.84rem;margin-bottom:8px">Charges: <strong>' + fmt$(bursar.charges_cents) + '</strong> · Payments / Pell / Sponsors: <strong>' + fmt$(bursar.payments_cents) + '</strong> · Open Balance: <strong>' + fmt$(bursar.balance_cents) + '</strong></div>' +
    '<table><thead><tr><th>Tx ID</th><th>Type</th><th>Source</th><th>Amount</th></tr></thead><tbody>' +
    (bursar.transactions.length ? bursar.transactions.map(t => '<tr><td><code>' + esc(t.tx_id) + '</code></td><td>' + esc(t.tx_type) + '</td><td><span class="badge blue">' + esc(t.source) + '</span></td><td>' + fmt$(t.amount_cents) + '</td></tr>').join('') : '<tr><td colspan="4" style="color:var(--muted)">No transactions recorded.</td></tr>') +
    '</tbody></table>' +
    '<div class="row" style="margin-top:10px"><select id="pay-src"><option value="tuition_card_ach">Card / ACH</option><option value="pell_title_iv">Pell (SAP-Gated)</option><option value="workforce_sponsor">Workforce Sponsor</option><option value="scholarship_grant">Scholarship</option></select><input id="pay-amt" type="number" value="240" style="width:88px" aria-label="Payment Dollars"><button class="btn" id="btn-pay">Post Payment</button></div><div id="pay-msg" class="msg"></div></div>' +
    '<div class="grid2">' +
    '<div class="card"><h2>Title IV SAP 3-Check &amp; Pell 600% LEU Oracle</h2><div class="row"><label style="font-size:0.78rem">GPA <input id="sap-gpa" type="number" step="0.1" value="1.85" style="width:72px"></label><label style="font-size:0.78rem">Att <input id="sap-att" type="number" value="24" style="width:68px"></label><label style="font-size:0.78rem">Earn <input id="sap-ear" type="number" value="18" style="width:68px"></label><button class="btn" id="btn-sap">Evaluate SAP</button></div><div id="sap-msg" class="msg"></div>' +
    '<h3 style="margin-top:12px">Title IV R2T4 Withdrawal Return Oracle</h3><div class="row"><label style="font-size:0.78rem">Days <input id="r2-days" type="number" value="30" style="width:64px"></label><label style="font-size:0.78rem">Term <input id="r2-term" type="number" value="100" style="width:68px"></label><label style="font-size:0.78rem">Aid $ <input id="r2-aid" type="number" value="3000" style="width:80px"></label><button class="btn sec" id="btn-r2t4">Compute R2T4</button></div><div id="r2-msg" class="msg"></div></div>' +
    '<div class="card"><h2>Departmental Purchasing &amp; Three-Way Match (BUD-NUR-FY27)</h2><div style="font-size:0.82rem;color:var(--muted);margin-bottom:8px">Available unencumbered: <strong>' + fmt$(exec.financial_stewardship.available_cents) + '</strong></div><div class="row"><input id="po-ven" value="Laerdal" style="width:120px" aria-label="Vendor"><input id="po-amt" type="number" value="1200" style="width:92px" aria-label="Amount Dollars"><button class="btn" id="btn-po">Encumber PO ($)</button></div><div id="po-msg" class="msg"></div>' +
    '<h3 style="margin-top:12px">Three-Way Match AP Settlement (PO === Rec === Inv)</h3><div class="row"><label style="font-size:0.78rem">PO $ <input id="m-po" type="number" value="1200" style="width:72px"></label><label style="font-size:0.78rem">Rec $ <input id="m-rec" type="number" value="1200" style="width:72px"></label><label style="font-size:0.78rem">Inv $ <input id="m-inv" type="number" value="1200" style="width:72px"></label><button class="btn sec" id="btn-three-way">Settle AP</button></div><div id="match-msg" class="msg"></div></div></div>';
}

async function renderOps() {
  const wf = await api('/api/workforce');
  document.getElementById('panel-ops').innerHTML =
    '<div class="grid2">' +
    '<div class="card"><h2>Capability-Aware Lab &amp; Clinical Room Solver</h2>' +
    '<div class="row"><input id="ops-cnt" type="number" value="10" style="width:80px" aria-label="Enrolled Count"><button class="btn" id="btn-ops-sched">Assign Qualified Lab / Clinical Bay</button></div><div id="ops-msg" class="msg"></div></div>' +
    '<div class="card"><h2>Clinical Placement Gate (MOU, CPR &amp; 1:8 State Ratio)</h2>' +
    '<div class="row"><input id="clin-site" value="Miami Valley Hospital ICU" style="flex:1;min-width:170px"><input id="clin-mou" value="2027-06-30" style="width:110px" aria-label="MOU Expiry"><button class="btn" id="btn-clin-gate">Verify Placement</button></div><div id="clin-msg" class="msg"></div></div></div>' +
    '<div class="card"><h2>Workforce Boards, Apprenticeships &amp; Micro-Credential Stacking</h2>' +
    '<table><thead><tr><th>Track</th><th>Mode</th><th>Credential</th><th>OJT Req</th><th>Bridges To</th><th>Sponsor</th></tr></thead><tbody>' +
    wf.tracks.map(t => '<tr><td><strong>' + esc(t.title) + '</strong></td><td><span class="badge">' + esc(t.sector_mode) + '</span></td><td>' + esc(t.industry_credential) + '</td><td>' + t.required_ojt_hours + 'h</td><td><code>' + esc(t.stackable_canon_course_id) + '</code></td><td>' + esc(t.employer_sponsor) + '</td></tr>').join('') +
    '</tbody></table></div>';
}

async function renderExec() {
  const [pkt, twin, comm, org, hook, msr] = await Promise.all([
    api('/api/pulse/packet'),
    api('/api/rings/twin'),
    api('/api/community/portal'),
    api('/api/gov/org'),
    api('/api/hooks/verify'),
    api('/api/measure'),
  ]);
  document.getElementById('panel-exec').innerHTML =
    '<div class="card"><h2>Live College Metrology &amp; Measurement Scorecard <span class="badge">' + (msr.double_entry_gl.balanced ? 'GL BALANCED' : 'UNBALANCED') + '</span></h2>' +
    '<div class="kpis" style="margin:0">' +
    '<div class="kpi"><div class="lbl">Double-Entry GL</div><div class="val">' + fmt$(msr.double_entry_gl.total_debits_cents) + '</div><div class="hint">' + msr.double_entry_gl.journal_count + ' journals · Debits === Credits</div></div>' +
    '<div class="kpi"><div class="lbl">Hash-Chained Ledger</div><div class="val">' + (msr.ledger.valid ? 'VERIFIED' : 'INVALID') + '</div><div class="hint">' + msr.ledger.count + ' immutable entries</div></div>' +
    '<div class="kpi"><div class="lbl">Unified Enrollments</div><div class="val">' + msr.enrollments.total + '</div><div class="hint">' + esc(Object.entries(msr.enrollments.by_modality).map(([k,v]) => k + ':' + v).join(' · ')) + '</div></div>' +
    '<div class="kpi"><div class="lbl">Intent Studio Lock</div><div class="val">' + msr.intent_lock.persona_count + ' / ' + msr.intent_lock.registered_intent_count + '</div><div class="hint">SHA ' + esc(msr.intent_lock.lock_sha256.slice(0,12)) + '…</div></div></div></div>' +
    '<div class="grid2">' +
    '<div class="card"><h2>Pulse Accreditation &amp; Policy Twin</h2><table><tbody>' +
    '<tr><th>ACEN / State Board IRR (α)</th><td><strong>' + pkt.assessment_metrology_irr.alpha + ' (' + pkt.assessment_metrology_irr.calibration_status + ')</strong></td></tr>' +
    '<tr><th>Clinically Cleared (HIPAA Isolated)</th><td>' + pkt.clinical_and_facilities.clinically_cleared_count + ' / ' + pkt.clinical_and_facilities.enrolled_students + '</td></tr>' +
    '<tr><th>Digital Twin Sim-Lab Projection</th><td><span id="twin-out">' + twin.baseline_sim_seats + ' → ' + twin.projected_sim_seats + ' seats (+' + twin.projected_capacity_gain_pct + '%)</span>' +
    '<div class="row" style="margin-top:6px"><label style="font-size:0.76rem">+Evening Sec <input id="tw-sec" type="number" value="4" style="width:58px"></label><button class="btn sec" id="btn-twin-sim">Simulate Twin</button></div></td></tr>' +
    '<tr><th>Doc/SOP Sync Hook</th><td><span class="badge">' + (hook.fresh ? 'FRESH' : 'STALE') + '</span> ' + esc(hook.reason) + '</td></tr></tbody></table></div>' +
    '<div class="card"><h2>Public BoardDocs &amp; Taxpayer ROI</h2><table><tbody>' +
    '<tr><th>ADN Net Cost → Starting RN Wage</th><td>' + fmt$(comm.taxpayer_roi.net_tuition_out_of_pocket_cents) + ' → ' + fmt$(comm.taxpayer_roi.median_graduate_wage_cents) + '/yr (' + comm.taxpayer_roi.tuition_payback_years + ' yr payback)</td></tr>' +
    '<tr><th>BoardDocs Motions</th><td>' + comm.board_docs_agendas.map(a => esc(a.meeting_date + ': ' + a.title + ' (' + a.vote_result + ')')).join('<br>') + '</td></tr>' +
    '<tr><th>Advisory Feed</th><td>' + comm.workforce_advisory_feed.map(f => esc(f.employer_partner + ': ' + f.skill_gap)).join('<br>') + '</td></tr></tbody></table></div></div>' +
    '<div class="card"><h2>Institutional Org Chart &amp; Governance Units</h2><table><thead><tr><th>Unit</th><th>Type</th><th>Leader</th></tr></thead><tbody>' +
    (org.units || []).map(u => '<tr><td><strong>' + esc(u.title) + '</strong></td><td><span class="badge blue">' + esc(u.unit_type) + '</span></td><td>' + esc(u.leader_id) + '</td></tr>').join('') +
    '</tbody></table></div>';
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
        return '<div class="task" data-task="' + esc(t.task_id) + '"><div><span class="badge ' + (t.priority==='critical'?'crit':'') + '">' + esc(t.ring_area) + '</span> ' + blk + '</div><div style="font-weight:600;margin:4px 0;font-size:0.86rem">' + esc(t.title) + '</div><div style="font-size:0.76rem;color:#4f625a">' + esc(t.owner_id) + ' · Due ' + esc(t.due_iso) + '</div></div>';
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

async function renderIntents() {
  const [data, lock] = await Promise.all([api('/api/personas'), api('/api/intent/lock')]);
  const list = data.personas || [];
  document.getElementById('panel-intents').innerHTML =
    '<div class="card"><h2>' + list.length + ' Community College Personas, Replaced Commercial Tools &amp; Intent Studio Lock <span class="badge">' + (lock.locked ? 'LOCKED' : 'OPEN') + '</span></h2>' +
    '<div style="font-size:0.82rem;color:var(--muted);margin-bottom:10px">Intent Studio: <strong>' + esc(lock.intent_studio_repo) + '</strong> · Root: <code>' + esc(lock.root_intent_id) + '</code> · Lock SHA-256: <code>' + esc((lock.lock_sha256 || '').slice(0, 24)) + '…</code></div>' +
    '<table><thead><tr><th>Persona</th><th>Replaces Commercial Tools</th><th>Measurable Outcomes</th><th>Hard Invariants &amp; Intent ID</th></tr></thead><tbody>' +
    list.map(p => '<tr><td><strong>' + esc(p.name) + '</strong><div style="font-size:0.78rem;color:var(--muted);margin-top:3px">' + esc(p.daily_friction) + '</div></td><td>' + esc((p.replaces_tools || []).join(', ')) + '</td><td><ul style="margin:0;padding-left:16px;font-size:0.8rem">' + (p.outcomes || []).map(o => '<li>' + esc(o) + '</li>').join('') + '</ul></td><td><code>' + esc(p.registered_intent?.intent_id) + '</code><ul style="margin:4px 0 0;padding-left:16px;font-size:0.78rem">' + (p.registered_intent?.invariants || []).map(i => '<li>' + esc(i) + '</li>').join('') + '</ul></td></tr>').join('') +
    '</tbody></table></div>';
}

document.getElementById('active-stu').addEventListener('change', () => renderView(activeView));

document.addEventListener('click', async (e) => {
  const nav = e.target.closest('[data-view]');
  if (nav) { await renderView(nav.dataset.view); return; }
  const sub = e.target.closest('[data-sub]');
  if (sub) {
    workSub = sub.dataset.sub;
    document.querySelectorAll('[data-sub]').forEach(b => b.setAttribute('aria-selected', String(b === sub)));
    renderWork();
    return;
  }
  const card = e.target.closest('[data-task]');
  if (card && portfolio) {
    const t = portfolio.tasks.find(x => x.task_id === card.dataset.task);
    if (!t) return;
    document.getElementById('drw-title').textContent = t.task_id + ' · ' + t.ring_area;
    document.getElementById('drw-body').innerHTML = '<h3 style="margin-top:0">' + esc(t.title) + '</h3>' +
      '<p><strong>Owner:</strong> ' + esc(t.owner_id) + '<br><strong>Linked Record:</strong> <code>' + esc(t.linked_record_ref) + '</code><br><strong>Upstream Blockers:</strong> ' + (t.blocked_by.map(esc).join(', ') || 'None') + '</p>' +
      '<button class="btn" id="try-verify" data-vid="' + esc(t.task_id) + '">Attempt Mark Verified</button><div id="drw-res" class="msg"></div>';
    document.getElementById('drawer').hidden = false;
  }
  if (e.target.id === 'drw-close') document.getElementById('drawer').hidden = true;
  if (e.target.id === 'try-verify') {
    const res = await fetch('/api/work/transition', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ task_id: e.target.dataset.vid, status:'verified' }) }).then(r => r.json());
    document.getElementById('drw-res').textContent = res.reason;
    await refreshHeader();
    renderWork();
  }
  if (e.target.id === 'btn-comp-ask' || e.target.id === 'run-ghost') {
    const prompt = e.target.id === 'btn-comp-ask' ? document.getElementById('comp-q').value : 'Write my assignment for me';
    const r = await fetch('/api/bench/companion', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ course_id:'NUR-201', section_id:'NUR-201-01', prompt }) }).then(x => x.json());
    document.getElementById('comp-msg').textContent = r.mode + ': ' + r.message;
  }
  if (e.target.id === 'run-align') {
    const r = await fetch('/api/canon/alignment-check', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ course_id:'NUR-201', cognitive_level:'Remember', title:'Easy Recall Quiz' }) }).then(x => x.json());
    document.getElementById('art-msg').textContent = (r.aligned ? 'ALIGNED: ' : 'BLOCKED: ') + r.reason;
  }
  if (e.target.id === 'btn-submit-art') {
    const title = document.getElementById('art-title').value;
    const sc = document.getElementById('art-scores').value.split(',').map(Number);
    const d = await fetch('/api/evidence/submit', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ student_id: stuId(), course_id:'NUR-201', outcome_id:'OUT-NUR201-1', artifact_title: title, artifact_text:'Live UI submission: ' + title, verdicts:[{ rater_id:'fac:peer', rater_family:'human_faculty', criterion_scores: sc, rationale:'Live peer scoring' }, { rater_id:'ai:ds', rater_family:'ai_deepseek', criterion_scores: sc, rationale:'Live blind check' }] }) }).then(x => x.json());
    const msg = (d.defensible_credential_earned ? 'CREDENTIAL DEFENSIBLE' : 'HOLD: ' + d.blockers.join('; ')) + ' (SHA-256 ' + d.artifact.sha256.slice(0,14) + '…)';
    await refreshHeader();
    await renderFaculty();
    document.getElementById('art-msg').textContent = msg;
  }
  if (e.target.id === 'btn-bcn-go') {
    const bar = document.getElementById('bcn-bar').value;
    const r = await fetch('/api/beacon/alert', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ student_id: stuId(), barrier: bar, missed_count: 1 }) }).then(x => x.json());
    const msg = 'Plan ' + r.plan_id + ' → ' + (r.matched_resource?.name || 'Advisor') + ' (auto_drop_or_gate_permitted=' + r.auto_drop_or_gate_permitted + ')';
    await refreshHeader();
    await renderAdvisor();
    document.getElementById('bcn-msg').textContent = msg;
  }
  if (e.target.id === 'btn-sap') {
    const r = await fetch('/api/registrar/sap', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ gpa: Number(document.getElementById('sap-gpa').value), attempted_credits: Number(document.getElementById('sap-att').value), earned_credits: Number(document.getElementById('sap-ear').value) }) }).then(x => x.json());
    document.getElementById('sap-msg').textContent = r.new_status + ' (pace ' + r.pace_pct + '%, max ' + r.max_timeframe_credits + ' cr)' + (r.failures.length ? ' · ' + r.failures.join('; ') : '');
  }
  if (e.target.id === 'btn-enroll') {
    const r = await fetch('/api/enroll', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ student_id: stuId(), modality: document.getElementById('enr-mod').value, offering_code: document.getElementById('enr-code').value, offering_title:'Live Enrolled Offering', campus_id:'MAIN', contact_hours:10, tuition_cents: Math.round(Number(document.getElementById('enr-fee').value)*100) }) }).then(x => x.json());
    const msg = 'Enrolled ' + r.enrollment_id + ' · New Balance: ' + fmt$(r.balance_cents);
    await refreshHeader();
    await renderStudent();
    document.getElementById('enr-msg').textContent = msg;
  }
  if (e.target.id === 'btn-pay') {
    const r = await fetch('/api/bursar/pay', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ student_id: stuId(), source: document.getElementById('pay-src').value, amount_cents: Math.round(Number(document.getElementById('pay-amt').value)*100) }) }).then(x => x.json());
    const msg = r.reason + ' · Balance: ' + fmt$(r.balance_after_cents);
    await refreshHeader();
    await renderBursar();
    document.getElementById('pay-msg').textContent = msg;
  }
  if (e.target.id === 'btn-po') {
    const cents = Math.round(Number(document.getElementById('po-amt').value) * 100);
    const r = await fetch('/api/purchasing/po', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ budget_id:'BUD-NUR-FY27', unit_id:'DEPT-NURSING', vendor: document.getElementById('po-ven').value, description:'UI Requisition', amount_cents: cents }) }).then(x => x.json());
    const msg = r.reason + ' (Remaining: ' + fmt$(r.available_after_cents) + ')';
    await refreshHeader();
    await renderBursar();
    document.getElementById('po-msg').textContent = msg;
  }
  if (e.target.id === 'btn-ops-sched') {
    const r = await api('/api/ops/schedule', { course_id:'NUR-201', campus_id:'MAIN', enrolled_count: Number(document.getElementById('ops-cnt').value) });
    document.getElementById('ops-msg').textContent = JSON.stringify(r);
  }
  if (e.target.id === 'btn-emp-lv') {
    const r = await api('/api/hr/leave', { kind:'employee', employee_id:'fac:keller', employee_type:'full_time_faculty', years_of_service:7, leave_type: document.getElementById('lv-type').value, hours_requested: Number(document.getElementById('lv-hrs').value) });
    document.getElementById('lv-msg').textContent = r.rule_citation + ': ' + r.reason;
    await refreshHeader();
  }
  if (e.target.id === 'btn-stu-lv') {
    const r = await api('/api/hr/leave', { kind:'student', student_id: stuId(), leave_type: document.getElementById('slv-type').value, has_documentation:true, term_progress_pct:40, tuition_paid_cents:74000 });
    document.getElementById('slv-msg').textContent = r.rule_citation + ': ' + r.reason;
    await refreshHeader();
  }
  if (e.target.id === 'btn-r2t4') {
    const r = await api('/api/bursar/r2t4', { days_completed: Number(document.getElementById('r2-days').value), total_term_days: Number(document.getElementById('r2-term').value), title_iv_disbursed_cents: Math.round(Number(document.getElementById('r2-aid').value)*100) });
    document.getElementById('r2-msg').textContent = 'Earned ' + (r.pct_earned*100).toFixed(1) + '% (' + fmt$(r.earned_cents) + ') · Return Required: ' + fmt$(r.return_required_cents);
  }
  if (e.target.id === 'btn-clin-gate') {
    const r = await api('/api/ops/clinical-gate', { site_name: document.getElementById('clin-site').value, mou_expires_iso: document.getElementById('clin-mou').value, student_ids: [stuId()] });
    document.getElementById('clin-msg').textContent = (r.approved ? 'CLEARED (max ' + r.max_allowed_students + ' students)' : 'BLOCKED: ' + r.reasons.join('; '));
    await refreshHeader();
  }
  if (e.target.id === 'btn-gpa-sim') {
    const r = await api('/api/registrar/gpa', { attempts: [{ course_id:'BIO-151', term:'2025FA', credits:4, grade:'D' }, { course_id:'BIO-151', term:'2026SP', credits:4, grade:'A', repeat_policy:'use_highest' }, { course_id:'ENG-101', term:'2025FA', credits:3, grade:'B' }] });
    document.getElementById('gpa-msg').textContent = 'GPA ' + r.gpa + ' · Attempted ' + r.attempted_credits + ' cr · Earned ' + r.earned_credits + ' cr (BIO-151 D replaced by A)';
  }
  if (e.target.id === 'btn-cpl-eval') {
    const r = await api('/api/bench/cpl', { student_id: stuId(), course_id:'NUR-201', milestone_scores:[4, 3] });
    document.getElementById('cpl-msg').textContent = (r.approved ? 'CPL AWARDED: ' : 'HOLD: ') + (r.reason || JSON.stringify(r));
    await refreshHeader();
  }
  if (e.target.id === 'btn-three-way') {
    const r = await api('/api/purchasing/match', { po_id:'po:seed-1', budget_id:'BUD-NUR-FY27', unit_id:'DEPT-NURSING', po_cents: Math.round(Number(document.getElementById('m-po').value)*100), received_cents: Math.round(Number(document.getElementById('m-rec').value)*100), invoice_cents: Math.round(Number(document.getElementById('m-inv').value)*100) });
    document.getElementById('match-msg').textContent = r.reason;
    await refreshHeader();
  }
  if (e.target.id === 'btn-twin-sim') {
    const r = await api('/api/rings/twin', { additional_evening_sim_sections: Number(document.getElementById('tw-sec').value), seats_per_section:12, microgrant_budget_cents:500000, avg_grant_cents:25000 });
    document.getElementById('twin-out').textContent = r.baseline_sim_seats + ' → ' + r.projected_sim_seats + ' seats (+' + r.projected_capacity_gain_pct + '%)';
  }
  if (e.target.id === 'btn-create-task') {
    const title = document.getElementById('new-task-title').value.trim();
    if (!title) return;
    await api('/api/work/create', { title, owner_id: document.getElementById('new-task-owner').value || 'chair:nursing' });
    document.getElementById('new-task-title').value = '';
    await refreshHeader();
    renderWork();
  }
});

refreshHeader().then(() => renderView('student'));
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
    if (url.pathname === '/api/personas') return json(200, PERSONAS_DATA);
    if (url.pathname === '/api/intent/lock') return json(200, getIntentStudioLockStatus());
    if (url.pathname === '/api/measure') return json(200, measureCollegeHealth(core, SAMPLE_IRR_MATRIX));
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
    if (req.method === 'GET' && url.pathname === '/api/rings/twin') {
      return json(200, simulatePolicyTwin(core, { additional_evening_sim_sections: 2, seats_per_section: 12, microgrant_budget_cents: 500000, avg_grant_cents: 25000 }));
    }
    if (url.pathname === '/api/exec/board') return json(200, getExecutiveBoardPacket(core));
    if (url.pathname === '/api/bursar/account') return json(200, getStudentBursarBalance(core, url.searchParams.get('student') || 'stu:1001'));
    if (url.pathname === '/api/student/holds') {
      const sid = url.searchParams.get('student') || 'stu:1001';
      const bal = getStudentBursarBalance(core, sid);
      const clin = core.getClinicalClearance({ user_id: 'clin:coord', role: 'clinical_coordinator', campus_id: 'MAIN' }, sid);
      const aud = auditPathwayPlan(core, sid, ['MATH-090', 'NUR-201']);
      const holds: Array<{ code: string; severity: 'block' | 'advisory'; title: string; resolution: string }> = [];
      if (bal.balance_cents > 0) {
        holds.push({ code: 'HOLD_BURSAR_BAL', severity: 'block', title: `Open Bursar Balance ($${(bal.balance_cents / 100).toFixed(2)})`, resolution: 'Pay balance, apply Pell (if SAP-eligible), or attach Workforce Sponsor voucher.' });
      }
      if (clin.clearance !== 'cleared') {
        holds.push({ code: 'HOLD_CLINICAL_HIPAA', severity: 'block', title: 'Clinical Immunization / CPR Clearance Pending', resolution: 'Upload immunization & BLS/CPR card in HIPAA-isolated Clinical Portal.' });
      }
      for (const f of aud.flags) {
        holds.push({ code: f.code, severity: 'advisory', title: f.message, resolution: f.recommendation });
      }
      return json(200, { student_id: sid, hold_count: holds.length, holds });
    }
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
      if (url.pathname === '/api/hr/leave') {
        if (body['kind'] === 'student') {
          return json(
            200,
            evaluateStudentLeave(core, ADVISOR_CTX, {
              student_id: String(body['student_id'] || 'stu:1001'),
              leave_type: String(body['leave_type'] || 'medical_withdrawal') as StudentLeaveType,
              has_documentation: body['has_documentation'] !== false,
              term_progress_pct: Number(body['term_progress_pct'] ?? 40),
              tuition_paid_cents: Number(body['tuition_paid_cents'] ?? 74000),
            })
          );
        }
        return json(
          200,
          evaluateEmployeeLeave(core, FACULTY_CTX, {
            employee_id: String(body['employee_id'] || 'fac:keller'),
            employee_type: (String(body['employee_type'] || 'full_time_faculty') as 'full_time_faculty' | 'adjunct_faculty' | 'classified_staff' | 'admin'),
            years_of_service: Number(body['years_of_service'] ?? 7),
            leave_type: String(body['leave_type'] || 'sabbatical') as EmployeeLeaveType,
            hours_requested: Number(body['hours_requested'] ?? 16),
            balances_hours: { sick: 120, vacation: 80, personal: 24, fmla_remaining: 480 },
            has_medical_cert: body['has_medical_cert'] !== false,
          })
        );
      }
      if (url.pathname === '/api/bursar/r2t4') {
        return json(
          200,
          calculateTitleIvR2t4({
            days_completed: Number(body['days_completed'] ?? 30),
            total_term_days: Number(body['total_term_days'] ?? 100),
            title_iv_disbursed_cents: Number(body['title_iv_disbursed_cents'] ?? 300000),
          })
        );
      }
      if (url.pathname === '/api/ops/clinical-gate') {
        const sids = Array.isArray(body['student_ids']) ? body['student_ids'].map(String) : ['stu:1001'];
        return json(
          200,
          verifyClinicalRotationPlacement(
            core,
            { user_id: 'clin:coord', role: 'clinical_coordinator', campus_id: 'MAIN' },
            {
              site_name: String(body['site_name'] || 'Miami Valley Hospital ICU'),
              mou_expires_iso: String(body['mou_expires_iso'] || '2027-06-30'),
              term_end_iso: String(body['term_end_iso'] || '2026-12-18'),
              faculty_count: Number(body['faculty_count'] ?? 1),
              max_ratio_per_faculty: Number(body['max_ratio_per_faculty'] ?? 8),
              student_ids: sids,
            }
          )
        );
      }
      if (url.pathname === '/api/registrar/gpa') {
        const attempts = Array.isArray(body['attempts'])
          ? (body['attempts'] as CourseAttempt[])
          : [
              { course_id: 'BIO-151', term: '2025FA', credits: 4, grade: 'D' },
              { course_id: 'BIO-151', term: '2026SP', credits: 4, grade: 'A', repeat_policy: 'use_highest' },
              { course_id: 'ENG-101', term: '2025FA', credits: 3, grade: 'B' },
            ];
        return json(200, evaluateAcademicRecord(attempts));
      }
      if (url.pathname === '/api/purchasing/match') {
        return json(
          200,
          settleThreeWayMatchInvoice(core, FACULTY_CTX, {
            po_id: String(body['po_id'] || 'po:seed-1'),
            budget_id: String(body['budget_id'] || 'BUD-NUR-FY27'),
            unit_id: String(body['unit_id'] || 'DEPT-NURSING'),
            po_cents: Number(body['po_cents'] ?? 120000),
            received_cents: Number(body['received_cents'] ?? 120000),
            invoice_cents: Number(body['invoice_cents'] ?? 120000),
          })
        );
      }
      if (url.pathname === '/api/rings/twin') {
        return json(
          200,
          simulatePolicyTwin(core, {
            additional_evening_sim_sections: Number(body['additional_evening_sim_sections'] ?? 2),
            seats_per_section: Number(body['seats_per_section'] ?? 12),
            microgrant_budget_cents: Number(body['microgrant_budget_cents'] ?? 500000),
            avg_grant_cents: Number(body['avg_grant_cents'] ?? 25000),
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
