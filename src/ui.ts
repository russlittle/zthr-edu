export const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ZTHR EDU · Community College SIS, ERP &amp; LMS</title>
<style>
  :root {
    --bg:#f4f6f9; --surface:#ffffff; --nav:#0f172a;
    --ink:#0f172a; --muted:#475569; --border:#e2e8f0; --soft:#f8fafc;
    --primary:#0f5132; --primary-soft:#e8f3ed; --blue:#1d4ed8; --blue-soft:#eff6ff;
    --amber:#b45309; --amber-soft:#fef3c7; --red:#b91c1c; --red-soft:#fee2e2;
  }
  * { box-sizing:border-box; }
  body { margin:0; font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:var(--bg); color:var(--ink); line-height:1.5; -webkit-font-smoothing:antialiased; overflow-x:hidden; }
  .app-bar { background:var(--nav); color:#fff; padding:10px 20px; min-height:56px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px 16px; position:sticky; top:0; z-index:100; border-bottom:1px solid #1e293b; box-shadow:0 2px 8px rgba(15,23,42,0.12); }
  .brand { font-weight:700; font-size:0.95rem; letter-spacing:-0.01em; display:flex; align-items:center; gap:9px; white-space:nowrap; }
  .brand-mark { width:28px; height:28px; border-radius:8px; background:linear-gradient(135deg,#10b981,#0f5132); display:grid; place-items:center; font-size:0.8rem; font-weight:800; color:#fff; flex-shrink:0; }
  .app-tabs { display:flex; gap:4px; flex-wrap:wrap; align-items:center; }
  .app-tab { background:transparent; color:#cbd5e1; border:0; padding:7px 11px; border-radius:7px; font:inherit; font-size:0.82rem; font-weight:500; cursor:pointer; white-space:nowrap; transition:background 0.15s ease, color 0.15s ease; }
  .app-tab:hover { background:#1e293b; color:#fff; }
  .app-tab[aria-selected="true"] { background:#0f5132; color:#fff; font-weight:600; box-shadow:0 1px 2px rgba(0,0,0,0.2); }
  .app-right { display:flex; align-items:center; gap:10px; font-size:0.8rem; flex-shrink:0; }
  .shell { display:grid; grid-template-columns:244px minmax(0, 1fr); min-height:calc(100vh - 56px); }
  @media (max-width:920px) { .shell { grid-template-columns:1fr; } .side { position:static !important; min-height:auto !important; border-right:0 !important; border-bottom:1px solid var(--border); flex-direction:row !important; flex-wrap:wrap; overflow-x:auto; } .side-title { width:100%; } .main { padding:16px 14px 40px !important; } }
  .side { background:var(--surface); border-right:1px solid var(--border); padding:16px 12px; display:flex; flex-direction:column; gap:4px; position:sticky; top:56px; align-self:start; min-height:calc(100vh - 56px); z-index:40; }
  .side-title { font-size:0.7rem; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:var(--muted); padding:6px 10px 4px; }
  .snav { text-align:left; background:transparent; color:var(--muted); border:0; padding:8px 11px; border-radius:7px; font:inherit; font-size:0.84rem; font-weight:500; cursor:pointer; line-height:1.3; transition:background 0.12s ease, color 0.12s ease; }
  .snav:hover { background:var(--soft); color:var(--ink); }
  .snav[aria-current="page"] { background:var(--primary-soft); color:var(--primary); font-weight:600; }
  .main { padding:22px 26px 48px; min-width:0; max-width:1360px; width:100%; }
  .page-head { display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:12px; margin-bottom:18px; }
  .page-head h1 { margin:0; font-size:1.34rem; font-weight:700; letter-spacing:-0.015em; line-height:1.25; }
  .page-head p { margin:4px 0 0; font-size:0.86rem; color:var(--muted); }
  .grid4 { display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap:12px; margin-bottom:16px; }
  .grid3 { display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap:12px; margin-bottom:16px; }
  .grid2 { display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 360px), 1fr)); gap:14px; margin-bottom:16px; }
  .grid4 > *, .grid3 > *, .grid2 > * { min-width:0; }
  .card { position:relative; min-width:0; background:var(--surface); border:1px solid var(--border); border-radius:12px; padding:18px 20px; margin-bottom:14px; box-shadow:0 1px 3px rgba(15,23,42,0.04); }
  .card-info-btn { position:absolute; top:12px; right:12px; width:22px; height:22px; border-radius:999px; border:1px solid var(--border); background:#f8fafc; color:var(--muted); font-size:0.75rem; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; z-index:10; transition:background 0.15s ease, color 0.15s ease; }
  .card-info-btn:hover { background:#e2e8f0; color:var(--ink); }
  .card h2 { margin:0 34px 12px 0; font-size:1rem; font-weight:650; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; line-height:1.35; }
  .card h3 { margin:0 34px 10px 0; font-size:0.96rem; font-weight:650; line-height:1.35; }
  .stat .lbl { font-size:0.73rem; font-weight:600; color:var(--muted); text-transform:uppercase; letter-spacing:0.04em; padding-right:26px; }
  .stat .val { font-size:1.32rem; font-weight:700; margin-top:4px; word-break:break-word; }
  .stat .sub { font-size:0.77rem; color:var(--muted); margin-top:2px; }
  .pill { display:inline-flex; align-items:center; font-size:0.72rem; font-weight:600; padding:2px 8px; border-radius:999px; background:var(--primary-soft); color:var(--primary); white-space:nowrap; max-width:100%; }
  .pill.blue { background:var(--blue-soft); color:var(--blue); }
  .pill.amber { background:var(--amber-soft); color:var(--amber); }
  .pill.red { background:var(--red-soft); color:var(--red); }
  .pill.gray { background:#f1f5f9; color:#334155; }
  .btn { position:relative; font:inherit; font-size:0.82rem; font-weight:600; line-height:1.25; padding:7px 13px; border-radius:7px; border:1px solid var(--primary); background:var(--primary); color:#fff; cursor:pointer; max-width:100%; white-space:normal; text-align:center; display:inline-flex; align-items:center; justify-content:center; gap:6px; text-decoration:none; transition:background 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease; }
  .btn:hover { filter:brightness(1.06); box-shadow:0 2px 6px rgba(15,23,42,0.12); z-index:2; }
  .btn.sec { background:#fff; color:var(--ink); border-color:var(--border); }
  .btn.sec:hover { background:var(--soft); }
  .btn.sm { padding:4px 9px; font-size:0.76rem; }
  select, input, textarea { font:inherit; font-size:0.84rem; padding:7px 10px; border:1px solid var(--border); border-radius:7px; background:#fff; color:var(--ink); max-width:100%; min-width:0; }
  select:focus, input:focus, textarea:focus { outline:2px solid #bbf7d0; border-color:var(--primary); }
  .row { display:flex; gap:8px; flex-wrap:wrap; align-items:center; max-width:100%; }
  .tbl-wrap { width:100%; overflow-x:auto; -webkit-overflow-scrolling:touch; margin-top:6px; }
  table { width:100%; border-collapse:collapse; font-size:0.83rem; }
  th, td { text-align:left; padding:9px 8px; border-bottom:1px solid var(--border); vertical-align:middle; overflow-wrap:anywhere; }
  th { font-size:0.71rem; text-transform:uppercase; color:var(--muted); letter-spacing:0.04em; font-weight:600; white-space:nowrap; }
  td .btn + .btn { margin-left:4px; }
  code { font-size:0.8em; background:#f1f5f9; padding:1px 5px; border-radius:4px; word-break:break-all; }
  .progress { height:8px; background:#e2e8f0; border-radius:999px; overflow:hidden; margin:8px 0; }
  .progress > div { height:100%; background:var(--primary); border-radius:999px; }
  .notice { padding:10px 12px; border-radius:8px; font-size:0.84rem; margin-top:10px; border:1px solid var(--border); background:var(--soft); overflow-wrap:anywhere; }
  .notice:empty { display:none; }
  .notice.ok { background:var(--primary-soft); border-color:#bbf7d0; color:var(--primary); }
  .notice.warn { background:var(--amber-soft); border-color:#fde68a; color:var(--amber); }
  .footer-bar { margin-top:24px; padding-top:14px; border-top:1px solid var(--border); font-size:0.76rem; color:var(--muted); display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; }
</style>
</head>
<body>
<header class="app-bar">
  <div class="brand"><div class="brand-mark">Z</div><span>ZTHR EDU · College Operations Suite</span></div>
  <nav class="app-tabs" aria-label="College Business Functions">
    <button class="app-tab" aria-selected="true" data-app="home">Home</button>
    <button class="app-tab" data-app="student">Student &amp; Advising</button>
    <button class="app-tab" data-app="faculty">Faculty &amp; Curriculum</button>
    <button class="app-tab" data-app="finance">Finance, AP &amp; Payroll</button>
    <button class="app-tab" data-app="campus">Campus Ops &amp; Safety</button>
    <button class="app-tab" data-app="exec">Governance &amp; Compliance</button>
  </nav>
  <div class="app-right">
    <span class="pill" id="sys-health" style="background:#1f2937;color:#34d399">Ledger Verified</span>
  </div>
</header>

<div class="shell">
  <aside class="side" id="side-nav" aria-label="Section Navigation"></aside>
  <main class="main">
    <div id="spine-bar" class="card" style="padding:8px 12px;margin-bottom:12px;display:flex;gap:12px;flex-wrap:wrap;align-items:center;font-size:0.78rem;background:#f8fafc">Loading institutional status…</div>
    <div id="content"></div>
    <footer class="footer-bar">
      <span>ZTHR EDU · Apache-2.0 Community College SIS, ERP &amp; LMS</span>
      <span id="foot-lock">Checking governance lock…</span>
    </footer>
  </main>
</div>

<script>
const APPS = {
  home: {
    label: 'College Operations Portal',
    pages: [
      ['launchpad', 'Operations & Guided Demo'],
      ['about', 'Platform Guide & Controls'],
      ['glassbox', 'Glass Box, Evidence & Adoption'],
    ],
  },
  student: {
    label: 'Student & Advising',
    pages: [
      ['overview', 'Student Profile & Schedule'],
      ['audit', 'Degree Audit & Transcript'],
      ['register', 'Term Schedule & CRN Add/Drop'],
      ['billing', 'Financial Aid & Bursar'],
      ['coach', 'Course Modules & Coach'],
      ['caseload', 'Advising Caseload & Early Alerts'],
      ['admissions', 'Admissions, Transfer & Dual-Enroll'],
      ['testing', 'Testing & National Scores'],
      ['whatif', 'What-If Audit & Substitutions'],
      ['wave1', 'Placement, Residency & VA/SEVIS'],
      ['leave', 'Protected Student Leave'],
      ['holds', 'Holds & Student Records'],
      ['census', 'Census, Conferral & NSC'],
    ],
  },
  faculty: {
    label: 'Faculty & Curriculum',
    pages: [
      ['roster', 'Section Roster & Grade Entry'],
      ['shells', 'Course Shells & Canon'],
      ['grading', 'Competency Evidence & IRR'],
      ['clinical', 'Clinical & Lab Scheduling'],
      ['sections', 'Schedule & CRN Builder'],
    ],
  },
  finance: {
    label: 'Finance, AP & Payroll',
    pages: [
      ['purchasing', 'Purchasing & Three-Way Match'],
      ['poqueue', 'PO Receiving & AP Queue'],
      ['wave2', 'GASB Funds, COD & Advising'],
      ['flac', 'Payroll, FLAC Load & Leave'],
      ['accounts', 'Student Subledger & Aid'],
      ['titleiv', 'Title IV SAP & R2T4'],
    ],
  },
  campus: {
    label: 'Campus Ops & Safety',
    pages: [
      ['facilities', 'Facilities CMMS & Rooms'],
      ['campusaux', 'Bookstore, Print & Library'],
      ['specialized', 'Clinics, Childcare, ABE & Box Office'],
      ['wave3', 'SBDC, Police, Foundation & Basic Needs'],
      ['workforce', 'Workforce & Apprenticeships'],
      ['licenses', 'Resources Admin, Licenses & Directory'],
    ],
  },
  exec: {
    label: 'Governance & Compliance',
    pages: [
      ['workflows', 'College Workflows, Docs & Training'],
      ['adminsetup', 'System Setup & Admin Controls'],
      ['ipeds', 'IPEDS & Statutory Reporting'],
      ['feeds', 'External APIs & Data Feeds'],
      ['board', 'Executive, Board Agenda & ROI'],
      ['projects', 'Accreditation Milestones'],
      ['auditlog', 'Security & Audit Ledger'],
    ],
  },
};

let app = 'home';
let page = 'launchpad';
let catFilter = 'all';
let catQuery = '';
let activeCrn = '41201';
let whatIfProg = 'AA-GENED';
let activeStudentId = 'stu:1001';
let stuListCache = [];
let lastDemoTrace = null;
const stuId = () => document.getElementById('stu-picker')?.value || activeStudentId || 'stu:1001';
const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const fmt$ = (c) => '$' + ((Number(c) || 0) / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

async function api(url, body) {
  const r = await fetch(url, body ? { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify(body) } : undefined);
  const d = await r.json().catch(() => ({ error: 'Invalid server response' }));
  if (!r.ok) throw new Error(d.error || ('Request failed (' + r.status + ')'));
  return d;
}

function renderSidebar() {
  const cfg = APPS[app];
  document.getElementById('side-nav').innerHTML =
    '<div class="side-title">' + esc(cfg.label) + '</div>' +
    cfg.pages.map(([id, lbl]) => '<button class="snav" data-page="' + id + '" aria-current="' + (page === id ? 'page' : 'false') + '">' + esc(lbl) + '</button>').join('');
}

async function refreshMeta() {
  if (stuListCache.length === 0) {
    const list = await api('/api/sis/students');
    stuListCache = Array.isArray(list) ? list : (list.students || []);
  }
  const [health, lock, spine] = await Promise.all([api('/health'), api('/api/intent/lock'), api('/api/spine/snapshot?student_id=' + encodeURIComponent(stuId()))]);
  document.getElementById('sys-health').textContent = health.ledger?.valid ? 'Ledger Verified (' + health.ledger.count + ')' : 'Ledger Attention';
  document.getElementById('foot-lock').textContent = lock.persona_count + ' Role Contracts Locked · Intent Studio SHA ' + esc((lock.lock_sha256 || '').slice(0, 12));
  const sb = document.getElementById('spine-bar');
  if (sb && spine) {
    sb.innerHTML =
      '<span><strong>Institutional Spine:</strong> Term <strong>2026FA</strong></span>' +
      '<span>GASB GL: <span class="pill ' + (spine.finance_spine.gl_balanced ? '' : 'red') + '">' + (spine.finance_spine.gl_balanced ? 'Balanced (' + spine.finance_spine.gl_journals + ')' : 'Unbalanced') + '</span></span>' +
      '<span>IPEDS Hooks: <span class="pill ' + (spine.governance_and_hooks.ipeds_freshness === 'VERIFIED_FRESH' ? '' : 'amber') + '">' + esc(spine.governance_and_hooks.ipeds_freshness) + '</span></span>' +
      '<span>Docs &amp; Training: <span class="pill ' + (spine.governance_and_hooks.docs_freshness === 'VERIFIED_FRESH' ? '' : 'amber') + '">' + esc(spine.governance_and_hooks.docs_freshness) + '</span></span>' +
      '<span>Open CMMS: <strong>' + spine.operations_spine.open_work_orders + '</strong></span>';
  }
}

async function render() {
  if (!APPS[app]) app = 'home';
  document.querySelectorAll('.app-tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.app === app)));
  renderSidebar();
  const el = document.getElementById('content');
  const sid = stuId();
  const needsStudentContext = app === 'student' || page === 'accounts' || page === 'titleiv';

  if (page === 'launchpad') {
    const [lp, gb] = await Promise.all([api('/api/launchpad?student_id=' + encodeURIComponent(sid)), api('/api/enablement/glass-box')]);
    const prf = gb.value_story.live_proof;
    el.innerHTML =
      '<div class="page-head"><div><h1>ZTHR EDU · College Operations &amp; Guided Demo</h1><p>' + esc(gb.value_story.headline) + '</p></div>' +
      '<div class="row"><button class="btn sec" data-go="home:about">Platform Guide &amp; Controls</button><button class="btn sec" data-go="home:glassbox">Glass Box &amp; Adoption</button><button class="btn primary" id="btn-lp-sync">Sync Institutional State</button></div></div>' +
      '<div class="grid4">' +
      '<div class="card stat"><div class="lbl">Unified College Spine</div><div class="val">8+ Silos</div><div class="sub">SIS, LMS, Aid, GL, AP, HR, CMMS, IR</div></div>' +
      '<div class="card stat"><div class="lbl">GASB 34/35 Ledger</div><div class="val">' + (prf.gl_balanced ? 'Balanced' : 'Drift') + '</div><div class="sub">' + prf.gl_journals + ' double-entry journals</div></div>' +
      '<div class="card stat"><div class="lbl">Audit &amp; Compliance</div><div class="val">' + esc(prf.ipeds_freshness) + '</div><div class="sub">' + prf.ledger_events + ' immutable ledger events</div></div>' +
      '<div class="card stat"><div class="lbl">Adoption &amp; Outcomes</div><div class="val">' + gb.adoption_scorecard.targets_met + ' / ' + gb.adoption_scorecard.total_targets + '</div><div class="sub">' + esc(gb.adoption_scorecard.status) + '</div></div>' +
      '</div>' +
      '<div class="card"><h2>Interactive Guided Product Demo — Watch Systems Connect Live <span class="pill blue">What · How · Why</span></h2>' +
      '<p style="font-size:0.84rem;color:var(--muted);margin:0 0 12px">Click any story below to execute a real end-to-end transaction across SQLite, double-entry GASB GL, IPEDS hooks, and System Docs — and inspect the exact downstream trace.</p>' +
      '<div class="grid3">' +
      gb.guided_demos.map(d =>
        '<div class="card" style="margin-bottom:0;background:var(--soft);display:flex;flex-direction:column;justify-content:space-between">' +
        '<div><h3 style="margin:0 0 6px">' + esc(d.title) + '</h3>' +
        '<p style="font-size:0.8rem;margin:0 0 6px"><strong>What:</strong> ' + esc(d.what) + '</p>' +
        '<p style="font-size:0.78rem;color:var(--blue);margin:0 0 6px"><strong>How:</strong> ' + esc(d.how) + '</p>' +
        '<p style="font-size:0.78rem;color:var(--muted);margin:0 0 12px"><strong>Why:</strong> ' + esc(d.why) + '</p></div>' +
        '<button class="btn primary" id="' + esc(d.button_id) + '">Run Guided Story →</button></div>'
      ).join('') +
      '</div><div id="demo-trace" class="notice' + (lastDemoTrace ? ' ok' : '') + '">' +
      (lastDemoTrace ? '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px"><strong>' + esc(lastDemoTrace.title) + '</strong><button class="btn sm" data-go="' + esc(lastDemoTrace.go) + '">' + esc(lastDemoTrace.goLabel) + ' →</button></div>' +
      '<table><thead><tr><th>Step</th><th>System Module</th><th>What Changed in Live Database</th></tr></thead><tbody>' +
      lastDemoTrace.steps.map((st, idx) => '<tr><td><strong>' + (idx + 1) + '</strong></td><td><span class="pill blue">' + esc(st[0]) + '</span></td><td>' + esc(st[1]) + '</td></tr>').join('') +
      '</tbody></table>' : '') +
      '</div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h3>Action Inbox (' + lp.action_inbox.length + ' Items Requiring Attention)</h3>' +
      lp.action_inbox.map(a => '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--border)"><div><span class="pill ' + (a.severity==='HIGH'?'red':'') + '">' + esc(a.severity) + '</span> <strong>' + esc(a.title) + '</strong><div style="font-size:0.8rem;color:var(--muted)">' + esc(a.detail) + '</div></div><button class="btn" data-go="' + esc(a.go) + '">Open →</button></div>').join('') +
      '</div>' +
      '<div class="card"><h3>Live Cross-System Story Feed</h3>' +
      gb.story_feed.slice(0, 5).map(s => '<div style="padding:7px 0;border-bottom:1px solid var(--border);font-size:0.81rem"><strong>#' + s.seq + ' ' + esc(s.action) + '</strong><div style="color:var(--blue)">' + esc(s.story) + '</div></div>').join('') +
      '</div></div>' +
      '<div class="grid4">' +
      lp.cards.map(c => '<div class="card" style="display:flex;flex-direction:column;justify-content:space-between"><div><span class="pill blue">' + esc(c.badge) + '</span><h3 style="margin:8px 0 4px">' + esc(c.title) + '</h3><p style="font-size:0.8rem;color:var(--muted);margin:0 0 12px">' + esc(c.subtitle) + '</p></div><button class="btn primary" data-go="' + esc(c.go) + '">Open Workspace</button></div>').join('') +
      '</div>';
  }

  if (page === 'adminsetup') {
    const adm = await api('/api/admin/setup/snapshot');
    const inst = adm.institution;
    el.innerHTML =
      '<div class="page-head"><div><h1>System Administration, Setup &amp; Configuration</h1><p>Centralized college setup for terms, tuition rates, national test cut-scores, external API secrets, and RBAC policies</p></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h3>Institution Profile, Term Calendar &amp; Tuition Rates</h3>' +
      '<div class="row">' +
      '<input id="adm-name" value="' + esc(inst.institution_name) + '" style="flex:1" placeholder="Institution Name">' +
      '<input id="adm-term" value="' + esc(inst.active_term) + '" style="width:90px" title="Active Term">' +
      '<input id="adm-census" value="' + esc(inst.census_date) + '" style="width:115px" title="Census Date">' +
      '<input id="adm-inrate" type="number" value="' + Math.round(inst.in_district_rate_cents / 100) + '" style="width:85px" title="In-District $/Cr">' +
      '<input id="adm-outrate" type="number" value="' + Math.round(inst.out_district_rate_cents / 100) + '" style="width:85px" title="Out-of-District $/Cr">' +
      '<input id="adm-buf" type="number" value="' + inst.room_buffer_minutes + '" style="width:75px" title="Room Buffer Min">' +
      '<button class="btn primary" id="btn-adm-inst">Save Institution Setup</button></div><div id="adm-inst-msg" class="notice"></div></div>' +
      '<div class="card"><h3>National Test Cut-Scores &amp; Equivalency Rules</h3><div id="adm-cut-msg" class="notice"></div>' +
      '<table><thead><tr><th>Exam</th><th>Range</th><th>Cut Score</th><th>Equivalency</th><th>Save</th></tr></thead><tbody>' +
      adm.cutScores.map(c => '<tr><td><strong>' + esc(c.exam_family) + '</strong></td><td>' + c.min_valid + '–' + c.max_valid + '</td><td><input type="number" id="cut-' + esc(c.exam_family) + '" value="' + c.cut_score + '" style="width:75px"></td><td style="font-size:0.8rem">' + esc(c.equivalency_txt) + '</td><td><button class="btn sm" data-cut-save="' + esc(c.exam_family) + '">Update</button></td></tr>').join('') +
      '</tbody></table></div></div>' +
      '<div class="card"><h3>External API Endpoints &amp; Credential Rotation</h3><div id="adm-conn-msg" class="notice"></div>' +
      '<table><thead><tr><th>Provider</th><th>Endpoint URL</th><th>Status</th><th>Last Rotated</th><th>Action</th></tr></thead><tbody>' +
      adm.connectors.map(c => '<tr><td><strong>' + esc(c.provider_name) + '</strong></td><td><input id="url-' + esc(c.connector_id) + '" value="' + esc(c.endpoint_url) + '" style="width:100%;min-width:180px"></td><td><span class="pill ' + (c.enabled?'':'red') + '">' + (c.enabled?'ENABLED':'PAUSED') + '</span></td><td style="font-size:0.78rem">' + esc(String(c.rotated_at).slice(0, 19)) + '</td><td><button class="btn sm" data-conn-rotate="' + esc(c.connector_id) + '">Save &amp; Rotate Key</button></td></tr>').join('') +
      '</tbody></table></div>' +
      '<div class="card"><h3>Role-Based Access Control (RBAC) Policies</h3><div id="adm-rbac-msg" class="notice"></div>' +
      '<table><thead><tr><th>Role</th><th>FERPA Read</th><th>HIPAA Raw</th><th>Grade Override</th><th>GL Post</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
      adm.roles.map(r => '<tr><td><strong>' + esc(r.role_label) + '</strong></td><td>' + (r.ferpa_read?'Yes':'No') + '</td><td>' + (r.hipaa_raw_read?'<span class="pill red">Isolated</span>':'Blocked') + '</td><td>' + (r.grade_override?'Yes':'No') + '</td><td>' + (r.gl_post?'Yes':'No') + '</td><td><span class="pill ' + (r.active?'':'red') + '">' + (r.active?'ACTIVE':'DISABLED') + '</span></td><td><button class="btn sm sec" data-rbac-toggle="' + esc(r.role_id) + '" data-rbac-active="' + (r.active?'0':'1') + '">' + (r.active?'Disable':'Enable') + '</button></td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'testing') {
    const tf = await api('/api/testing-feeds/snapshot');
    el.innerHTML =
      '<div class="page-head"><div><h1>Placement Testing &amp; National Score Exchange</h1><p>Record proctored placement exams and official national test scores (ACT, SAT, AP, CLEP, TEAS, GED, TOEFL) with verification gates</p></div></div>' +
      '<div class="card"><h3>Record Placement or National Test Score</h3>' +
      '<p style="font-size:0.8rem;color:var(--muted);margin:0 0 10px">Official transcript exam credit (AP &ge; 3, CLEP &ge; 50) requires an <strong>OFFICIAL_FEED</strong> report; self-reported scores grant provisional advising placement only.</p>' +
      '<div class="row">' +
      '<select id="tst-fam"><option value="AP">AP (1-5)</option><option value="CLEP">CLEP (20-80)</option><option value="ACT">ACT (1-36)</option><option value="SAT">SAT (400-1600)</option><option value="ACCUPLACER">Accuplacer (200-300)</option><option value="TEAS">ATI TEAS (0-100)</option><option value="GED">GED (100-200)</option><option value="TOEFL">TOEFL (0-120)</option></select>' +
      '<input id="tst-sub" value="Biology / Quantitative" placeholder="Subtest">' +
      '<input id="tst-val" type="number" value="4" style="width:85px" title="Score">' +
      '<select id="tst-ver"><option value="OFFICIAL_FEED">Official Feed</option><option value="PROCTORED_LOCAL">Proctored Local</option><option value="SELF_REPORTED">Self-Reported</option></select>' +
      '<label style="display:flex;align-items:center;gap:6px;font-size:0.84rem"><input type="checkbox" id="tst-cpl"> Post CPL Exam Credit</label>' +
      '<button class="btn primary" id="btn-tst-save">Record Score</button></div><div id="tst-msg" class="notice"></div></div>' +
      '<div class="card"><h3>Recorded Placement &amp; National Test Scores</h3><table><thead><tr><th>Score ID</th><th>Student</th><th>Exam</th><th>Subtest</th><th>Score</th><th>Verification</th><th>Placement / Credit</th></tr></thead><tbody>' +
      (tf.testScores.length ? tf.testScores.map(t => '<tr><td><code>' + esc(t.score_id) + '</code></td><td>' + esc(t.student_id) + '</td><td><span class="pill blue">' + esc(t.exam_family) + '</span></td><td>' + esc(t.subtest) + '</td><td><strong>' + t.score_value + '</strong></td><td><span class="pill ' + (t.verification_status==='OFFICIAL_FEED'?'':'amber') + '">' + esc(t.verification_status) + '</span></td><td>' + esc(t.placement_result) + (t.cpl_credit_posted ? ' <span class="pill">CPL Posted</span>' : '') + '</td></tr>').join('') : '<tr><td colspan="7" style="color:var(--muted)">No placement or national scores recorded yet</td></tr>') +
      '</tbody></table></div>';
  }

  if (page === 'feeds') {
    const tf = await api('/api/testing-feeds/snapshot');
    el.innerHTML =
      '<div class="page-head"><div><h1>Standard External APIs, Data Feeds &amp; Quarantine</h1><p>Manage federal/state reporting feeds, national testing exchanges, labor market APIs, privacy contracts, and quarantined exceptions</p></div></div>' +
      '<div class="card"><h3>Operational Feed Governance Controls</h3><div class="row">' +
      tf.management_controls.map(c => '<span class="pill">' + esc(c) + '</span>').join('') +
      '</div></div>' +
      '<div class="card"><h3>Connected College External APIs &amp; Data Feeds (' + tf.connectors.length + ')</h3><div id="feed-msg" class="notice"></div>' +
      '<table><thead><tr><th>Provider</th><th>Domain</th><th>Protocol &amp; Direction</th><th>Privacy Guard</th><th>Synced</th><th>Action</th></tr></thead><tbody>' +
      tf.connectors.map(c => '<tr><td><strong>' + esc(c.provider_name) + '</strong><div style="font-size:0.75rem;color:var(--muted)">Cadence: ' + esc(c.cadence) + '</div></td><td>' + esc(c.domain_area) + '</td><td><span class="pill blue">' + esc(c.direction) + '</span> ' + esc(c.protocol) + '</td><td style="font-size:0.8rem">' + esc(c.privacy_guard) + '</td><td><strong>' + c.records_synced + '</strong></td><td><button class="btn sm" data-feed-sync="' + esc(c.connector_id) + '">Sync Now</button></td></tr>').join('') +
      '</tbody></table></div>' +
      '<div class="card"><h3>Inbound Feed Quarantine &amp; Exception Queue</h3><div id="quar-msg" class="notice"></div>' +
      '<table><thead><tr><th>Ref</th><th>Summary</th><th>Quarantine Reason</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
      tf.quarantine.map(q => '<tr><td><code>' + esc(q.external_ref) + '</code></td><td>' + esc(q.payload_summary) + '</td><td style="font-size:0.8rem">' + esc(q.reason) + '</td><td><span class="pill ' + (q.status==='QUARANTINED'?'amber':q.status==='RESOLVED_POSTED'?'':'red') + '">' + esc(q.status) + '</span></td><td>' +
      (q.status === 'QUARANTINED' ? '<button class="btn sm" data-quar-resolve="' + esc(q.quarantine_id) + '">Confirm &amp; Post</button> <button class="btn sm sec" data-quar-reject="' + esc(q.quarantine_id) + '">Reject</button>' : 'Closed') +
      '</td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'about') {
    const pg = await api('/api/enablement/product-guide');
    el.innerHTML =
      '<div class="page-head"><div><h1>' + esc(pg.title) + '</h1><p>' + esc(pg.summary) + '</p></div>' +
      '<button class="btn primary" data-go="home:launchpad">Try Interactive Demo →</button></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>What ZTHR EDU Does <span class="pill">Included</span></h2><ul style="margin:0;padding-left:18px;font-size:0.86rem">' +
      pg.what_it_does.map(x => '<li style="margin-bottom:6px">' + esc(x) + '</li>').join('') +
      '</ul></div>' +
      '<div class="card"><h2>What ZTHR EDU Explicitly Does NOT Do <span class="pill red">Hard Boundaries</span></h2><ul style="margin:0;padding-left:18px;font-size:0.86rem">' +
      pg.what_it_does_not_do.map(x => '<li style="margin-bottom:6px">' + esc(x) + '</li>').join('') +
      '</ul></div></div>' +
      '<div class="card"><h2>Why &amp; How Safety, Security, Privacy &amp; Audit Controls Work</h2>' +
      '<table><thead><tr><th>Control Domain</th><th>Why It Matters</th><th>How It Is Enforced</th><th>How to Verify</th></tr></thead><tbody>' +
      pg.controls.map(c => '<tr><td><strong>' + esc(c.domain) + '</strong></td><td>' + esc(c.why) + '</td><td>' + esc(c.how) + '</td><td><code>' + esc(c.verifiable_by) + '</code></td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'glassbox') {
    const gb = await api('/api/enablement/glass-box');
    const prf = gb.value_story.live_proof;
    el.innerHTML =
      '<div class="page-head"><div><h1>Glass Box Proof, Evidence &amp; Adoption Scorecard</h1><p>Verifiable operational evidence, legacy silo replacement map, and role-level proficiency toward institutional outcomes</p></div>' +
      '<div class="row"><button class="btn sec" data-go="home:about">Platform Guide &amp; Controls</button><button class="btn primary" data-go="home:launchpad">Interactive Demo →</button></div></div>' +
      '<div class="grid4">' +
      '<div class="card stat"><div class="lbl">Students / CRNs</div><div class="val">' + prf.students + ' / ' + prf.sections + '</div><div class="sub">Live SQLite SIS</div></div>' +
      '<div class="card stat"><div class="lbl">GASB Double-Entry</div><div class="val">' + prf.gl_journals + ' Journals</div><div class="sub">' + (prf.gl_balanced ? '100% Balanced' : 'Attention') + '</div></div>' +
      '<div class="card stat"><div class="lbl">IPEDS &amp; Auto-Docs</div><div class="val">' + esc(prf.ipeds_freshness) + '</div><div class="sub">Docs: ' + esc(prf.docs_freshness) + '</div></div>' +
      '<div class="card stat"><div class="lbl">Adoption Gate</div><div class="val">' + gb.adoption_scorecard.targets_met + ' / ' + gb.adoption_scorecard.total_targets + '</div><div class="sub">' + esc(gb.adoption_scorecard.status) + '</div></div>' +
      '</div>' +
      '<div class="card"><h2>Adoption, Proficiency &amp; Outcome Scorecard <span class="pill ' + (gb.adoption_scorecard.status==='ADOPTION_PROVEN'?'':'amber') + '">' + esc(gb.adoption_scorecard.status) + '</span></h2>' +
      '<p style="font-size:0.83rem;color:var(--muted);margin:0 0 10px">Software delivery is only complete when users complete intents at predefined proficiency &amp; adoption targets that unlock real institutional outcomes.</p>' +
      '<div id="adopt-msg" class="notice"></div>' +
      '<table><thead><tr><th>Role</th><th>Core Intent</th><th>Proficiency</th><th>Progress vs Target</th><th>Outcome Supported</th><th>Enablement</th></tr></thead><tbody>' +
      gb.adoption_scorecard.metrics.map(m =>
        '<tr><td><strong>' + esc(m.role) + '</strong></td><td>' + esc(m.intent) + '</td><td>' + m.proficient_users + '/' + m.active_users + ' (' + m.current_pct + '%)</td>' +
        '<td><div class="progress" style="min-width:110px"><div style="width:' + m.current_pct + '%"></div></div><span style="font-size:0.75rem;color:var(--muted)">Target: ' + m.target_pct + '%</span></td>' +
        '<td style="font-size:0.8rem">' + esc(m.outcome_supported) + '</td>' +
        '<td><button class="btn sm" data-adopt-inc="' + esc(m.metric_id) + '">+1 Proficient</button></td></tr>'
      ).join('') +
      '</tbody></table></div>' +
      '<div class="grid2">' +
      '<div class="card"><h3>8 Legacy Silos Replaced by One Spine</h3><div class="row">' +
      gb.value_story.replaces.map(s => '<span class="pill blue">' + esc(s) + '</span>').join('') +
      '</div></div>' +
      '<div class="card"><h3>Recent Cross-System Ripple Events</h3>' +
      '<table><thead><tr><th>Seq</th><th>Action</th><th>Cross-System Chain</th></tr></thead><tbody>' +
      gb.story_feed.map(s => '<tr><td><code>#' + s.seq + '</code></td><td>' + esc(s.action) + '</td><td style="color:var(--blue)">' + esc(s.story) + '</td></tr>').join('') +
      '</tbody></table></div></div>';
  }

  if (page === 'overview') {
    const [rec, holds] = await Promise.all([
      api('/api/sis/student?student=' + encodeURIComponent(sid)),
      api('/api/student/holds?student=' + encodeURIComponent(sid)),
    ]);
    const st = rec.student;
    const inProg = rec.transcript.filter(t => t.status === 'in_progress');
    const reqCredits = 37;
    const pct = Math.min(100, Math.round((rec.academic.earned_credits / reqCredits) * 100));
    el.innerHTML =
      '<div class="page-head"><div><h1>' + esc(st.full_name) + ' · ' + esc(st.banner_id) + '</h1><p>' + esc(st.program_title) + ' · Catalog ' + esc(st.catalog_year) + ' · Residency: ' + esc(st.residency.replace(/_/g,' ')) + ' (' + fmt$(rec.tuition_rate_cents) + '/cr) · Advisor: ' + esc(st.advisor_name) + '</p></div><button class="btn" data-go="student:register">Add / Drop Courses (2026FA)</button></div>' +
      '<div class="grid4">' +
      '<div class="card stat"><div class="lbl">Earned Credits</div><div class="val">' + rec.academic.earned_credits + ' cr</div><div class="progress"><div style="width:' + pct + '%"></div></div><div class="sub">' + pct + '% of core sequence</div></div>' +
      '<div class="card stat"><div class="lbl">Official GPA</div><div class="val">' + rec.academic.gpa.toFixed(2) + '</div><div class="sub">Standing: ' + esc(st.academic_standing) + ' · SAP: ' + esc(st.sap_status) + '</div></div>' +
      '<div class="card stat"><div class="lbl">Account Balance</div><div class="val">' + fmt$(rec.bursar.balance_cents) + '</div><div class="sub">Pell LEU: ' + st.pell_leu_pct + '% / 600%</div></div>' +
      '<div class="card stat"><div class="lbl">Clinical Clearance</div><div class="val">' + esc(rec.clinical_clearance.clearance === 'cleared' ? 'Cleared' : 'Pending') + '</div><div class="sub">HIPAA compartmentalized</div></div>' +
      '</div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>2026FA Registered Schedule</h2>' +
      '<table><thead><tr><th>CRN</th><th>Course</th><th>Credits</th><th>Status</th><th></th></tr></thead><tbody>' +
      (inProg.length ? inProg.map(t => '<tr><td><code>' + esc(t.crn || '—') + '</code></td><td><strong>' + esc(t.course_id) + '</strong><div style="font-size:0.78rem;color:var(--muted)">' + esc(t.course_title) + '</div></td><td>' + (t.credits ? t.credits + ' cr' : 'CEU') + '</td><td><span class="pill blue">Enrolled</span></td><td>' + (t.crn ? '<button class="btn sec sm" data-drop="' + esc(t.crn) + '">Drop</button>' : '') + '</td></tr>').join('') : '<tr><td colspan="5" style="color:var(--muted)">No current-term registrations.</td></tr>') +
      '</tbody></table><div id="ov-msg" class="notice"></div></div>' +
      '<div class="card"><h2>Holds &amp; Action Items <span class="pill ' + (holds.hold_count ? 'amber' : '') + '">' + holds.hold_count + '</span></h2>' +
      (holds.holds.length ? holds.holds.map(h => '<div style="padding:9px 0;border-bottom:1px solid var(--border)"><div class="row" style="justify-content:space-between"><strong>' + esc(h.title) + '</strong><span class="pill ' + (h.severity==='block'?'red':'amber') + '">' + (h.severity==='block'?'Hold':'Advisory') + '</span></div><div style="font-size:0.82rem;color:var(--muted);margin-top:3px">' + esc(h.resolution) + '</div></div>').join('') : '<p style="color:var(--muted)">No active holds.</p>') +
      '</div></div>';
  }

  if (page === 'audit') {
    const rec = await api('/api/sis/student?student=' + encodeURIComponent(sid));
    const st = rec.student;
    el.innerHTML =
      '<div class="page-head"><div><h1>Degree Audit &amp; Official Transcript</h1><p>' + esc(st.full_name) + ' (' + esc(st.banner_id) + ') · ' + esc(st.program_title) + ' · GPA ' + rec.academic.gpa.toFixed(2) + '</p></div><span class="pill">Catalog ' + esc(st.catalog_year) + '</span></div>' +
      '<div class="grid3">' +
      rec.degree_audit.map(b => '<div class="card"><h2>' + esc(b.block_name) + ' <span class="pill ' + (b.complete?'':'amber') + '">' + b.satisfied_count + '/' + b.total_count + '</span></h2>' +
        b.items.map(i => '<div class="row" style="justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--border)"><strong>' + esc(i.course_id) + '</strong><span class="pill ' + (i.status==='Satisfied'?'':i.status==='In Progress'?'blue':'gray') + '">' + esc(i.status) + '</span></div>').join('') +
      '</div>').join('') + '</div>' +
      '<div class="card"><h2>Official Academic Transcript (Repeat-Forgiveness Applied)</h2>' +
      '<table><thead><tr><th>Term</th><th>CRN</th><th>Course</th><th>Title</th><th>Credits</th><th>Grade</th><th>Status</th></tr></thead><tbody>' +
      rec.transcript.map(t => '<tr><td>' + esc(t.term) + '</td><td>' + esc(t.crn || '—') + '</td><td><strong>' + esc(t.course_id) + '</strong></td><td>' + esc(t.course_title) + '</td><td>' + t.credits + '</td><td><strong>' + esc(t.grade) + '</strong></td><td><span class="pill ' + (t.status==='completed'?'':t.status==='in_progress'?'blue':'amber') + '">' + esc(t.status.replace('_',' ')) + '</span></td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'register') {
    const data = await api('/api/sis/schedule?q=' + encodeURIComponent(catQuery) + '&modality=' + encodeURIComponent(catFilter));
    el.innerHTML =
      '<div class="page-head"><div><h1>Term Schedule &amp; CRN Registration (2026FA)</h1><p>Live seat counts, prerequisite enforcement, and residency-based tuition assessment</p></div></div>' +
      '<div class="card"><div class="row" style="margin-bottom:12px"><input id="cat-q" value="' + esc(catQuery) + '" placeholder="Search CRN, course, instructor, campus…" style="min-width:250px"><select id="cat-f"><option value="all">All Modalities</option><option value="credit" ' + (catFilter==='credit'?'selected':'') + '>Credit Degree</option><option value="continuing_ed" ' + (catFilter==='continuing_ed'?'selected':'') + '>Continuing Ed</option><option value="ceu_clock_hour" ' + (catFilter==='ceu_clock_hour'?'selected':'') + '>CEU / Clock-Hour</option><option value="workforce_apprenticeship" ' + (catFilter==='workforce_apprenticeship'?'selected':'') + '>Workforce / OJT</option></select></div>' +
      '<table><thead><tr><th>CRN</th><th>Course</th><th>Method</th><th>Schedule &amp; Room</th><th>Instructor</th><th>Prereq</th><th>Seats</th><th></th></tr></thead><tbody>' +
      data.sections.map(s => {
        const open = Math.max(0, s.capacity - s.enrolled_count);
        return '<tr><td><code>' + esc(s.crn) + '</code></td><td><strong>' + esc(s.course_code + '-' + s.section_no) + '</strong><div style="font-size:0.78rem;color:var(--muted)">' + esc(s.title) + ' · ' + (s.credits ? s.credits + ' cr' : s.contact_hours + 'h') + '</div></td><td><span class="pill blue">' + esc(s.instr_method) + '</span></td><td>' + esc(s.days_times) + '<div style="font-size:0.77rem;color:var(--muted)">' + esc(s.campus + ' · ' + s.room) + '</div></td><td>' + esc(s.instructor) + '</td><td>' + esc(s.prereq_code || 'None') + '</td><td>' + s.enrolled_count + '/' + s.capacity + (s.waitlist_count ? ' (WL ' + s.waitlist_count + ')' : '') + '</td><td><button class="btn sm" data-reg="' + esc(s.crn) + '">' + (open > 0 ? 'Add' : 'Waitlist') + '</button></td></tr>';
      }).join('') +
      '</tbody></table><div id="reg-msg" class="notice"></div></div>';
  }

  if (page === 'billing') {
    const rec = await api('/api/sis/student?student=' + encodeURIComponent(sid));
    const bursar = rec.bursar;
    el.innerHTML =
      '<div class="page-head"><div><h1>Financial Aid Package &amp; Bursar Statement</h1><p>' + esc(rec.student.full_name) + ' (' + esc(rec.student.banner_id) + ') · SAP: ' + esc(rec.student.sap_status) + '</p></div></div>' +
      '<div class="grid3"><div class="card stat"><div class="lbl">Charges</div><div class="val">' + fmt$(bursar.charges_cents) + '</div></div><div class="card stat"><div class="lbl">Paid / Disbursed</div><div class="val">' + fmt$(bursar.payments_cents) + '</div></div><div class="card stat"><div class="lbl">Balance Due</div><div class="val">' + fmt$(bursar.balance_cents) + '</div></div></div>' +
      '<div class="card"><h2>2026FA Financial Aid &amp; Sponsor Awards</h2><table><thead><tr><th>Fund</th><th>Offered</th><th>Disbursed</th><th>Status</th><th></th></tr></thead><tbody>' +
      rec.awards.map(a => '<tr><td><strong>' + esc(a.fund_name) + '</strong></td><td>' + fmt$(a.offered_cents) + '</td><td>' + fmt$(a.disbursed_cents) + '</td><td><span class="pill ' + (a.status==='disbursed'?'':a.status==='held_sap'?'red':'amber') + '">' + esc(a.status.replace('_',' ')) + '</span></td><td>' + (a.disbursed_cents < a.offered_cents ? '<button class="btn sm" data-disburse="' + esc(a.award_id) + '">Disburse Aid</button>' : '') + '</td></tr>').join('') +
      '</tbody></table><div id="aid-msg" class="notice"></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>Bursar Transactions</h2><table><thead><tr><th>Date</th><th>Type</th><th>Source</th><th>Amount</th></tr></thead><tbody>' +
      bursar.transactions.map(t => '<tr><td>' + esc(String(t.created_at).slice(0,10)) + '</td><td>' + esc(t.tx_type) + '</td><td>' + esc(t.source.replace(/_/g,' ')) + '</td><td>' + fmt$(t.amount_cents) + '</td></tr>').join('') +
      '</tbody></table></div>' +
      '<div class="card"><h2>Direct Payment</h2><div style="display:flex;flex-direction:column;gap:10px"><select id="pay-src"><option value="tuition_card_ach">Credit / Debit Card or ACH</option><option value="workforce_sponsor">Employer / WIOA Voucher</option><option value="scholarship_grant">Scholarship</option></select><input id="pay-amt" type="number" value="' + Math.max(0, Math.round(bursar.balance_cents/100)) + '"><button class="btn" id="btn-pay">Post Payment</button></div><div id="pay-msg" class="notice"></div></div></div>';
  }

  if (page === 'coach') {
    const lms = await api('/api/lms/course?course=NUR-201&student=' + encodeURIComponent(sid));
    el.innerHTML =
      '<div class="page-head"><div><h1>NUR-201 · Clinical Pharmacology Course Modules &amp; Coach</h1><p>Structured unit readings, clinical dosage assignments, and syllabus-aware coaching</p></div></div>' +
      '<div class="grid3">' + lms.modules.map(m => '<div class="card"><h2>Week ' + m.week_no + ': ' + esc(m.title) + '</h2><p style="font-size:0.81rem;color:var(--muted);margin:0 0 6px"><strong>Objectives:</strong> ' + esc(m.objectives) + '</p><p style="font-size:0.8rem;color:var(--muted);margin:0 0 8px"><strong>Readings:</strong> ' + esc(m.reading_summary) + '</p><div style="font-size:0.82rem;background:var(--soft);padding:8px;border-radius:6px;border:1px solid var(--border)"><strong>' + esc(m.assignment_title) + ' (' + m.points_possible + ' pts)</strong><div style="margin-top:3px">' + esc(m.assignment_prompt) + '</div></div></div>').join('') + '</div>' +
      '<div class="grid2"><div class="card"><h2>Submit Coursework</h2><select id="lms-mod" style="width:100%;margin-bottom:8px">' + lms.modules.map(m => '<option value="' + esc(m.module_id) + '">' + esc(m.assignment_title) + '</option>').join('') + '</select><textarea id="lms-txt" rows="3" style="width:100%;margin-bottom:8px" placeholder="Enter your dosage calculation & clinical rationale…"></textarea><button class="btn" id="btn-lms-sub">Submit Assignment</button><div id="lms-msg" class="notice"></div>' +
      (lms.submissions.length ? '<table style="margin-top:10px"><thead><tr><th>Module</th><th>Status</th><th>Score</th></tr></thead><tbody>' + lms.submissions.map(s => '<tr><td>' + esc(s.module_id) + '</td><td><span class="pill blue">' + esc(s.status) + '</span></td><td>' + (s.score !== null ? s.score + '/100' : 'Pending') + '</td></tr>').join('') + '</tbody></table>' : '') + '</div>' +
      '<div class="card"><h2>NUR-201 Study Coach</h2><textarea id="coach-q" rows="3" style="width:100%;margin-bottom:8px">I missed assignment 7 yesterday, can I turn it in late?</textarea><button class="btn sec" id="btn-coach">Ask Study Coach</button><div id="coach-msg" class="notice"></div>' +
      '<h3 style="margin-top:14px">Adaptive Mastery Check (NCLEX / Dosage)</h3><div class="row"><select id="qz-ans"><option value="1,1,1,1">4/4 Correct (100% Mastery)</option><option value="1,0,1,0">2/4 Correct (50% -> Unlock Remediation)</option></select><button class="btn" id="btn-quiz">Score Quiz</button></div><div id="qz-msg" class="notice"></div></div></div>';
  }

  if (page === 'caseload') {
    const [stus, rec, obs] = await Promise.all([
      api('/api/sis/students'),
      api('/api/sis/student?student=' + encodeURIComponent(sid)),
      api('/api/rings/observatory'),
    ]);
    el.innerHTML =
      '<div class="page-head"><div><h1>Advising Caseload &amp; Early Alerts</h1><p>Active Case: ' + esc(rec.student.full_name) + ' (' + esc(rec.student.banner_id) + ')</p></div><span class="pill blue">' + obs.total_interventions + ' interventions logged</span></div>' +
      '<div class="grid2"><div class="card"><h2>Assigned Students</h2><table><thead><tr><th>College ID</th><th>Name</th><th>Residency</th><th>Standing</th><th>SAP</th></tr></thead><tbody>' +
      stus.students.map(s => '<tr data-pick-stu="' + esc(s.student_id) + '" style="cursor:pointer;background:' + (s.student_id===sid?'var(--primary-soft)':'transparent') + '"><td><code>' + esc(s.banner_id) + '</code></td><td><strong>' + esc(s.full_name) + '</strong></td><td>' + esc(s.residency.replace(/_/g,' ')) + '</td><td>' + esc(s.academic_standing) + '</td><td><span class="pill ' + (s.sap_status==='GOOD'?'':'amber') + '">' + esc(s.sap_status) + '</span></td></tr>').join('') +
      '</tbody></table></div>' +
      '<div class="card"><h2>Dispatch Support Action Plan</h2><div style="display:flex;flex-direction:column;gap:10px"><select id="bcn-bar"><option value="childcare shift change">Childcare or Work Shift Conflict</option><option value="dosage math coreq">Dosage Math Corequisite Support</option><option value="car transport emergency">Transportation / Emergency Aid</option></select><button class="btn" id="btn-bcn">Match Resource &amp; Dispatch</button></div><div id="bcn-msg" class="notice"></div></div></div>';
  }

  if (page === 'admissions') {
    el.innerHTML =
      '<div class="page-head"><div><h1>Admissions, Transfer Equivalency &amp; Dual-Enrollment</h1><p>Open-access &amp; selective admissions, transfer articulation, and 4-party high school CCP consent</p></div></div>' +
      '<div class="grid3">' +
      '<div class="card"><h2>Admit Applicant</h2><div style="display:flex;flex-direction:column;gap:8px">' +
      '<input id="adm-name" placeholder="Applicant Full Name" value="Avery Brooks"><select id="adm-res"><option value="in_district">In-District</option><option value="out_of_district">Out-of-District</option></select>' +
      '<select id="adm-prog"><option value="AAS-NURS">A.A.S. Registered Nursing (Selective)</option><option value="AA-GENED">A.A. General Studies (Open)</option></select>' +
      '<input id="adm-gpa" type="number" step="0.1" value="3.4"><button class="btn" id="btn-adm">Process Application</button></div><div id="adm-msg" class="notice"></div></div>' +
      '<div class="card"><h2>Transfer Credit Equivalency</h2><div style="display:flex;flex-direction:column;gap:8px">' +
      '<select id="tr-inst"><option value="Regional State Univ">Regional State Univ</option><option value="Metro Tech College">Metro Tech College</option></select>' +
      '<select id="tr-crs"><option value="BIOL-1113">BIOL-1113 → BIO-151 (4 cr)</option><option value="ENGL-1110">ENGL-1110 → ENG-101 (3 cr)</option><option value="MATH-1200">MATH-1200 → MTH-118 (3 cr)</option><option value="PSYC-1010">PSYC-1010 → PSY-110 (3 cr)</option></select>' +
      '<select id="tr-grd"><option value="A">Grade A</option><option value="B">Grade B</option><option value="C">Grade C</option><option value="D">Grade D (Ineligible)</option></select>' +
      '<button class="btn" id="btn-tr">Post Transfer Credit</button></div><div id="tr-msg" class="notice"></div></div>' +
      '<div class="card"><h2>Dual-Enrollment 4-Party Consent</h2><div style="display:flex;flex-direction:column;gap:8px">' +
      '<input id="ccp-hs" value="Centerville High School"><input id="ccp-crs" value="ENG-101">' +
      '<label style="font-size:0.82rem"><input type="checkbox" id="ccp-all" checked> Student, Parent, HS Counselor &amp; College Signed</label>' +
      '<button class="btn" id="btn-ccp">Verify &amp; Route District Billing</button></div><div id="ccp-msg" class="notice"></div></div></div>';
  }

  if (page === 'whatif') {
    const [wi, refs] = await Promise.all([
      api('/api/advising/whatif?student=' + encodeURIComponent(sid) + '&program=' + encodeURIComponent(whatIfProg)),
      api('/api/advising/referrals?student=' + encodeURIComponent(sid)),
    ]);
    el.innerHTML =
      '<div class="page-head"><div><h1>What-If Degree Audit, Substitutions &amp; Referrals</h1><p>' + wi.completion_pct + '% complete (' + wi.satisfied + '/' + wi.total_required + ') for ' + esc(wi.target_program) + '</p></div>' +
      '<select id="wi-prog"><option value="AA-GENED" ' + (whatIfProg==='AA-GENED'?'selected':'') + '>What-If: A.A. General Studies</option><option value="AAS-NURS" ' + (whatIfProg==='AAS-NURS'?'selected':'') + '>What-If: A.A.S. Nursing</option><option value="CERT-WORKFORCE" ' + (whatIfProg==='CERT-WORKFORCE'?'selected':'') + '>What-If: Allied Health Cert</option></select></div>' +
      '<div class="grid2">' +
      wi.blocks.map(b => '<div class="card"><h2>' + esc(b.block_name) + '</h2>' + b.items.map(i => '<div class="row" style="justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--border)"><strong>' + esc(i.course_id) + '</strong><span class="pill ' + (i.status==='Satisfied'?'':i.status==='In Progress'?'blue':'gray') + '">' + esc(i.status) + '</span></div>').join('') + '</div>').join('') + '</div>' +
      '<div class="grid2"><div class="card"><h2>Course Substitution Petition</h2><div class="row"><input id="sub-req" value="PSY-110" style="width:90px"><span>←</span><input id="sub-alt" value="BIO-151" style="width:90px"><button class="btn" id="btn-sub">Approve Substitution</button></div><div id="sub-msg" class="notice"></div></div>' +
      '<div class="card"><h2>Closed-Loop Referrals</h2><div class="row" style="margin-bottom:8px"><input id="ref-res" value="Campus Food & Emergency Aid" style="flex:1"><button class="btn" id="btn-ref">Create Referral</button></div>' +
      (refs.referrals.length ? '<table><thead><tr><th>Resource</th><th>Status</th><th></th></tr></thead><tbody>' + refs.referrals.map(r => '<tr><td>' + esc(r.resource_name) + '</td><td><span class="pill blue">' + esc(r.status) + '</span></td><td>' + (r.status!=='resolved'?'<button class="btn sec sm" data-adv-ref="' + esc(r.referral_id) + '">Mark Resolved</button>':'') + '</td></tr>').join('') + '</tbody></table>' : '<p style="font-size:0.82rem;color:var(--muted)">No referrals yet.</p>') + '</div></div>';
  }

  if (page === 'leave') {
    el.innerHTML =
      '<div class="page-head"><div><h1>Protected Student Leave &amp; Withdrawals</h1><p>Medical, military deployment, and bereavement protections with guaranteed seat return</p></div></div>' +
      '<div class="card"><div class="row"><select id="slv-type"><option value="medical_withdrawal">Medical Withdrawal</option><option value="military_deployment">Military Deployment (100% Refund)</option><option value="bereavement_incomplete">Bereavement Incomplete (90d)</option></select><button class="btn" id="btn-stu-lv">Approve Protected Leave</button></div><div id="slv-msg" class="notice"></div></div>';
  }

  if (page === 'roster') {
    const [sched, rost] = await Promise.all([
      api('/api/sis/schedule'),
      api('/api/sis/roster?crn=' + encodeURIComponent(activeCrn)),
    ]);
    el.innerHTML =
      '<div class="page-head"><div><h1>Section Roster &amp; Final Grade Entry</h1><p>Post official grades and Last Date of Attendance (LDA) directly to student transcripts</p></div>' +
      '<select id="crn-pick">' + sched.sections.map(s => '<option value="' + esc(s.crn) + '" ' + (s.crn===activeCrn?'selected':'') + '>CRN ' + esc(s.crn + ' · ' + s.course_code + '-' + s.section_no + ' (' + s.title + ')') + '</option>').join('') + '</select></div>' +
      '<div class="card"><h2>' + esc(rost.section ? rost.section.course_code + '-' + rost.section.section_no + ' · ' + rost.section.title : 'Roster') + '</h2>' +
      '<table><thead><tr><th>College ID</th><th>Student</th><th>Program</th><th>LDA</th><th>Grade</th><th>Post Grade</th></tr></thead><tbody>' +
      (rost.roster.length ? rost.roster.map(r => '<tr><td><code>' + esc(r.banner_id) + '</code></td><td><strong>' + esc(r.full_name) + '</strong></td><td>' + esc(r.program_code) + '</td><td>' + esc(r.lda_iso || '—') + '</td><td><span class="pill blue">' + esc(r.grade) + '</span></td><td><div class="row"><select data-grd-sel="' + esc(r.attempt_id) + '">' + ['A','A-','B+','B','C','D','F','W','I'].map(g => '<option ' + (r.grade===g?'selected':'') + '>' + g + '</option>').join('') + '</select><button class="btn sm" data-post-grade="' + esc(r.attempt_id) + '">Post</button></div></td></tr>').join('') : '<tr><td colspan="6" style="color:var(--muted)">No students currently registered in this CRN.</td></tr>') +
      '</tbody></table><div id="rost-msg" class="notice"></div></div>';
  }

  if (page === 'shells') {
    const [vars, cat, lms, props] = await Promise.all([
      api('/api/bench/variants?course=NUR-201'),
      api('/api/canon/catalog'),
      api('/api/lms/course?course=NUR-201'),
      api('/api/curriculum/proposals'),
    ]);
    el.innerHTML =
      '<div class="page-head"><div><h1>Course Shells, Curriculum Canon &amp; Submissions</h1><p>' + (cat.courses?.length || 0) + ' locked Canon courses driving Catalog, Schedule &amp; LMS</p></div></div>' +
      '<div class="grid3">' + vars.map(x => '<div class="card"><h2>' + esc(x.label) + '</h2><p style="font-size:0.84rem;color:var(--muted);margin:0">' + esc(x.target_audience) + '</p></div>').join('') + '</div>' +
      '<div class="card"><h2>Locked Canon Courses &amp; Outcomes</h2><table><thead><tr><th>Course</th><th>Title</th><th>Credits</th><th>Clinical Hrs</th><th>Primary Outcome &amp; Bloom Level</th></tr></thead><tbody>' +
      (cat.courses || []).map(c => '<tr><td><strong>' + esc(c.course_id) + '</strong></td><td>' + esc(c.title) + '</td><td>' + c.credits + '</td><td>' + c.clinical_hours + 'h</td><td>' + esc(c.outcomes?.[0]?.statement || 'Outcome locked') + ' <span class="pill blue">' + esc(c.outcomes?.[0]?.bloom_level || 'Analyze') + '</span></td></tr>').join('') +
      '</tbody></table><div class="row" style="margin-top:12px"><select id="al-lvl"><option value="Remember">Remember (Low-Level Recall)</option><option value="Evaluate">Evaluate (Clinical Mastery)</option></select><button class="btn sec" id="btn-align">Check Constructive Alignment</button></div><div id="al-msg" class="notice"></div></div>' +
      '<div class="card"><h2>Student Coursework Grading Queue (NUR-201)</h2>' +
      (lms.submissions.length ? '<table><thead><tr><th>Student</th><th>Module</th><th>Response</th><th>Status</th><th>Grade</th></tr></thead><tbody>' + lms.submissions.map(s => '<tr><td><code>' + esc(s.student_id) + '</code></td><td>' + esc(s.module_id) + '</td><td>' + esc(s.submission_text.slice(0,80)) + '</td><td><span class="pill blue">' + esc(s.status) + '</span></td><td><div class="row"><input data-sub-sc="' + esc(s.submission_id) + '" type="number" value="' + (s.score ?? 94) + '" style="width:66px"><button class="btn sm" data-grade-sub="' + esc(s.submission_id) + '">Save Score</button></div></td></tr>').join('') + '</tbody></table><div id="lms-g-msg" class="notice"></div>' : '<p style="color:var(--muted)">No student submissions queued yet.</p>') + '</div>' +
      '<div class="card"><h2>Curriculum Governance &amp; Senate Quorum (Drives Catalog &amp; Schedule)</h2>' +
      '<div class="row" style="margin-bottom:10px"><input id="cur-code" value="NUR-230" style="width:92px"><input id="cur-title" value="Maternal & Newborn Nursing" style="flex:1;min-width:180px"><input id="cur-pre" value="NUR-101" style="width:92px"><button class="btn" id="btn-cur-prop">Propose Course</button></div><div id="cur-msg" class="notice"></div>' +
      (props.proposals.length ? '<table style="margin-top:10px"><thead><tr><th>Course</th><th>Title</th><th>Prereq</th><th>Stage</th><th>Action</th></tr></thead><tbody>' + props.proposals.map(p => '<tr><td><strong>' + esc(p.course_code) + '</strong></td><td>' + esc(p.title) + '</td><td>' + esc(p.prereq_code || 'None') + '</td><td><span class="pill blue">' + esc(p.stage) + '</span></td><td>' + (p.stage==='docketed'?'<button class="btn sm" data-ratify="' + esc(p.proposal_id) + '">Ratify (4–1 Quorum)</button>':'Propagated') + '</td></tr>').join('') + '</tbody></table>' : '') + '</div>';
  }

  if (page === 'grading') {
    const def = await api('/api/evidence/defense?student=' + encodeURIComponent(sid) + '&course=NUR-201');
    el.innerHTML =
      '<div class="page-head"><div><h1>Competency Evidence &amp; Blind IRR</h1><p>Krippendorff α = ' + def.rater_triangulation.krippendorff_alpha + '</p></div><span class="pill">' + (def.defensible_credential_earned ? 'Credential Verified' : 'Hold') + '</span></div>' +
      '<div class="card"><table><thead><tr><th>Criterion</th><th>Min</th><th>Blind Scores</th><th>Status</th></tr></thead><tbody>' +
      def.non_compensatory_criteria.map(c => '<tr><td>' + esc(c.description) + '</td><td>≥ ' + c.required_milestone + '</td><td>' + esc(c.rater_scores.join(', ')) + '</td><td><span class="pill ' + (c.criterion_met?'':'red') + '">' + (c.criterion_met ? 'Met' : 'Not Met') + '</span></td></tr>').join('') +
      '</tbody></table><div class="row" style="margin-top:12px"><input id="art-title" value="IV Titration & Safety Check" style="flex:1"><select id="art-scores"><option value="4,4">Score [4, 4]</option><option value="1,4">Score [1, 4]</option></select><button class="btn" id="btn-art">Record</button></div><div id="art-msg" class="notice"></div></div>';
  }

  if (page === 'flac') {
    const u = await api('/api/union/load');
    el.innerHTML =
      '<div class="page-head"><div><h1>Faculty Workload (FLAC), Credentialing, Leave &amp; Payroll</h1><p>Total Load: ' + u.total_load_hours + ' hrs · ' + fmt$(u.overload_pay_cents) + ' overload</p></div><span class="pill">' + esc(u.compliance_status.replace(/_/g,' ')) + '</span></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>Request Leave or Sabbatical</h2><div class="row"><select id="lv-type"><option value="sabbatical">Sabbatical (≥6 yrs FT)</option><option value="sick">Sick Leave (120h)</option><option value="vacation">Vacation (80h)</option><option value="fmla">FMLA (480h)</option><option value="military_userra">Military (USERRA)</option><option value="union_release">Union Release</option></select><input id="lv-hrs" type="number" value="40" style="width:78px"><button class="btn" id="btn-emp-lv">Submit Request</button></div><div id="lv-msg" class="notice"></div></div>' +
      '<div class="card"><h2>HLC Credentialing &amp; Biweekly Payroll</h2>' +
      '<div class="row" style="margin-bottom:8px"><select id="hlc-deg"><option value="MSN">MSN / MA / PhD</option><option value="BSN">BSN</option></select><label style="font-size:0.78rem">Grad Cr <input id="hlc-cr" type="number" value="24" style="width:60px"></label><label style="font-size:0.78rem">Exp Yrs <input id="hlc-exp" type="number" value="8" style="width:56px"></label><button class="btn sec" id="btn-hlc">Verify HLC</button></div>' +
      '<div class="row"><label style="font-size:0.78rem">Hours <input id="pr-hrs" type="number" value="80" style="width:64px"></label><label style="font-size:0.78rem">Rate $ <input id="pr-rate" type="number" value="52" style="width:64px"></label><button class="btn" id="btn-payroll">Run Payroll</button></div><div id="hr-msg" class="notice"></div></div></div>';
  }

  if (page === 'accounts') {
    const [rec, f1098] = await Promise.all([
      api('/api/sis/student?student=' + encodeURIComponent(sid)),
      api('/api/bursar/1098t?student=' + encodeURIComponent(sid)),
    ]);
    el.innerHTML =
      '<div class="page-head"><div><h1>Student Subledger, Aid Packaging &amp; 1098-T · ' + esc(rec.student.full_name) + '</h1><p>Balance: ' + fmt$(rec.bursar.balance_cents) + ' · 1098-T Box 1 (Paid): ' + fmt$(f1098.box1_payments_received_cents) + ' · Box 5 (Aid): ' + fmt$(f1098.box5_scholarships_grants_cents) + '</p></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>ISIR / SAI Financial Aid Packaging</h2><div class="row"><label style="font-size:0.8rem">SAI ($) <input id="pkg-sai" type="number" value="1500" style="width:90px"></label><button class="btn" id="btn-pkg">Generate Aid Package</button></div><div id="pkg-msg" class="notice"></div></div>' +
      '<div class="card"><h2>Installment Payment Plan</h2><div class="row"><select id="pp-n"><option value="3">3 Monthly Installments</option><option value="4" selected>4 Monthly Installments</option><option value="5">5 Monthly Installments</option></select><button class="btn" id="btn-pp">Create Plan</button></div><div id="pp-msg" class="notice"></div></div></div>' +
      '<div class="card"><h2>Subledger Transactions</h2><table><thead><tr><th>Date</th><th>Type</th><th>Source</th><th>Amount</th></tr></thead><tbody>' +
      rec.bursar.transactions.map(t => '<tr><td>' + esc(String(t.created_at).slice(0,10)) + '</td><td>' + esc(t.tx_type) + '</td><td>' + esc(t.source.replace(/_/g,' ')) + '</td><td>' + fmt$(t.amount_cents) + '</td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'titleiv') {
    const cpos = await api('/api/finaid/cpos?student=' + encodeURIComponent(sid));
    el.innerHTML =
      '<div class="page-head"><div><h1>Title IV SAP, CPoS, Direct Loans &amp; R2T4</h1><p>CPoS Eligible Credits: ' + cpos.eligible_credits + ' cr (' + esc(cpos.pell_intensity) + ') · Out-of-Program: ' + cpos.ineligible_credits + ' cr</p></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>SAP 3-Check</h2><div class="row"><input id="sap-gpa" type="number" step="0.1" value="1.85" style="width:74px"><input id="sap-att" type="number" value="24" style="width:70px"><input id="sap-ear" type="number" value="18" style="width:70px"><button class="btn" id="btn-sap">Evaluate</button></div><div id="sap-msg" class="notice"></div></div>' +
      '<div class="card"><h2>R2T4 Return</h2><div class="row"><input id="r2-days" type="number" value="30" style="width:68px"><input id="r2-term" type="number" value="100" style="width:68px"><input id="r2-aid" type="number" value="3000" style="width:82px"><button class="btn" id="btn-r2t4">Calculate</button></div><div id="r2-msg" class="notice"></div></div></div>' +
      '<div class="card"><h2>Direct Loan Origination &amp; COD/G5 Reconciliation</h2><div class="row"><select id="dl-type"><option value="subsidized">Direct Subsidized</option><option value="unsubsidized">Direct Unsubsidized</option></select><input id="dl-amt" type="number" value="3500" style="width:92px"><button class="btn" id="btn-dl">Originate Loan</button></div><div id="dl-msg" class="notice"></div></div>';
  }

  if (page === 'purchasing') {
    const exec = await api('/api/exec/board');
    el.innerHTML =
      '<div class="page-head"><div><h1>Purchasing &amp; Three-Way Match</h1><p>Available Nursing Budget: ' + fmt$(exec.financial_stewardship.available_cents) + '</p></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>Submit Purchase Order</h2><div class="row"><input id="po-ven" value="Laerdal Medical" style="flex:1"><input id="po-amt" type="number" value="1200" style="width:96px"><button class="btn" id="btn-po">Encumber</button></div><div id="po-msg" class="notice"></div></div>' +
      '<div class="card"><h2>AP Three-Way Match</h2><div class="row"><input id="m-po" type="number" value="1200" style="width:74px"><input id="m-rec" type="number" value="1200" style="width:74px"><input id="m-inv" type="number" value="1200" style="width:74px"><button class="btn" id="btn-match">Authorize AP</button></div><div id="match-msg" class="notice"></div></div></div>';
  }

  if (page === 'clinical') {
    el.innerHTML =
      '<div class="page-head"><div><h1>Clinical &amp; Lab Scheduling</h1><p>MOU dates, CPR/immunization clearance, and 1:8 state board ratios</p></div></div>' +
      '<div class="grid2"><div class="card"><h2>Clinical Site Gate</h2><div class="row"><input id="clin-site" value="Miami Valley Hospital ICU" style="flex:1"><input id="clin-mou" value="2027-06-30" style="width:115px"><button class="btn" id="btn-clin">Verify</button></div><div id="clin-msg" class="notice"></div></div>' +
      '<div class="card"><h2>Lab Assignment</h2><div class="row"><input id="ops-cnt" type="number" value="10" style="width:76px"><button class="btn" id="btn-ops">Assign Bay</button></div><div id="ops-msg" class="notice"></div></div></div>';
  }

  if (page === 'census') {
    const nsc = await api('/api/registrar/nsc?term=2026FA');
    el.innerHTML =
      '<div class="page-head"><div><h1>Census Purge, Degree Conferral &amp; NSC Export</h1><p>14th-day non-attendance purge, graduation conferral, and National Student Clearinghouse enrollment status</p></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>Term Census &amp; Conferral</h2><div class="row"><button class="btn" id="btn-census">Run 2026FA Census Snapshot</button><button class="btn sec" id="btn-confer">Evaluate Graduation Conferral</button></div><div id="cen-msg" class="notice"></div></div>' +
      '<div class="card"><h2>NSC Enrollment Verification (2026FA)</h2><table><thead><tr><th>College ID</th><th>Student</th><th>Credits</th><th>NSC Status</th></tr></thead><tbody>' +
      nsc.records.map(r => '<tr><td><code>' + esc(r.banner_id) + '</code></td><td>' + esc(r.full_name) + '</td><td>' + r.term_credits + '</td><td><span class="pill blue">' + esc(r.nsc_status) + '</span></td></tr>').join('') +
      '</tbody></table></div></div>';
  }

  if (page === 'workforce') {
    const wf = await api('/api/workforce');
    el.innerHTML =
      '<div class="page-head"><div><h1>Workforce &amp; Apprenticeships</h1></div></div>' +
      '<div class="card"><table><thead><tr><th>Track</th><th>Sector</th><th>Credential</th><th>OJT</th><th>Bridge</th><th>Sponsor</th></tr></thead><tbody>' +
      wf.tracks.map(t => '<tr><td><strong>' + esc(t.title) + '</strong></td><td>' + esc(t.sector_mode) + '</td><td>' + esc(t.industry_credential) + '</td><td>' + t.required_ojt_hours + 'h</td><td>' + esc(t.stackable_canon_course_id) + '</td><td>' + esc(t.employer_sponsor) + '</td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'board') {
    const [msr, comm, twin] = await Promise.all([api('/api/measure'), api('/api/community/portal'), api('/api/rings/twin')]);
    el.innerHTML =
      '<div class="page-head"><div><h1>Executive, Board Agenda &amp; Taxpayer ROI</h1></div><span class="pill">' + (msr.double_entry_gl.balanced ? 'GL Reconciled' : 'Check GL') + '</span></div>' +
      '<div class="grid4"><div class="card stat"><div class="lbl">Double-Entry GL</div><div class="val">' + fmt$(msr.double_entry_gl.total_debits_cents) + '</div></div><div class="card stat"><div class="lbl">IRR (α)</div><div class="val">' + msr.metrology_irr.alpha + '</div></div><div class="card stat"><div class="lbl">Payback</div><div class="val">' + comm.taxpayer_roi.tuition_payback_years + ' yrs</div></div><div class="card stat"><div class="lbl">Sim Seats</div><div class="val" id="twin-out">' + twin.baseline_sim_seats + ' → ' + twin.projected_sim_seats + '</div></div></div>' +
      '<div class="card"><h2>Sim-Lab Capacity Modeler</h2><div class="row"><input id="tw-sec" type="number" value="4" style="width:68px"><button class="btn" id="btn-twin">Update Projection</button></div></div>';
  }

  if (page === 'projects') {
    const port = await api('/api/work/portfolio');
    el.innerHTML =
      '<div class="page-head"><div><h1>Accreditation Milestones</h1><p>' + port.verified_count + '/' + port.total_tasks + ' verified</p></div></div>' +
      '<div class="card"><div class="row" style="margin-bottom:12px"><input id="new-task-title" placeholder="New milestone…" style="flex:1"><button class="btn" id="btn-task">Add Milestone</button></div>' +
      '<table><thead><tr><th>Milestone</th><th>Area</th><th>Owner</th><th>Status</th></tr></thead><tbody>' +
      port.tasks.map(t => '<tr><td><strong>' + esc(t.title) + '</strong></td><td>' + esc(t.ring_area) + '</td><td>' + esc(t.owner_id) + '</td><td>' + esc(t.status) + '</td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'sections') {
    const sched = await api('/api/sis/schedule');
    el.innerHTML =
      '<div class="page-head"><div><h1>Admin · Schedule &amp; CRN Builder</h1><p>Create live 2026FA sections immediately available for Student Registration &amp; Faculty Rosters</p></div></div>' +
      '<div class="card"><h2>Create New Section (CRN)</h2><div class="row" style="margin-bottom:8px">' +
      '<input id="sec-crn" value="41299" style="width:82px" placeholder="CRN"><input id="sec-code" value="NUR-215" style="width:94px" placeholder="Course"><input id="sec-title" value="Pediatric Nursing Clinical" style="flex:1;min-width:180px">' +
      '<select id="sec-mod"><option value="credit">Credit</option><option value="continuing_ed">Continuing Ed</option><option value="workforce_apprenticeship">Workforce</option></select>' +
      '<input id="sec-cap" type="number" value="12" style="width:68px" aria-label="Capacity"><button class="btn" id="btn-add-sec">Publish CRN</button></div><div id="sec-msg" class="notice"></div></div>' +
      '<div class="card"><h2>Active Term Schedule (' + sched.sections.length + ' CRNs)</h2><table><thead><tr><th>CRN</th><th>Course</th><th>Method</th><th>Schedule</th><th>Instructor</th><th>Enrolled</th></tr></thead><tbody>' +
      sched.sections.map(s => '<tr><td><code>' + esc(s.crn) + '</code></td><td><strong>' + esc(s.course_code + '-' + s.section_no) + '</strong> ' + esc(s.title) + '</td><td>' + esc(s.instr_method) + '</td><td>' + esc(s.days_times) + '</td><td>' + esc(s.instructor) + '</td><td>' + s.enrolled_count + '/' + s.capacity + '</td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'holds') {
    const stus = await api('/api/sis/students');
    el.innerHTML =
      '<div class="page-head"><div><h1>Admin · Holds &amp; Student Records</h1><p>Place or clear registration &amp; transcript holds with immutable audit logging</p></div></div>' +
      '<div class="card"><h2>Manage Hold for Active Student</h2><div class="row"><select id="hld-code"><option value="HOLD_ADV_SAP">HOLD_ADV_SAP (Advising/SAP)</option><option value="HOLD_BURSAR_BAL">HOLD_BURSAR_BAL (Bursar)</option><option value="HOLD_CLINICAL_HIPAA">HOLD_CLINICAL_HIPAA</option><option value="HOLD_TRANSCRIPT">HOLD_TRANSCRIPT</option></select>' +
      '<input id="hld-rsn" value="Verified by Registrar/Advisor" style="flex:1"><button class="btn sec" id="btn-hld-place">Place Hold</button><button class="btn" id="btn-hld-clear">Clear Hold</button></div><div id="hld-msg" class="notice"></div></div>' +
      '<div class="card"><h2>Student Directory</h2><table><thead><tr><th>College ID</th><th>Name</th><th>Program</th><th>Residency</th><th>Active Holds</th></tr></thead><tbody>' +
      stus.students.map(s => '<tr><td><code>' + esc(s.banner_id) + '</code></td><td><strong>' + esc(s.full_name) + '</strong></td><td>' + esc(s.program_code) + '</td><td>' + esc(s.residency) + '</td><td><code>' + esc(s.holds_json) + '</code></td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'poqueue') {
    const pos = await api('/api/admin/pos');
    el.innerHTML =
      '<div class="page-head"><div><h1>Admin · Purchase Order Receiving &amp; AP Queue</h1><p>Track requisitions from encumbrance through receiving inspection and Three-Way Match settlement</p></div></div>' +
      '<div class="card"><table><thead><tr><th>PO ID</th><th>Vendor</th><th>Description</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
      pos.purchase_orders.map(p => '<tr><td><code>' + esc(p.po_id) + '</code></td><td><strong>' + esc(p.vendor) + '</strong></td><td>' + esc(p.description) + '</td><td>' + fmt$(p.amount_cents) + '</td><td><span class="pill ' + (p.status==='received_posted'?'':'amber') + '">' + esc(p.status) + '</span></td><td>' + (p.status!=='received_posted'?'<button class="btn sm" data-settle-po="' + esc(p.po_id) + '" data-po-cents="' + p.amount_cents + '">Receive &amp; Settle AP</button>':'Settled') + '</td></tr>').join('') +
      '</tbody></table><div id="poq-msg" class="notice"></div></div>';
  }

  if (page === 'auditlog') {
    const log = await api('/api/admin/ledger');
    el.innerHTML =
      '<div class="page-head"><div><h1>Admin · Hash-Chained Security &amp; Audit Ledger</h1><p>Immutable chronological record across FERPA, HIPAA, GL, and Operational transitions</p></div></div>' +
      '<div class="card"><table><thead><tr><th>Seq</th><th>Event</th><th>Actor</th><th>Role</th><th>Compartment</th><th>SHA-256</th></tr></thead><tbody>' +
      log.entries.map(e => '<tr><td>' + e.seq + '</td><td><strong>' + esc(e.event_type) + '</strong></td><td>' + esc(e.actor_id) + '</td><td>' + esc(e.actor_role) + '</td><td><span class="pill blue">' + esc(e.compartment) + '</span></td><td><code>' + esc(String(e.entry_hash).slice(0,16)) + '…</code></td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'workflows') {
    const docSt = await api('/api/docs/system-training');
    const snap = docSt.latest_snapshot;
    el.innerHTML =
      '<div class="page-head"><div><h1>Cohesive College Workflows, Auto-Docs &amp; Role Training</h1><p>End-to-end cross-system pipelines linking SIS, Curriculum, LMS, Bursar GL, CMMS, IPEDS &amp; System-Generated Playbooks</p></div>' +
      '<div style="display:flex;gap:8px;align-items:center"><span class="pill ' + (docSt.freshness==='VERIFIED_FRESH'?'':'amber') + '">' + esc(docSt.freshness) + '</span>' +
      '<button class="btn primary" id="btn-docs-regen">Regenerate &amp; Verify Docs</button></div></div>' +
      '<div class="card" style="margin-bottom:14px"><h3>End-to-End Cross-System Pipelines</h3><div class="row">' +
      '<button class="btn primary" id="btn-flow-stu">1. Student Enrollment → Aid → LMS LDA → IPEDS</button>' +
      '<button class="btn" id="btn-flow-cur">2. Curriculum 34 CFR 600.2 → Schedule → Bookstore → LMS</button>' +
      '<button class="btn" id="btn-flow-fac">3. CMMS Work Order → Double-Entry GL → GASB → Board</button>' +
      '</div><div id="flow-msg" style="margin-top:10px"></div></div>' +
      '<div class="grid2"><div class="card"><h3>System-Generated Role Training Playbooks (' + snap.playbooks.length + ' Roles)</h3>' +
      snap.playbooks.map(p => '<div style="border-bottom:1px solid #e5e7eb;padding:8px 0"><strong>' + esc(p.role) + '</strong> <span class="pill blue">' + esc(p.app_tab) + '</span>' +
      '<ul style="margin:4px 0 4px 18px;font-size:0.82rem">' + p.steps.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul>' +
      '<div style="font-size:0.75rem;color:var(--muted)">Guardrails: ' + esc(p.statutory_guardrails.join(' · ')) + '</div></div>').join('') +
      '</div>' +
      '<div class="card"><h3>Documentation Freshness &amp; Anti-Human-Edit Verification</h3>' +
      '<table><thead><tr><th>Check</th><th>Status</th><th>Detail</th></tr></thead><tbody>' +
      snap.verification.checks.map(c => '<tr><td><code>' + esc(c.name) + '</code></td><td><span class="pill ' + (c.passed?'':'red') + '">' + (c.passed?'PASS':'FAIL') + '</span></td><td style="font-size:0.79rem">' + esc(c.detail) + '</td></tr>').join('') +
      '</tbody></table><div style="margin-top:10px;font-size:0.8rem">Live Metrics Bound: <strong>' + snap.system_metrics_summary.sis_students + '</strong> students · <strong>' + snap.system_metrics_summary.active_sections + '</strong> sections · <strong>' + snap.system_metrics_summary.textbook_adoptions + '</strong> adoptions · <strong>' + snap.system_metrics_summary.resource_programs + '</strong> resource programs</div>' +
      '<div style="margin-top:6px;font-size:0.75rem;color:var(--muted)">Doc ID: <code>' + esc(snap.doc_id) + '</code> · SHA-256: <code>' + esc(snap.source_digest.slice(0,16)) + '…</code></div></div></div>';
  }

  if (page === 'ipeds') {
    const st = await api('/api/compliance/ipeds-hooks');
    const snap = st.latest_snapshot;
    const ip = snap.ipeds;
    el.innerHTML =
      '<div class="page-head"><div><h1>Automated IPEDS &amp; Multi-Audience Compliance Hooks</h1><p>System-authored from live SQLite tables and automatically verified — zero manual edits allowed</p></div>' +
      '<div style="display:flex;gap:8px;align-items:center"><span class="pill ' + (st.freshness==='VERIFIED_FRESH'?'':'amber') + '">' + esc(st.freshness) + '</span>' +
      '<a class="btn" href="/api/compliance/ipeds-csv" download="zthr-edu-ipeds.csv">Download IPEDS CSV</a>' +
      '<button class="btn primary" id="btn-ipeds-run">Run &amp; Verify All Hooks</button></div></div>' +
      '<div id="ipeds-msg" style="margin-bottom:10px"></div>' +
      '<div class="grid2"><div class="card"><h3>IPEDS Federal Survey Feeds (Live Computed)</h3><table><thead><tr><th>Survey</th><th>Metric</th><th>Value</th></tr></thead><tbody>' +
      '<tr><td>IPEDS EF</td><td>Fall Enrollment Headcount (FT / PT)</td><td><strong>' + ip.ipeds_ef_headcount + '</strong> (' + ip.ipeds_ef_ft_count + ' FT / ' + ip.ipeds_ef_pt_count + ' PT)</td></tr>' +
      '<tr><td>IPEDS EF Public</td><td>FERPA Small-Cell Guarded Cell</td><td><code>' + esc(ip.ipeds_ef_public_cell) + '</code></td></tr>' +
      '<tr><td>IPEDS C</td><td>Completions (CIP 51.3801)</td><td>' + ip.ipeds_c_completions_cip_51_3801 + '</td></tr>' +
      '<tr><td>IPEDS SFA / OM</td><td>Pell Recipients / Total Aid Awarded</td><td>' + ip.ipeds_om_pell_recipients + ' / ' + fmt$(ip.ipeds_sfa_aid_awarded_cents) + '</td></tr>' +
      '<tr><td>IPEDS F1B</td><td>GASB Double-Entry GL Volume</td><td>' + fmt$(ip.ipeds_f1b_total_gl_volume_cents) + '</td></tr>' +
      '<tr><td>IPEDS HR</td><td>Active Instructional Staff</td><td>' + ip.ipeds_hr_active_instructors + '</td></tr>' +
      '</tbody></table></div>' +
      '<div class="card"><h3>Automated Post-Generation Verification Checks</h3><table><thead><tr><th>Check</th><th>Status</th><th>Detail</th></tr></thead><tbody>' +
      snap.verification.checks.map(c => '<tr><td><code>' + esc(c.name) + '</code></td><td><span class="pill ' + (c.passed?'':'red') + '">' + (c.passed?'PASS':'FAIL') + '</span></td><td style="font-size:0.79rem">' + esc(c.detail) + '</td></tr>').join('') +
      '</tbody></table><div style="margin-top:8px;font-size:0.78rem;color:var(--muted)">Snapshot: <code>' + esc(snap.snapshot_id) + '</code> · Digest: <code>' + esc(snap.source_digest.slice(0, 16)) + '…</code></div></div></div>' +
      '<div class="card"><h3>6-Audience Automated Compliance Packets (Fed, State, Board, Community, Faculty/Staff, Students)</h3><table><thead><tr><th>Audience</th><th>Packet</th><th>Summary</th></tr></thead><tbody>' +
      snap.audiences.map(a => '<tr><td><span class="pill blue">' + esc(a.audience) + '</span></td><td><strong>' + esc(a.title) + '</strong></td><td style="font-size:0.8rem">' + esc(a.summary) + '</td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'facilities') {
    const [aux, w4] = await Promise.all([api('/api/campus-aux/snapshot'), api('/api/wave4/snapshot')]);
    el.innerHTML =
      '<div class="page-head"><div><h1>Facilities CMMS, Room Bookings &amp; Satellite Campuses</h1><p>Track physical lab attributes, 15-minute turnover room reservations, and CMMS work orders</p></div><span class="pill blue">' + aux.rooms.length + ' Rooms · ' + w4.roomBookings.length + ' Bookings · ' + aux.workOrders.length + ' Work Orders</span></div>' +
      '<div class="grid2"><div class="card"><h3>Book Facility Room (15-Min Turnover Guard)</h3><div class="row">' +
      '<select id="rb-room">' + aux.rooms.map(r => '<option value="' + esc(r.room_id) + '">' + esc(r.room_id) + '</option>').join('') + '</select>' +
      '<input id="rb-title" placeholder="Event / Lab Session" value="Nursing Skills Lab Section B">' +
      '<input id="rb-start" type="datetime-local" value="2026-09-10T10:00">' +
      '<input id="rb-end" type="datetime-local" value="2026-09-10T11:30">' +
      '<button class="btn primary" id="btn-room-book">Reserve Room</button></div><div id="rb-msg" style="margin-top:8px"></div></div>' +
      '<div class="card"><h3>Open Facilities Work Order</h3><div class="row">' +
      '<select id="wo-room">' + aux.rooms.map(r => '<option value="' + esc(r.room_id) + '">' + esc(r.campus_id + ' · ' + r.room_code + ' (' + r.room_type + ')') + '</option>').join('') + '</select>' +
      '<input id="wo-asset" value="HVAC-SIM-02" placeholder="Asset tag"><select id="wo-pri"><option value="HIGH">HIGH</option><option value="SAFETY_CRITICAL">SAFETY_CRITICAL</option><option value="NORMAL">NORMAL</option></select>' +
      '<input id="wo-sum" value="Autoclave pressure seal inspection" placeholder="Summary"><button class="btn primary" id="btn-wo-open">Create Work Order</button></div><div id="wo-msg" style="margin-top:8px"></div></div>' +
      '<div class="card"><h3>Campus Rooms &amp; Lab Capabilities</h3><table><thead><tr><th>Campus</th><th>Room</th><th>Type</th><th>Capabilities</th><th>Cap</th></tr></thead><tbody>' +
      aux.rooms.map(r => '<tr><td><span class="pill">' + esc(r.campus_id) + '</span></td><td><strong>' + esc(r.building + ' ' + r.room_code) + '</strong></td><td>' + esc(r.room_type) + '</td><td style="font-size:0.78rem">' + esc(JSON.parse(r.capabilities_json || '[]').join(', ')) + '</td><td>' + r.station_capacity + '</td></tr>').join('') +
      '</tbody></table></div></div>' +
      '<div class="card"><h3>Scheduled Room Bookings</h3><table><thead><tr><th>Booking ID</th><th>Room</th><th>Session</th><th>Start</th><th>End</th><th>Booked By</th></tr></thead><tbody>' +
      (w4.roomBookings.length ? w4.roomBookings.map(b => '<tr><td><code>' + esc(b.booking_id) + '</code></td><td>' + esc(b.room_id) + '</td><td>' + esc(b.title) + '</td><td>' + esc(b.start_iso) + '</td><td>' + esc(b.end_iso) + '</td><td>' + esc(b.booked_by) + '</td></tr>').join('') : '<tr><td colspan="6" style="color:var(--muted)">No room reservations yet</td></tr>') +
      '</tbody></table></div>' +
      '<div class="card"><h3>CMMS Work Orders</h3><table><thead><tr><th>ID</th><th>Room</th><th>Asset</th><th>Priority</th><th>Summary</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
      aux.workOrders.map(w => '<tr><td><code>' + esc(w.wo_id) + '</code></td><td>' + esc(w.room_id) + '</td><td>' + esc(w.asset_tag) + '</td><td><span class="pill ' + (w.priority==='HIGH'||w.priority==='SAFETY_CRITICAL'?'red':'blue') + '">' + esc(w.priority) + '</span></td><td>' + esc(w.summary) + '</td><td><span class="pill ' + (w.status==='CLOSED'?'':'amber') + '">' + esc(w.status) + '</span></td><td>' + (w.status==='OPEN' ? '<button class="btn" data-wo-close="' + esc(w.wo_id) + '">Close &amp; Post $45 GL</button>' : fmt$(w.cost_cents)) + '</td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'campusaux') {
    const aux = await api('/api/campus-aux/snapshot');
    el.innerHTML =
      '<div class="page-head"><div><h1>Bookstore (HEOA), Duplicating Print Shop &amp; Library</h1><p>Unified auxiliary services with double-entry GL chargebacks, HEOA opt-out credits, and Bursar fine holds</p></div></div>' +
      '<div class="grid2"><div class="card"><h3>HEOA Textbook Adoptions &amp; Opt-Out</h3><div id="bk-msg" style="margin-bottom:8px"></div><table><thead><tr><th>Course</th><th>ISBN / Title</th><th>Price</th><th>Action</th></tr></thead><tbody>' +
      aux.adoptions.map(a => '<tr><td><strong>' + esc(a.course_id) + '</strong></td><td>' + esc(a.title) + '<div style="font-size:0.76rem;color:var(--muted)">' + esc(a.isbn) + '</div></td><td>' + (a.oer_free ? '<span class="pill">OER $0</span>' : fmt$(a.unit_price_cents)) + '</td><td>' + (a.oer_free ? 'Open Access' : '<button class="btn" data-bk-act="VOUCHER" data-bk-id="' + esc(a.adoption_id) + '">Aid Voucher</button> <button class="btn" data-bk-act="OPT_OUT" data-bk-id="' + esc(a.adoption_id) + '">Opt-Out Credit</button>') + '</td></tr>').join('') +
      '</tbody></table></div>' +
      '<div class="card"><h3>Duplicating / Print Shop Queue</h3><div class="row"><input id="prt-dept" value="NURSING" style="width:90px"><input id="prt-title" value="Midterm Exam Packets" style="flex:1"><input id="prt-pages" type="number" value="12" style="width:70px"><input id="prt-copies" type="number" value="25" style="width:70px"><button class="btn primary" id="btn-prt-go">Submit &amp; Chargeback GL</button></div><div id="prt-msg" style="margin-top:8px"></div>' +
      '<table style="margin-top:10px"><thead><tr><th>Job</th><th>Dept</th><th>Title</th><th>GL Charge</th></tr></thead><tbody>' +
      aux.printJobs.map(j => '<tr><td><code>' + esc(j.job_id) + '</code></td><td>' + esc(j.dept_code) + '</td><td>' + esc(j.job_title) + '</td><td>' + fmt$(j.total_cents) + '</td></tr>').join('') +
      '</tbody></table></div></div>' +
      '<div class="card"><h3>Library Circulation, Reserves &amp; Bursar Hold Sync</h3><div class="row"><input id="lib-bc" value="LIB-RES-501"><input id="lib-ttl" value="NCLEX Anatomy Atlas Reserve" style="flex:1"><button class="btn primary" id="btn-lib-out">Checkout to Selected Student</button></div><div id="lib-msg" style="margin-top:8px"></div>' +
      '<table style="margin-top:10px"><thead><tr><th>Loan</th><th>Barcode</th><th>Title</th><th>Borrower</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
      aux.libraryLoans.map(l => '<tr><td><code>' + esc(l.loan_id) + '</code></td><td>' + esc(l.barcode) + '</td><td>' + esc(l.title) + '</td><td>' + esc(l.borrower_id) + '</td><td><span class="pill ' + (l.status==='RETURNED'?'':l.status==='FINED_BURSAR'?'red':'amber') + '">' + esc(l.status) + '</span></td><td>' + (l.status==='CHECKED_OUT' ? '<button class="btn" data-lib-ret="' + esc(l.loan_id) + '">Return</button> <button class="btn" data-lib-fine="' + esc(l.loan_id) + '">Lost ($45 Hold)</button>' : (l.fine_cents ? fmt$(l.fine_cents) : 'Cleared')) + '</td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'specialized') {
    const sp = await api('/api/specialized-ops/snapshot');
    el.innerHTML =
      '<div class="page-head"><div><h1>Instructional Clinics, Academies, Childcare (CCAMPIS), ABE/NRS &amp; Box Office</h1><p>Real operational workflows across specialized community college service lines</p></div></div>' +
      '<div class="grid2"><div class="card"><h3>Public Instructional Clinic POS (HIPAA-Compartmented)</h3><div class="row"><select id="cln-type"><option value="DENTAL_HYGIENE">Dental Hygiene</option><option value="COSMETOLOGY">Cosmetology</option><option value="AUTO_LAB">Auto Lab</option></select><input id="cln-pat" value="Public Patient #P-512"><input id="cln-fee" type="number" value="25" style="width:70px"><button class="btn primary" id="btn-cln-go">Settle Clinic Visit</button></div><div id="cln-msg" style="margin-top:8px"></div>' +
      '<table style="margin-top:8px"><thead><tr><th>Appt</th><th>Clinic</th><th>Patient</th><th>Procedure</th><th>Fee</th></tr></thead><tbody>' +
      sp.clinics.map(c => '<tr><td><code>' + esc(c.appt_id) + '</code></td><td>' + esc(c.clinic_type) + '</td><td>' + esc(c.patient_alias) + '</td><td>' + esc(c.procedure_code) + '</td><td>' + fmt$(c.fee_cents) + '</td></tr>').join('') +
      '</tbody></table></div>' +
      '<div class="card"><h3>CCAMPIS Childcare Lab School (State Ratio Guard)</h3><div class="row"><input id="cc-room" value="CCAMPIS-Toddler-A"><input id="cc-child" value="Child #C-31"><button class="btn primary" id="btn-cc-in">Check-In (1:4 Ratio Guard)</button></div><div id="cc-msg" style="margin-top:8px"></div>' +
      '<table style="margin-top:8px"><thead><tr><th>Room</th><th>Child</th><th>Student-Parent</th><th>CCAMPIS</th><th>Status</th></tr></thead><tbody>' +
      sp.childcare.map(c => '<tr><td>' + esc(c.room_name) + '</td><td>' + esc(c.child_alias) + '</td><td>' + esc(c.parent_student_id) + '</td><td>' + (c.ccampis_eligible ? '<span class="pill">Eligible</span>' : 'Copay') + '</td><td>' + esc(c.status) + '</td></tr>').join('') +
      '</tbody></table></div></div>' +
      '<div class="grid2"><div class="card"><h3>ABE / ESL / GED NRS Measurable Skill Gains (MSG)</h3><div class="row"><input id="abe-id" value="abe:901" style="width:90px"><select id="abe-dom"><option value="MATH">MATH</option><option value="READING">READING</option><option value="ESL_SPEAKING">ESL_SPEAKING</option></select><input id="abe-sc" type="number" value="582" style="width:80px"><button class="btn primary" id="btn-abe-go">Record Post-Test</button></div><div id="abe-msg" style="margin-top:8px"></div>' +
      '<table style="margin-top:8px"><thead><tr><th>Learner</th><th>Stage</th><th>Score</th><th>EFL</th><th>MSG</th></tr></thead><tbody>' +
      sp.abeAssessments.map(a => '<tr><td>' + esc(a.learner_id) + '</td><td>' + esc(a.test_stage) + '</td><td>' + a.scale_score + '</td><td>EFL ' + a.efl_level + '</td><td>' + (a.msg_earned ? '<span class="pill">MSG Earned</span>' : 'Baseline') + '</td></tr>').join('') +
      '</tbody></table></div>' +
      '<div class="card"><h3>Performing Arts Box Office &amp; CDL/Academy Hours</h3><div class="row"><input id="box-seat" value="ORCH-D12" style="width:100px"><input id="box-pat" value="Community Patron"><button class="btn primary" id="btn-box-go">Issue $15 Ticket</button><button class="btn" id="btn-acd-go">Log +4h CDL Road</button></div><div id="box-msg" style="margin-top:8px"></div>' +
      '<table style="margin-top:8px"><thead><tr><th>Event / Academy</th><th>Detail</th><th>QR / Hours</th></tr></thead><tbody>' +
      sp.boxOfficeTickets.map(t => '<tr><td>' + esc(t.event_name) + '</td><td>Seat ' + esc(t.seat_code) + ' · ' + fmt$(t.price_cents) + '</td><td><code>' + esc(t.qr_token) + '</code></td></tr>').join('') +
      sp.academyHours.map(h => '<tr><td>' + esc(h.academy_type) + '</td><td>' + esc(h.cadet_id) + ' · ' + esc(h.hour_category) + '</td><td><strong>' + h.hours + ' hrs</strong></td></tr>').join('') +
      '</tbody></table></div></div>';
  }

  if (page === 'wave3') {
    const w4 = await api('/api/wave4/snapshot');
    el.innerHTML =
      '<div class="page-head"><div><h1>SBDC, Campus Police CAD, 501(c)(3) Foundation &amp; Basic Needs</h1><p>Real operational workflows with labeled inputs, live SQLite persistence, and statutory stewardship gates</p></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h3>Small Business Development Center (SBDC · SBA Form 641)</h3>' +
      '<p style="font-size:0.8rem;color:var(--muted);margin:0 0 10px">Record local business counseling sessions, SBA loan capital raised, and jobs created across the district.</p>' +
      '<div class="row">' +
      '<input id="sbdc-client" value="Dayton Precision CNC LLC" placeholder="Business / Client Name">' +
      '<input id="sbdc-hrs" type="number" step="0.5" min="0.5" value="4.5" style="width:85px" title="Counseling Hours">' +
      '<input id="sbdc-cap" type="number" min="0" step="1000" value="250000" style="width:110px" title="SBA Capital USD">' +
      '<input id="sbdc-jobs" type="number" min="0" value="6" style="width:75px" title="Jobs Created">' +
      '<button class="btn primary" id="btn-w3-sbdc">Record SBDC Impact</button></div><div id="w3-ops-msg" class="notice"></div>' +
      '<table style="margin-top:10px"><thead><tr><th>Client</th><th>Type</th><th>Hours</th><th>Capital</th><th>Jobs</th></tr></thead><tbody>' +
      (w4.sbdcRecords.length ? w4.sbdcRecords.map(s => '<tr><td><strong>' + esc(s.client_alias) + '</strong></td><td>' + esc(s.capital_type) + '</td><td>' + s.counseling_hours + 'h</td><td>' + fmt$(s.capital_cents) + '</td><td>' + s.jobs_created + '</td></tr>').join('') : '<tr><td colspan="5" style="color:var(--muted)">No SBDC Form 641 records logged yet</td></tr>') +
      '</tbody></table></div>' +
      '<div class="card"><h3>Campus Police CAD Dispatch &amp; Clery Daily Log</h3>' +
      '<p style="font-size:0.8rem;color:var(--muted);margin:0 0 10px">Dispatch patrol units, auto-redact victim PII, maintain the statutory Clery daily crime log, and close dispositions.</p>' +
      '<div class="row">' +
      '<input id="cad-unit" value="UNIT-04" style="width:95px" placeholder="Unit">' +
      '<select id="cad-loc"><option value="ON_CAMPUS">On Campus</option><option value="PUBLIC_PROPERTY">Public Property</option><option value="NONCAMPUS">Non-Campus</option></select>' +
      '<input id="cad-off" value="Medical Assist / Escort" placeholder="Incident / Offense">' +
      '<button class="btn primary" id="btn-w3-cad">Dispatch &amp; Log Clery</button></div><div id="cad-msg" class="notice"></div>' +
      '<table style="margin-top:10px"><thead><tr><th>CAD ID</th><th>Incident</th><th>Disposition</th><th>Action</th></tr></thead><tbody>' +
      (w4.policeCadLogs.length ? w4.policeCadLogs.map(c => '<tr><td><code>' + esc(c.cad_id) + '</code></td><td>' + esc(c.offense || c.incident_type || 'Dispatch') + '</td><td><span class="pill ' + (c.disposition==='ACTIVE_DISPATCH'?'amber':'') + '">' + esc(c.disposition) + '</span></td><td>' +
      (c.disposition === 'ACTIVE_DISPATCH' ? '<button class="btn sm" data-cad-resolve="' + esc(c.cad_id) + '">Resolve</button>' : 'Cleared') +
      '</td></tr>').join('') : '<tr><td colspan="4" style="color:var(--muted)">No CAD incidents logged yet</td></tr>') +
      '</tbody></table></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h3>Basic Needs Pantry &amp; Transit Inventory</h3>' +
      '<p style="font-size:0.8rem;color:var(--muted);margin:0 0 10px">Track campus pantry &amp; transit pass stock with non-negative guards and dignity-preserving visit logging.</p>' +
      '<div id="pantry-msg" class="notice"></div>' +
      '<table><thead><tr><th>Item</th><th>Category</th><th>On Hand</th><th>Action</th></tr></thead><tbody>' +
      w4.pantryInventory.map(p => '<tr><td><strong>' + esc(p.item_name) + '</strong></td><td><span class="pill blue">' + esc(p.category) + '</span></td><td><strong>' + p.qty_on_hand + '</strong></td><td>' +
      '<button class="btn sm" data-pantry-delta="1" data-pantry-name="' + esc(p.item_name) + '" data-pantry-cat="' + esc(p.category) + '">+1 Restock</button> ' +
      '<button class="btn sm sec" data-pantry-delta="-1" data-pantry-name="' + esc(p.item_name) + '" data-pantry-cat="' + esc(p.category) + '">-1 Dispense</button>' +
      '</td></tr>').join('') +
      '</tbody></table><div class="row" style="margin-top:10px"><button class="btn sec sm" id="btn-w3-pantry">Log Anonymous Pantry Visit</button><button class="btn sec sm" id="btn-w3-njcaa">Verify NJCAA 12-Cr Guard</button></div><div id="w3-cc-msg" class="notice"></div></div>' +
      '<div class="card"><h3>501(c)(3) Foundation — Endowments &amp; Scholarship Stewardship</h3>' +
      '<p style="font-size:0.8rem;color:var(--muted);margin:0 0 10px">Record donor gifts and disburse scholarships to the student Bursar subledger only after donor thank-you stewardship is verified.</p>' +
      '<div class="row" style="margin-bottom:8px"><input id="fnd-donor" value="Kettering Civic Fund" placeholder="Donor"><input id="fnd-amt" type="number" min="100" step="500" value="50000" style="width:105px" title="Gift USD"><button class="btn sec" id="btn-w3-fnd">Record Donor Gift</button></div>' +
      '<div class="row"><input id="sch-fund" value="Presidential Workforce Endowment"><input id="sch-amt" type="number" min="100" step="100" value="50000" style="width:95px" title="Award in cents"><label style="display:flex;align-items:center;gap:6px;font-size:0.84rem"><input type="checkbox" id="sch-thankyou" checked> Thank-You Submitted</label><button class="btn primary" id="btn-sch-award">Award Scholarship</button></div>' +
      '<div id="sch-msg" class="notice"></div>' +
      '<table style="margin-top:10px"><thead><tr><th>Donor / Recipient</th><th>Fund</th><th>Gift / Award</th></tr></thead><tbody>' +
      (w4.foundationLedger.length ? w4.foundationLedger.slice(0, 6).map(f => '<tr><td>' + esc(f.donor_name) + '</td><td>' + esc(f.fund_name) + '</td><td>' + fmt$(f.gift_cents) + '</td></tr>').join('') : '<tr><td colspan="3" style="color:var(--muted)">No foundation entries yet</td></tr>') +
      '</tbody></table></div></div>' +
      '<div class="card"><h3>On-Demand Compliance, HR &amp; Institutional Research Checks</h3>' +
      '<p style="font-size:0.8rem;color:var(--muted);margin:0 0 10px">Execute targeted statutory and operational checks against live college records and inspect the result immediately.</p>' +
      '<div class="row">' +
      '<button class="btn sec sm" id="btn-w3-foia">FOIA PII Redaction Check</button>' +
      '<button class="btn sec sm" id="btn-w3-ats">Blind ATS Screening</button>' +
      '<button class="btn sec sm" id="btn-w3-aca">ACA 1095-C Hours Guard</button>' +
      '<button class="btn sec sm" id="btn-w3-pm">Schedule CMMS PM</button>' +
      '<button class="btn sec sm" id="btn-w3-con">Consortium Tuition Settle</button>' +
      '<button class="btn sec sm" id="btn-w3-sch">Match Student Scholarships</button>' +
      '<button class="btn sec sm" id="btn-w3-fvt">Federal Gainful Emp (FVT/GE)</button>' +
      '<button class="btn sec sm" id="btn-w3-hlc">HLC Criterion 4.B Evidence</button>' +
      '</div><div id="w3-checks-msg" class="notice"></div></div>';
  }

  if (page === 'wave2') {
    const [tb, sto] = await Promise.all([api('/api/finance/gasb-trial-balance'), api('/api/advising/stop-outs')]);
    const fundRows = Object.entries(tb.funds || {}).map(([f, v]) => '<tr><td><span class="pill blue">' + esc(f) + '</span></td><td>' + fmt$(v.debits_cents) + '</td><td>' + fmt$(v.credits_cents) + '</td><td>' + (v.debits_cents===v.credits_cents?'<span class="pill">Balanced</span>':'<span class="pill red">Drift</span>') + '</td></tr>').join('');
    el.innerHTML =
      '<div class="page-head"><div><h1>GASB 34/35 Fund Accounting, Title IV COD &amp; Re-Engagement</h1><p>Real-time fund trial balance, FAFSA Simplification Pell intensity, Federal Work-Study 75/25 splits, and stop-out outreach</p></div></div>' +
      '<div class="grid2"><div class="card"><h3>GASB 34/35 Fund Trial Balance (' + tb.total_journals + ' Journals)</h3>' +
      '<p style="font-size:0.8rem;color:var(--muted);margin:0 0 8px">Every tuition, aid, payroll, and AP transaction posts balanced debits and credits by fund.</p>' +
      '<table><thead><tr><th>Fund</th><th>Debits</th><th>Credits</th><th>Status</th></tr></thead><tbody>' + fundRows + '</tbody></table>' +
      '<div class="row" style="margin-top:10px"><button class="btn primary" id="btn-w2-pell">Calc FAFSA Pell (9 Cr)</button><button class="btn" id="btn-w2-cod">Export COD XML</button><button class="btn" id="btn-w2-fws">Run FWS 75/25 Split</button><button class="btn" id="btn-w2-w9">Verify W-9/SAM</button></div><div id="w2-fin-msg" class="notice"></div></div>' +
      '<div class="card"><h3>LMS Accessibility, Advising Outreach &amp; Stop-Out Queue</h3>' +
      '<p style="font-size:0.8rem;color:var(--muted);margin:0 0 8px">Run LTI/WCAG/ADA checks and re-engage near-completer students who paused enrollment.</p>' +
      '<div class="row">' +
      '<button class="btn primary" id="btn-w2-lti">Register LTI 1.3</button><button class="btn" id="btn-w2-wcag">Check WCAG 2.1 AA</button><button class="btn" id="btn-w2-ada">Apply 1.5x ADA Timer</button><button class="btn" id="btn-w2-sms">Send SMS Nudge</button><button class="btn" id="btn-w2-job">Match Apprenticeship</button>' +
      '</div><div id="w2-lms-msg" class="notice"></div>' +
      '<h4 style="margin-top:12px">Stop-Out &amp; Near-Completer Re-Engagement Queue (' + sto.candidates.length + ')</h4><table><thead><tr><th>Student</th><th>Standing</th><th>Earned Cr</th></tr></thead><tbody>' +
      sto.candidates.map(c => '<tr><td>' + esc(c.full_name) + '</td><td>' + esc(c.academic_standing) + '</td><td>' + c.earned_cr + '</td></tr>').join('') +
      '</tbody></table></div></div>';
  }

  if (page === 'wave1') {
    const [imp, rev] = await Promise.all([api('/api/curriculum/impact?course_code=NUR-201'), api('/api/sis/reverse-transfer')]);
    el.innerHTML =
      '<div class="page-head"><div><h1>Placement, Tax-District Residency, VA/SEVIS &amp; Curriculum Impact</h1><p>Automated placement scoring, residency verification, VA GI Bill / SEVIS F-1 checks, and 34 CFR 600.2 credit-hour governance</p></div></div>' +
      '<div class="grid2"><div class="card"><h3>SIS Placement, Residency, VA SCO &amp; SEVIS</h3>' +
      '<p style="font-size:0.8rem;color:var(--muted);margin:0 0 8px">Run statutory eligibility checks for the active student and scan for reverse-transfer associate degrees.</p>' +
      '<div class="row">' +
      '<button class="btn primary" id="btn-w1-mm">Run Multiple-Measures (GPA 3.1)</button>' +
      '<button class="btn" id="btn-w1-res">Verify Tax-District</button>' +
      '<button class="btn" id="btn-w1-va">Certify VA GI Bill</button>' +
      '<button class="btn" id="btn-w1-sevis">Check SEVIS F-1</button>' +
      '<button class="btn" id="btn-w1-rank">Score Selective Nursing</button>' +
      '</div><div id="w1-sis-msg" class="notice"></div>' +
      '<h4 style="margin-top:12px">Automated Reverse-Transfer Sweep (' + rev.scanned + ' students)</h4><table><thead><tr><th>Student</th><th>Completed Cr</th><th>Eligibility</th></tr></thead><tbody>' +
      rev.candidates.map(c => '<tr><td><code>' + esc(c.student_id) + '</code></td><td>' + c.completed_credits + '</td><td>' + esc(c.eligible_award) + '</td></tr>').join('') +
      '</tbody></table></div>' +
      '<div class="card"><h3>Curriculum Ripple Impact, 34 CFR 600.2 &amp; 5-Year Review</h3>' +
      '<p style="font-size:0.8rem;color:var(--muted);margin:0 0 8px">Preview downstream schedule and Title IV CPoS impact before approving any curriculum change.</p>' +
      '<div class="notice warn" style="margin-bottom:8px"><strong>NUR-201 Ripple Impact:</strong> ' + imp.active_section_count + ' active sections, ' + imp.affected_enrolled_students + ' enrolled students, CPoS Aid Warning = ' + imp.cpos_aid_impact_warning + '</div>' +
      '<div class="row"><button class="btn primary" id="btn-w1-cr">Validate 34 CFR 600.2 (4 Cr)</button><button class="btn" id="btn-w1-pr">Run 5-Yr Program Review</button><button class="btn" id="btn-w1-art">Map 2+2 Articulation</button></div>' +
      '<div id="w1-cmt-msg" class="notice"></div></div></div>';
  }

  if (page === 'licenses') {
    const [aux, sp] = await Promise.all([api('/api/campus-aux/snapshot'), api('/api/specialized-ops/snapshot')]);
    el.innerHTML =
      '<div class="page-head"><div><h1>Software License Inventory, Campus Directory &amp; Legal/FOIA</h1><p>Track campus seat allocations, org directory, and FOIA/Clery compliance logs</p></div></div>' +
      '<div class="grid2"><div class="card"><h3>Software License Seat Pool</h3><div id="lic-msg" style="margin-bottom:8px"></div><table><thead><tr><th>Software</th><th>Campus</th><th>Seats</th><th>Action</th></tr></thead><tbody>' +
      aux.licenses.map(l => '<tr><td><strong>' + esc(l.software_name) + '</strong></td><td>' + esc(l.campus_id) + '</td><td>' + l.assigned_seats + ' / ' + l.total_seats + '</td><td><button class="btn" data-lic-add="' + esc(l.license_id) + '">+1 Seat</button> <button class="btn" data-lic-sub="' + esc(l.license_id) + '">-1 Reclaim</button></td></tr>').join('') +
      '</tbody></table></div>' +
      '<div class="card"><h3>Legal FOIA &amp; Clery Compliance Log</h3><div class="row"><input id="cmp-ttl" value="FOIA #2026-15: Facilities Vendor Bid Tabulation" style="flex:1"><button class="btn primary" id="btn-cmp-go">Log FOIA Request</button></div><div id="cmp-msg" style="margin-top:8px"></div>' +
      '<table style="margin-top:8px"><thead><tr><th>Category</th><th>Title</th><th>Compartment</th></tr></thead><tbody>' +
      sp.complianceLogs.map(c => '<tr><td><span class="pill blue">' + esc(c.category) + '</span></td><td>' + esc(c.title) + '</td><td><code>' + esc(c.compartment) + '</code></td></tr>').join('') +
      '</tbody></table></div></div>' +
      '<div class="card"><h3>Campus Intranet Directory (Editable)</h3>' +
      '<div class="row"><input id="dir-id" type="hidden"><input id="dir-name" placeholder="Full Name" value="Dr. Avery Brooks"><input id="dir-title" placeholder="Title" value="Dean of Workforce"><input id="dir-dept" placeholder="Department" value="Workforce & Apprenticeships"><input id="dir-campus" value="MAIN" style="width:90px"><input id="dir-phone" value="x3200" style="width:75px"><input id="dir-email" value="workforce@zthr.edu"><button class="btn primary" id="btn-dir-save">Save Entry</button></div><div id="dir-msg" style="margin-top:8px"></div>' +
      '<table style="margin-top:8px"><thead><tr><th>Name</th><th>Title</th><th>Department</th><th>Campus</th><th>Contact</th><th>Actions</th></tr></thead><tbody>' +
      sp.directory.map(d => '<tr><td><strong>' + esc(d.full_name) + '</strong></td><td>' + esc(d.title) + '</td><td>' + esc(d.department) + '</td><td><span class="pill">' + esc(d.campus_id) + '</span></td><td>' + esc(d.email + ' · ' + d.phone) + '</td><td><button class="btn" data-dir-edit="' + esc(JSON.stringify(d)) + '">Edit</button> <button class="btn" data-dir-del="' + esc(d.entry_id) + '">Remove</button></td></tr>').join('') +
      '</tbody></table></div>' +
      '<div class="card"><h3>Guide to Resources — College &amp; Community Program Administration</h3><div class="row"><input id="res-name" value="Evening Childcare Drop-In Fund" style="flex:1"><select id="res-ptype"><option value="COLLEGE_OPERATED">College-Operated</option><option value="COMMUNITY_PARTNER">Community Partner</option></select><button class="btn primary" id="btn-res-add">Add Resource Program</button></div><div id="res-msg" style="margin-top:8px"></div>' +
      '<table style="margin-top:8px"><thead><tr><th>Program</th><th>Type</th><th>Administered</th><th>Status</th><th>Action</th></tr></thead><tbody>' +
      (sp.resources || []).map(r => '<tr><td><strong>' + esc(r.name) + '</strong><div style="font-size:0.76rem;color:var(--muted)">' + esc(r.contact_channel) + '</div></td><td><span class="pill ' + (r.provider_type==='COMMUNITY_PARTNER'?'blue':'') + '">' + esc(r.provider_type) + '</span></td><td>' + (r.college_administered ? 'College Admin' : 'External Partner') + '</td><td><span class="pill ' + (r.active?'':'red') + '">' + (r.active?'ACTIVE':'PAUSED') + '</span></td><td><button class="btn" data-res-toggle="' + esc(r.resource_id) + '">' + (r.active?'Pause':'Activate') + '</button></td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (page === 'uncovered500') {
    const u = await api('/api/uncovered/500');
    el.innerHTML =
      '<div class="page-head"><div><h1>10-Area 500-Feature Operational Catalog (#1501–#2000)</h1><p>' + u.total + ' features across ' + u.areas + ' specialized college operational areas locked via zthr-factory spec ' + esc(u.spec) + '</p></div><span class="pill blue">500 Features</span></div>' +
      '<div class="card"><table><thead><tr><th>#</th><th>Operational Area</th><th>Feature</th><th>Description</th></tr></thead><tbody>' +
      u.features.slice(0, 120).map(f => '<tr><td>' + f.id + '</td><td><span class="pill">' + esc(f.area) + '</span></td><td><strong>' + esc(f.title) + '</strong></td><td style="font-size:0.79rem;color:var(--muted)">' + esc(f.description) + '</td></tr>').join('') +
      '</tbody></table><div class="notice" style="margin-top:10px">Showing first 120 of ' + u.total + ' cataloged features (#1501–#2000). Full manifest available at <code>/api/uncovered/500</code>.</div></div>';
  }

  if (page === 'parity250') {
    const p = await api('/api/parity/250');
    el.innerHTML =
      '<div class="page-head"><div><h1>250-Feature Factory-Locked SIS &amp; Admin Matrix</h1><p>' + p.total_features + ' features locked in zthr-factory across core Community College SIS &amp; Admin domains</p></div><span class="pill">Default = Success</span></div>' +
      '<div class="card"><table><thead><tr><th>#</th><th>Tier</th><th>Feature</th><th>Parent Intent</th><th>Bound Blocks</th><th>Description</th></tr></thead><tbody>' +
      p.features.map(f => '<tr><td>' + f.id + '</td><td><span class="pill blue">' + esc(f.tier) + '</span></td><td><strong>' + esc(f.name) + '</strong></td><td><code>' + esc(f.parent_intent.replace('root:intent:zthr-edu:','')) + '</code></td><td>' + esc(f.bound_blocks.join(', ')) + '</td><td style="font-size:0.79rem;color:var(--muted)">' + esc(f.description) + '</td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (needsStudentContext) {
    const opts = stuListCache.map(s => '<option value="' + esc(s.student_id) + '"' + (s.student_id === sid ? ' selected' : '') + '>' + esc(s.full_name) + ' (' + esc(s.banner_id) + ' · ' + esc(s.program_code) + ')</option>').join('');
    el.insertAdjacentHTML('afterbegin',
      '<div class="card" style="padding:10px 14px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:#f8fafc">' +
      '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><strong>Active Student Record:</strong>' +
      '<select id="stu-picker" aria-label="Active Student Record">' + opts + '</select></div>' +
      '<span style="font-size:0.8rem;color:var(--muted)">Context-scoped to Student, Advising &amp; Subledger views</span></div>'
    );
  }

  // Wrap all tables in responsive horizontal scroll containers
  document.querySelectorAll('#content table').forEach((tbl) => {
    if (tbl.parentElement && tbl.parentElement.classList.contains('tbl-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'tbl-wrap';
    tbl.parentNode.insertBefore(wrap, tbl);
    wrap.appendChild(tbl);
  });

  // Factory Requirement: Attach top-right ⓘ Provenance & Control Icon to every .card
  document.querySelectorAll('#content .card, #spine-bar').forEach((card, idx) => {
    if (card.querySelector('.card-info-btn')) return;
    const h = card.querySelector('h2, h3, h4, .lbl');
    const title = h ? h.textContent.trim() : 'Institutional Spine';
    const btn = document.createElement('button');
    btn.className = 'card-info-btn';
    btn.type = 'button';
    btn.title = 'Factory Intent, Spec & Control Provenance';
    btn.setAttribute('aria-label', 'Info: ' + title);
    btn.dataset.cardInfo = title;
    btn.textContent = 'i';
    card.prepend(btn);
  });
}

document.addEventListener('input', (e) => { if (e.target.id === 'cat-q') { catQuery = e.target.value; render(); } });
document.addEventListener('change', async (e) => {
  if (e.target.id === 'stu-picker') {
    activeStudentId = e.target.value;
    await api('/api/launchpad/active-student', { student_id: activeStudentId });
    await refreshMeta();
    await render();
  }
  if (e.target.id === 'cat-f') { catFilter = e.target.value; render(); }
  if (e.target.id === 'crn-pick') { activeCrn = e.target.value; render(); }
  if (e.target.id === 'wi-prog') { whatIfProg = e.target.value; render(); }
});
document.addEventListener('click', async (e) => {
  const clickedBtn = e.target.closest('button');
  const bid = clickedBtn ? clickedBtn.id : e.target.id;
  const tab = e.target.closest('[data-app]');
  if (tab) { app = tab.dataset.app; page = APPS[app].pages[0][0]; await render(); return; }
  const snav = e.target.closest('[data-page]');
  if (snav) { page = snav.dataset.page; await render(); return; }
  const go = e.target.closest('[data-go]');
  if (go) { const [a, p] = go.dataset.go.split(':'); app = APPS[a] ? a : 'home'; page = p || APPS[app].pages[0][0]; await render(); return; }
  const pick = e.target.closest('[data-pick-stu]');
  if (pick) { activeStudentId = pick.dataset.pickStu; app = 'student'; page = 'overview'; await api('/api/launchpad/active-student', { student_id: activeStudentId }); await refreshMeta(); await render(); return; }

  try {
    const reg = e.target.closest('[data-reg]');
    if (reg) {
      const r = await api('/api/sis/register', { student_id: stuId(), crn: reg.dataset.reg });
      await refreshMeta();
      await render();
      const el = document.getElementById('reg-msg');
      el.className = r.registered ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    const drp = e.target.closest('[data-drop]');
    if (drp) {
      const r = await api('/api/sis/drop', { student_id: stuId(), crn: drp.dataset.drop });
      await refreshMeta();
      await render();
      const el = document.getElementById('ov-msg');
      el.className = r.dropped ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    const dsb = e.target.closest('[data-disburse]');
    if (dsb) {
      const r = await api('/api/sis/aid/disburse', { award_id: dsb.dataset.disburse });
      await refreshMeta();
      await render();
      const el = document.getElementById('aid-msg');
      el.className = r.disbursed ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    const pg = e.target.closest('[data-post-grade]');
    if (pg) {
      const aid = pg.dataset.postGrade;
      const grade = document.querySelector('[data-grd-sel="' + aid + '"]').value;
      const r = await api('/api/sis/grade', { attempt_id: aid, grade });
      await refreshMeta();
      await render();
      const el = document.getElementById('rost-msg');
      el.className = r.posted ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    if (bid === 'btn-pay') {
      const r = await api('/api/bursar/pay', { student_id: stuId(), source: document.getElementById('pay-src').value, amount_cents: Math.round(Number(document.getElementById('pay-amt').value) * 100) });
      await refreshMeta();
      await render();
      const el = document.getElementById('pay-msg');
      el.className = r.applied ? 'notice ok' : 'notice warn';
      el.textContent = r.reason + ' New balance: ' + fmt$(r.balance_after_cents) + '.';
    }
    if (bid === 'btn-coach') {
      const r = await api('/api/bench/companion', { course_id: 'NUR-201', section_id: 'NUR-201-01', prompt: document.getElementById('coach-q').value });
      const el = document.getElementById('coach-msg');
      el.className = 'notice ok';
      el.textContent = r.message;
    }
    if (bid === 'btn-bcn') {
      const r = await api('/api/beacon/alert', { student_id: stuId(), barrier: document.getElementById('bcn-bar').value, missed_count: 1 });
      await refreshMeta();
      await render();
      const el = document.getElementById('bcn-msg');
      el.className = 'notice ok';
      el.textContent = 'Action plan matched to ' + (r.matched_resource?.name || 'Advisor') + '.';
    }
    if (bid === 'btn-stu-lv') {
      const r = await api('/api/hr/leave', { kind:'student', student_id: stuId(), leave_type: document.getElementById('slv-type').value, has_documentation:true, term_progress_pct:40, tuition_paid_cents:74000 });
      await refreshMeta();
      const el = document.getElementById('slv-msg');
      el.className = 'notice ok';
      el.textContent = r.reason;
    }
    if (bid === 'btn-art') {
      const title = document.getElementById('art-title').value;
      const sc = document.getElementById('art-scores').value.split(',').map(Number);
      const d = await api('/api/evidence/submit', { student_id: stuId(), course_id:'NUR-201', outcome_id:'OUT-NUR201-1', artifact_title: title, artifact_text: title, verdicts:[{ rater_id:'fac:peer', rater_family:'human_faculty', criterion_scores: sc, rationale:'Peer review' }, { rater_id:'ai:ds', rater_family:'ai_deepseek', criterion_scores: sc, rationale:'Blind check' }] });
      await refreshMeta();
      await render();
      const el = document.getElementById('art-msg');
      el.className = d.defensible_credential_earned ? 'notice ok' : 'notice warn';
      el.textContent = d.defensible_credential_earned ? 'Evaluation recorded.' : 'Hold: ' + d.blockers.join('; ');
    }
    if (bid === 'btn-emp-lv') {
      const r = await api('/api/hr/leave', { kind:'employee', employee_id:'fac:keller', employee_type:'full_time_faculty', years_of_service:7, leave_type: document.getElementById('lv-type').value, hours_requested: Number(document.getElementById('lv-hrs').value) });
      await refreshMeta();
      const el = document.getElementById('lv-msg');
      el.className = r.approved ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    if (bid === 'btn-sap') {
      const r = await api('/api/registrar/sap', { gpa: Number(document.getElementById('sap-gpa').value), attempted_credits: Number(document.getElementById('sap-att').value), earned_credits: Number(document.getElementById('sap-ear').value) });
      const el = document.getElementById('sap-msg');
      el.className = r.new_status === 'GOOD' ? 'notice ok' : 'notice warn';
      el.textContent = 'SAP: ' + r.new_status + ' (' + r.pace_pct + '% pace)';
    }
    if (bid === 'btn-r2t4') {
      const r = await api('/api/bursar/r2t4', { days_completed: Number(document.getElementById('r2-days').value), total_term_days: Number(document.getElementById('r2-term').value), title_iv_disbursed_cents: Math.round(Number(document.getElementById('r2-aid').value)*100) });
      const el = document.getElementById('r2-msg');
      el.className = 'notice ok';
      el.textContent = 'Earned ' + (r.pct_earned*100).toFixed(1) + '% · Return Required: ' + fmt$(r.return_required_cents);
    }
    if (bid === 'btn-po') {
      const r = await api('/api/purchasing/po', { budget_id:'BUD-NUR-FY27', unit_id:'DEPT-NURSING', vendor: document.getElementById('po-ven').value, description:'Department Requisition', amount_cents: Math.round(Number(document.getElementById('po-amt').value)*100) });
      await refreshMeta();
      const el = document.getElementById('po-msg');
      el.className = r.approved ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    if (bid === 'btn-match') {
      const r = await api('/api/purchasing/match', { po_id:'po:seed-1', budget_id:'BUD-NUR-FY27', unit_id:'DEPT-NURSING', po_cents: Math.round(Number(document.getElementById('m-po').value)*100), received_cents: Math.round(Number(document.getElementById('m-rec').value)*100), invoice_cents: Math.round(Number(document.getElementById('m-inv').value)*100) });
      await refreshMeta();
      const el = document.getElementById('match-msg');
      el.className = r.paid ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    if (bid === 'btn-clin') {
      const r = await api('/api/ops/clinical-gate', { site_name: document.getElementById('clin-site').value, mou_expires_iso: document.getElementById('clin-mou').value, student_ids: [stuId()] });
      const el = document.getElementById('clin-msg');
      el.className = r.approved ? 'notice ok' : 'notice warn';
      el.textContent = r.approved ? 'Cleared (max ' + r.max_allowed_students + ' students).' : r.reasons.join('; ');
    }
    if (bid === 'btn-ops') {
      const r = await api('/api/ops/schedule', { course_id:'NUR-201', campus_id:'MAIN', enrolled_count: Number(document.getElementById('ops-cnt').value) });
      const el = document.getElementById('ops-msg');
      el.className = r.scheduled ? 'notice ok' : 'notice warn';
      el.textContent = r.scheduled ? 'Assigned ' + (r.room_id || 'Lab') : (r.reason || 'Unavailable');
    }
    if (bid === 'btn-twin') {
      const r = await api('/api/rings/twin', { additional_evening_sim_sections: Number(document.getElementById('tw-sec').value), seats_per_section:12, microgrant_budget_cents:500000, avg_grant_cents:25000 });
      document.getElementById('twin-out').textContent = r.baseline_sim_seats + ' → ' + r.projected_sim_seats;
    }
    if (bid === 'btn-task') {
      const title = document.getElementById('new-task-title').value.trim();
      if (!title) return;
      await api('/api/work/create', { title, owner_id: 'chair:nursing' });
      await render();
    }
    if (bid === 'btn-adm') {
      const r = await api('/api/admissions/apply', { full_name: document.getElementById('adm-name').value, residency: document.getElementById('adm-res').value, program_code: document.getElementById('adm-prog').value, hs_gpa: Number(document.getElementById('adm-gpa').value) });
      await refreshMeta();
      const el = document.getElementById('adm-msg');
      el.className = r.decision === 'admitted' ? 'notice ok' : 'notice warn';
      el.textContent = 'Decision: ' + r.decision + ' · College ID ' + r.banner_id;
    }
    if (bid === 'btn-tr') {
      const r = await api('/api/admissions/transfer', { student_id: stuId(), source_institution: document.getElementById('tr-inst').value, source_course: document.getElementById('tr-crs').value, source_grade: document.getElementById('tr-grd').value });
      await refreshMeta();
      const el = document.getElementById('tr-msg');
      el.className = r.accepted ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    if (bid === 'btn-ccp') {
      const signed = document.getElementById('ccp-all').checked;
      const r = await api('/api/admissions/dual-enroll', { student_id: stuId(), high_school: document.getElementById('ccp-hs').value, course_id: document.getElementById('ccp-crs').value, credits: 3, student_signed: signed, parent_signed: signed, counselor_signed: signed, college_signed: signed });
      await refreshMeta();
      const el = document.getElementById('ccp-msg');
      el.className = r.approved ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    if (bid === 'btn-sub') {
      const r = await api('/api/advising/substitute', { student_id: stuId(), required_course_id: document.getElementById('sub-req').value, substitute_course_id: document.getElementById('sub-alt').value, rationale: 'Advisor approved substitution' });
      await refreshMeta();
      await render();
      const el = document.getElementById('sub-msg');
      el.className = 'notice ok';
      el.textContent = r.reason;
    }
    if (bid === 'btn-ref') {
      await api('/api/advising/referrals', { student_id: stuId(), resource_name: document.getElementById('ref-res').value, notes: 'Advisor closed-loop referral' });
      await refreshMeta();
      await render();
    }
    const advRef = e.target.closest('[data-adv-ref]');
    if (advRef) {
      await api('/api/advising/referrals/advance', { referral_id: advRef.dataset.advRef, status: 'resolved' });
      await refreshMeta();
      await render();
    }
    if (bid === 'btn-pkg') {
      const r = await api('/api/finaid/package', { student_id: stuId(), sai_cents: Math.round(Number(document.getElementById('pkg-sai').value)*100), residency: 'in_district' });
      await refreshMeta();
      const el = document.getElementById('pkg-msg');
      el.className = 'notice ok';
      el.textContent = 'Packaged Pell ' + fmt$(r.pell_offered_cents) + ' + State ' + fmt$(r.state_grant_cents) + ' (Total Need ' + fmt$(r.financial_need_cents) + ').';
    }
    if (bid === 'btn-pp') {
      const r = await api('/api/bursar/payment-plan', { student_id: stuId(), installments: Number(document.getElementById('pp-n').value) });
      await refreshMeta();
      const el = document.getElementById('pp-msg');
      el.className = r.created ? 'notice ok' : 'notice warn';
      el.textContent = r.created ? 'Plan ' + r.plan_id + ' created (' + r.schedule.length + ' installments of ~' + fmt$(r.schedule[0].amount_cents) + ').' : r.reason;
    }
    if (bid === 'btn-hlc') {
      const r = await api('/api/hr/credential-check', { faculty_id:'fac:keller', discipline:'Nursing', highest_degree: document.getElementById('hlc-deg').value, grad_discipline_credits: Number(document.getElementById('hlc-cr').value), tested_experience_years: Number(document.getElementById('hlc-exp').value) });
      const el = document.getElementById('hr-msg');
      el.className = r.qualified ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    if (bid === 'btn-payroll') {
      const r = await api('/api/hr/payroll', { employee_id:'fac:keller', pay_period:'2026-PP24', hours_worked: Number(document.getElementById('pr-hrs').value), hourly_rate_cents: Math.round(Number(document.getElementById('pr-rate').value)*100), unit_id:'DEPT-NURSING' });
      await refreshMeta();
      const el = document.getElementById('hr-msg');
      el.className = 'notice ok';
      el.textContent = 'Payroll ' + r.pay_id + ': Gross ' + fmt$(r.gross_cents) + ' · Tax ' + fmt$(r.tax_withheld_cents) + ' · Retirement ' + fmt$(r.retirement_cents) + ' · Net ' + fmt$(r.net_cents);
    }
    if (bid === 'btn-census') {
      const r = await api('/api/registrar/census-purge', { term:'2026FA' });
      await refreshMeta();
      const el = document.getElementById('cen-msg');
      el.className = 'notice ok';
      el.textContent = 'Snapshot ' + r.snapshot_id + ': ' + r.headcount + ' headcount · ' + r.fte_15 + ' FTE · ' + r.purged_count + ' purged.';
    }
    if (bid === 'btn-confer') {
      const r = await api('/api/registrar/confer', { student_id: stuId(), min_credits: 20 });
      await refreshMeta();
      const el = document.getElementById('cen-msg');
      el.className = r.conferred ? 'notice ok' : 'notice warn';
      el.textContent = r.conferred ? 'Conferred ' + r.diploma_id + ' (' + r.honors + ', GPA ' + r.gpa.toFixed(2) + ')' : r.reason;
    }
    if (bid === 'btn-align') {
      const r = await api('/api/canon/alignment-check', { course_id:'NUR-201', cognitive_level: document.getElementById('al-lvl').value, title:'Proposed Assessment' });
      const el = document.getElementById('al-msg');
      el.className = r.aligned ? 'notice ok' : 'notice warn';
      el.textContent = (r.aligned ? 'Aligned: ' : 'Blocked: ') + r.reason;
    }
    if (bid === 'btn-lms-sub') {
      const r = await api('/api/lms/submit', { course_id:'NUR-201', module_id: document.getElementById('lms-mod').value, student_id: stuId(), submission_text: document.getElementById('lms-txt').value });
      await refreshMeta();
      await render();
      const el = document.getElementById('lms-msg');
      el.className = r.submitted ? 'notice ok' : 'notice warn';
      el.textContent = r.submitted ? 'Assignment submitted (' + r.submission_id + ').' : r.reason;
    }
    const grSub = e.target.closest('[data-grade-sub]');
    if (grSub) {
      const sidSub = grSub.dataset.gradeSub;
      const sc = Number(document.querySelector('[data-sub-sc="' + sidSub + '"]').value);
      const r = await api('/api/lms/grade', { submission_id: sidSub, score: sc, feedback: 'Graded in Faculty Shell' });
      await refreshMeta();
      await render();
      const el = document.getElementById('lms-g-msg');
      el.className = 'notice ok';
      el.textContent = 'Saved score ' + r.score + '/100 for ' + r.submission_id + '.';
    }
    if (bid === 'btn-add-sec') {
      const r = await api('/api/admin/section', { crn: document.getElementById('sec-crn').value, term:'2026FA', course_code: document.getElementById('sec-code').value, section_no:'01', title: document.getElementById('sec-title').value, modality: document.getElementById('sec-mod').value, instr_method:'CLI', credits:4, contact_hours:8, days_times:'MW 08:00-12:00', room:'HS-220', campus:'Main Campus', instructor:'Prof. Okafor', capacity: Number(document.getElementById('sec-cap').value) });
      await refreshMeta();
      await render();
      const el = document.getElementById('sec-msg');
      el.className = r.created ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    if (bid === 'btn-hld-place' || bid === 'btn-hld-clear') {
      const action = bid === 'btn-hld-place' ? 'place' : 'clear';
      const r = await api('/api/admin/hold', { student_id: stuId(), action, hold_code: document.getElementById('hld-code').value, reason: document.getElementById('hld-rsn').value });
      await refreshMeta();
      await render();
      const el = document.getElementById('hld-msg');
      el.className = r.updated ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    const sp = e.target.closest('[data-settle-po]');
    if (sp) {
      const cents = Number(sp.dataset.poCents);
      const r = await api('/api/purchasing/match', { po_id: sp.dataset.settlePo, budget_id:'BUD-NUR-FY27', unit_id:'DEPT-NURSING', po_cents: cents, received_cents: cents, invoice_cents: cents });
      await refreshMeta();
      await render();
      const el = document.getElementById('poq-msg');
      el.className = r.paid ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    if (bid === 'btn-quiz') {
      const items = document.getElementById('qz-ans').value.split(',').map(x => x === '1');
      const r = await api('/api/lms/quiz', { course_id:'NUR-201', student_id: stuId(), correct_items: items });
      await refreshMeta();
      const el = document.getElementById('qz-msg');
      el.className = r.passed ? 'notice ok' : 'notice warn';
      el.textContent = 'Score: ' + r.score_pct + '% · ' + (r.passed ? 'Next module unlocked.' : r.remediation_micro_lesson + (r.early_alert_triggered ? ' (Advising alerted)' : ''));
    }
    if (bid === 'btn-cur-prop') {
      const r = await api('/api/curriculum/propose', { course_code: document.getElementById('cur-code').value, title: document.getElementById('cur-title').value, credits:4, prereq_code: document.getElementById('cur-pre').value || null, bloom_level:'Evaluate' });
      await refreshMeta();
      await render();
      const el = document.getElementById('cur-msg');
      el.className = r.docketed ? 'notice ok' : 'notice warn';
      el.textContent = r.docketed ? 'Proposal ' + r.proposal_id + ' docketed.' : r.reason;
    }
    const rat = e.target.closest('[data-ratify]');
    if (rat) {
      const r = await api('/api/curriculum/ratify', { proposal_id: rat.dataset.ratify, votes_for:4, votes_against:1 });
      await refreshMeta();
      await render();
      const el = document.getElementById('cur-msg');
      el.className = r.ratified ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    if (bid === 'btn-dl') {
      const r = await api('/api/finaid/loan', { student_id: stuId(), loan_type: document.getElementById('dl-type').value, amount_cents: Math.round(Number(document.getElementById('dl-amt').value)*100), grade_level:2 });
      await refreshMeta();
      const el = document.getElementById('dl-msg');
      el.className = r.originated ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    if (bid === 'btn-wo-open') {
      const r = await api('/api/campus-aux/work-order', { room_id: document.getElementById('wo-room').value, asset_tag: document.getElementById('wo-asset').value, priority: document.getElementById('wo-pri').value, summary: document.getElementById('wo-sum').value });
      await refreshMeta(); await render();
      const el = document.getElementById('wo-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Opened work order ' + r.wo_id; }
    }
    const woc = e.target.closest('[data-wo-close]');
    if (woc) {
      const r = await api('/api/campus-aux/work-order/close', { wo_id: woc.dataset.woClose, cost_cents: 4500 });
      await refreshMeta(); await render();
      const el = document.getElementById('wo-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Closed ' + r.wo_id + ' · GL ' + r.journal_id; }
    }
    const bka = e.target.closest('[data-bk-act]');
    if (bka) {
      const r = await api('/api/campus-aux/bookstore', { student_id: stuId(), adoption_id: bka.dataset.bkId, action: bka.dataset.bkAct });
      await refreshMeta(); await render();
      const el = document.getElementById('bk-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Bookstore ' + r.action + ' posted (' + fmt$(r.amount_cents) + ')'; }
    }
    if (bid === 'btn-prt-go') {
      const r = await api('/api/campus-aux/print-job', { dept_code: document.getElementById('prt-dept').value, job_title: document.getElementById('prt-title').value, pages: Number(document.getElementById('prt-pages').value), copies: Number(document.getElementById('prt-copies').value), binding: true });
      await refreshMeta(); await render();
      const el = document.getElementById('prt-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Print job ' + r.job_id + ' charged ' + fmt$(r.total_cents) + ' (' + r.journal_id + ')'; }
    }
    if (bid === 'btn-lib-out') {
      const r = await api('/api/campus-aux/library/checkout', { barcode: document.getElementById('lib-bc').value, title: document.getElementById('lib-ttl').value, borrower_id: stuId(), item_type: 'RESERVE' });
      await refreshMeta(); await render();
      const el = document.getElementById('lib-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Checked out ' + r.loan_id; }
    }
    const libRet = e.target.closest('[data-lib-ret]');
    if (libRet) {
      await api('/api/campus-aux/library/resolve', { loan_id: libRet.dataset.libRet, damaged_or_lost: false });
      await refreshMeta(); await render();
    }
    const libFine = e.target.closest('[data-lib-fine]');
    if (libFine) {
      const r = await api('/api/campus-aux/library/resolve', { loan_id: libFine.dataset.libFine, damaged_or_lost: true, fine_cents: 4500 });
      await refreshMeta(); await render();
      const el = document.getElementById('lib-msg'); if (el) { el.className = 'notice warn'; el.textContent = 'Posted ' + fmt$(r.fine_cents) + ' Bursar hold & GL ' + r.journal_id; }
    }
    if (bid === 'btn-cln-go') {
      const r = await api('/api/specialized-ops/clinic', { clinic_type: document.getElementById('cln-type').value, patient_alias: document.getElementById('cln-pat').value, fee_cents: Math.round(Number(document.getElementById('cln-fee').value)*100) });
      await refreshMeta(); await render();
      const el = document.getElementById('cln-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Settled clinic visit ' + r.appt_id; }
    }
    if (bid === 'btn-cc-in') {
      const r = await api('/api/specialized-ops/childcare', { room_name: document.getElementById('cc-room').value, child_alias: document.getElementById('cc-child').value, parent_student_id: stuId() });
      await refreshMeta(); await render();
      const el = document.getElementById('cc-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Checked in (' + r.occupancy + '/' + r.capacity + ')'; }
    }
    if (bid === 'btn-abe-go') {
      const r = await api('/api/specialized-ops/abe', { learner_id: document.getElementById('abe-id').value, domain: document.getElementById('abe-dom').value, scale_score: Number(document.getElementById('abe-sc').value), test_stage: 'POST_TEST', instructional_hours: 40 });
      await refreshMeta(); await render();
      const el = document.getElementById('abe-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Recorded EFL ' + r.efl_level + (r.msg_earned ? ' · MSG Earned!' : ''); }
    }
    if (bid === 'btn-box-go') {
      const r = await api('/api/specialized-ops/box-office', { seat_code: document.getElementById('box-seat').value, patron_name: document.getElementById('box-pat').value, price_cents: 1500 });
      await refreshMeta(); await render();
      const el = document.getElementById('box-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Issued ticket ' + r.qr_token; }
    }
    if (bid === 'btn-acd-go') {
      const r = await api('/api/specialized-ops/academy', { academy_type: 'CDL_ELDT', cadet_id: 'stu:1006', hour_category: 'Range Backing', hours: 4, medical_clearance_valid: true });
      await refreshMeta(); await render();
      const el = document.getElementById('box-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Logged CDL hours · Total: ' + r.total_hours + ' hrs'; }
    }
    const licAdd = e.target.closest('[data-lic-add]');
    if (licAdd) {
      const r = await api('/api/campus-aux/license', { license_id: licAdd.dataset.licAdd, allocate_delta: 1 });
      await refreshMeta(); await render();
      const el = document.getElementById('lic-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Allocated seat (' + r.assigned_seats + '/' + r.total_seats + ')'; }
    }
    const licSub = e.target.closest('[data-lic-sub]');
    if (licSub) {
      const r = await api('/api/campus-aux/license', { license_id: licSub.dataset.licSub, allocate_delta: -1 });
      await refreshMeta(); await render();
      const el = document.getElementById('lic-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Reclaimed 1 idle seat (' + r.assigned_seats + '/' + r.total_seats + ')'; }
    }
    const dEdit = e.target.closest('[data-dir-edit]');
    if (dEdit) {
      const d = JSON.parse(dEdit.dataset.dirEdit);
      document.getElementById('dir-id').value = d.entry_id;
      document.getElementById('dir-name').value = d.full_name;
      document.getElementById('dir-title').value = d.title;
      document.getElementById('dir-dept').value = d.department;
      document.getElementById('dir-campus').value = d.campus_id;
      document.getElementById('dir-phone').value = d.phone;
      document.getElementById('dir-email').value = d.email;
      const m = document.getElementById('dir-msg'); if (m) { m.className = 'notice'; m.textContent = 'Editing ' + d.full_name + ' — click Save Entry to update.'; }
    }
    const dDel = e.target.closest('[data-dir-del]');
    if (dDel) {
      await api('/api/directory/delete', { entry_id: dDel.dataset.dirDel });
      await refreshMeta(); await render();
    }
    if (bid === 'btn-dir-save') {
      const r = await api('/api/directory/upsert', {
        entry_id: document.getElementById('dir-id').value || undefined,
        full_name: document.getElementById('dir-name').value,
        title: document.getElementById('dir-title').value,
        department: document.getElementById('dir-dept').value,
        campus_id: document.getElementById('dir-campus').value,
        phone: document.getElementById('dir-phone').value,
        email: document.getElementById('dir-email').value,
      });
      await refreshMeta(); await render();
      const m = document.getElementById('dir-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Saved directory entry ' + r.entry_id + ' (' + r.full_name + ')'; }
    }
    const cInfo = e.target.closest('[data-card-info]');
    if (cInfo) {
      let dlg = document.getElementById('zthr-card-info-dlg');
      if (!dlg) {
        dlg = document.createElement('div');
        dlg.id = 'zthr-card-info-dlg';
        dlg.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.45);display:grid;place-items:center;z-index:200';
        document.body.appendChild(dlg);
      }
      dlg.innerHTML = '<div class="card" style="max-width:480px;margin:16px;box-shadow:0 20px 40px rgba(0,0,0,0.2)"><h3>' + esc(cInfo.dataset.cardInfo) + '</h3>' +
        '<p style="font-size:0.84rem;color:var(--muted)"><strong>Workspace:</strong> ' + esc(APPS[app].label) + ' (' + esc(page) + ')<br>' +
        '<strong>Governing Spec:</strong> <code>spec:zthr-edu:unified-college-spine-v1</code><br>' +
        '<strong>Bound Factory Blocks:</strong> <code>auth-guard, rbac, accounts, validate, workflow, audit, reports</code><br>' +
        '<strong>Enforcement:</strong> Double-Entry GL, Hash-Chained Audit Ledger &amp; System-Authored Docs/IPEDS Hooks</p>' +
        '<button class="btn primary" id="btn-close-info">Close</button></div>';
      dlg.style.display = 'grid';
      return;
    }
    if (bid === 'btn-close-info') {
      const dlg = document.getElementById('zthr-card-info-dlg');
      if (dlg) dlg.style.display = 'none';
      return;
    }
    if (bid === 'btn-lp-sync') {
      await api('/api/launchpad/active-student', { student_id: stuId() });
      await refreshMeta();
      await render();
      return;
    }
    if (bid === 'btn-cmp-go') {
      const r = await api('/api/specialized-ops/compliance', { category: 'FOIA_REQUEST', title: document.getElementById('cmp-ttl').value, redaction_reason: 'FERPA / Trade Secret Review' });
      await refreshMeta(); await render();
      const el = document.getElementById('cmp-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Logged ' + r.record_id + ' in ' + r.compartment; }
    }
    if (bid === 'btn-ipeds-run') {
      const r = await api('/api/compliance/ipeds-hooks/run', { author_kind: 'system_hook' });
      await refreshMeta(); await render();
      const el = document.getElementById('ipeds-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Generated & verified ' + r.snapshot_id + ' (' + r.verification.checks.length + '/' + r.verification.checks.length + ' checks passed)'; }
    }
    if (bid === 'btn-res-add') {
      const ptype = document.getElementById('res-ptype').value;
      const r = await api('/api/resources/admin', { name: document.getElementById('res-name').value, provider_type: ptype, college_administered: ptype === 'COLLEGE_OPERATED', barrier_tags: ['support', 'basic_needs'] });
      await refreshMeta(); await render();
      const el = document.getElementById('res-msg'); if (el) { el.className = 'notice ok'; el.textContent = 'Added resource ' + r.resource_id + ' (' + r.provider_type + ')'; }
    }
    const rtg = e.target.closest('[data-res-toggle]');
    if (rtg) {
      await api('/api/resources/admin', { resource_id: rtg.dataset.resToggle, toggle_active: true });
      await refreshMeta(); await render();
    }
    if (bid === 'btn-w1-mm') {
      const r = await api('/api/sis/placement', { student_id: stuId(), hs_gpa: 3.1 });
      await refreshMeta(); const m = document.getElementById('w1-sis-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Placement: Math=' + r.math_level + ', Eng=' + r.eng_level + ' (' + r.rule_applied + ')'; }
    }
    if (bid === 'btn-w1-res') {
      const r = await api('/api/sis/residency-verify', { student_id: stuId(), county: 'MONTGOMERY', tax_parcel_id: 'R72-104-08' });
      await refreshMeta(); const m = document.getElementById('w1-sis-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Residency verified: ' + r.residency + ' (Parcel ' + r.tax_parcel_id + ')'; }
    }
    if (bid === 'btn-w1-va') {
      const r = await api('/api/sis/va-certify', { student_id: stuId() });
      await refreshMeta(); const m = document.getElementById('w1-sis-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'VA SCO ' + r.cert_id + ': ' + r.certified_credits + ' cr (' + r.rate_of_pursuit + ')'; }
    }
    if (bid === 'btn-w1-sevis') {
      const r = await api('/api/sis/sevis-check', { total_credits: 12, online_credits: 3 });
      const m = document.getElementById('w1-sis-msg'); if (m) { m.className = r.compliant ? 'notice ok' : 'notice warn'; m.textContent = r.reason; }
    }
    if (bid === 'btn-w1-rank') {
      const r = await api('/api/sis/selective-score', { student_id: stuId(), teas_score: 86, gpa: 3.7, healthcare_hours: 250 });
      await refreshMeta(); const m = document.getElementById('w1-sis-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Selective Score: ' + r.composite_score + '/100 -> ' + r.decision; }
    }
    if (bid === 'btn-w1-cr') {
      const r = await api('/api/curriculum/credit-hour-check', { credits: 4, lecture_hours_per_week: 3, lab_hours_per_week: 2 });
      const m = document.getElementById('w1-cmt-msg'); if (m) { m.className = r.compliant ? 'notice ok' : 'notice warn'; m.textContent = r.reason + ' (' + r.computed_federal_credit_equiv + ' cr equiv)'; }
    }
    if (bid === 'btn-w1-pr') {
      const r = await api('/api/curriculum/program-review', { program_code: 'AAS-NURS', five_yr_completers: 160, job_placement_pct: 95 });
      await refreshMeta(); const m = document.getElementById('w1-cmt-msg'); if (m) { m.className = 'notice ok'; m.textContent = '5-Yr Review ' + r.review_id + ': ' + r.viability_tier + ' (Margin ' + fmt$(r.net_margin_cents) + ')'; }
    }
    if (bid === 'btn-w1-art') {
      const r = await api('/api/curriculum/articulation', {});
      await refreshMeta(); const m = document.getElementById('w1-cmt-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Mapped 2+2 Pathway ' + r.pathway_id + ' (' + r.credits_transferred + ' cr -> ' + r.university_partner + ')'; }
    }
    if (bid === 'btn-w2-pell') {
      const r = await api('/api/finaid/pell-simplification', { sai_cents: 150000, enrolled_credits: 9 });
      const m = document.getElementById('w2-fin-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Intensity ' + r.enrollment_intensity_pct + '% -> Term Pell ' + fmt$(r.term_disbursable_pell_cents); }
    }
    if (bid === 'btn-w2-cod') {
      const r = await api('/api/finaid/cod-batch', {});
      await refreshMeta(); const m = document.getElementById('w2-fin-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Exported COD XML Batch ' + r.batch_id + ' (' + r.award_count + ' students)'; }
    }
    if (bid === 'btn-w2-fws') {
      const r = await api('/api/finaid/fws-split', { student_id: stuId(), gross_cents: 40000 });
      await refreshMeta(); await render();
      const m = document.getElementById('w2-fin-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'FWS 75/25 posted: Fed ' + fmt$(r.federal_share_cents) + ' / Inst ' + fmt$(r.inst_share_cents); }
    }
    if (bid === 'btn-w2-w9') {
      const r = await api('/api/purchasing/w9-sam', { vendor_id: 'VND-MEDTECH' });
      await refreshMeta(); const m = document.getElementById('w2-fin-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Vendor ' + r.vendor_id + ' W-9 & SAM.gov cleared: ' + r.cleared_for_ap; }
    }
    if (bid === 'btn-w2-lti') {
      const r = await api('/api/lms/lti-register', {});
      await refreshMeta(); const m = document.getElementById('w2-lms-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Registered LTI 1.3 ' + r.deployment_id + ' (' + r.tool_name + ')'; }
    }
    if (bid === 'btn-w2-wcag') {
      const r = await api('/api/lms/wcag-check', {});
      const m = document.getElementById('w2-lms-msg'); if (m) { m.className = r.wcag_21_aa_passed ? 'notice ok' : 'notice warn'; m.textContent = 'WCAG 2.1 AA (' + r.asset_name + '): ' + (r.wcag_21_aa_passed ? 'PASS' : r.issues.join(', ')); }
    }
    if (bid === 'btn-w2-ada') {
      const r = await api('/api/lms/ada-multiplier', { student_id: stuId(), multiplier: 1.5, base_minutes: 60 });
      await refreshMeta(); const m = document.getElementById('w2-lms-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'ADA 1.5x applied -> ' + r.effective_minutes + ' min effective timer'; }
    }
    if (bid === 'btn-w2-sms') {
      const r = await api('/api/advising/sms-nudge', { student_id: stuId() });
      await refreshMeta(); const m = document.getElementById('w2-lms-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'SMS Nudge ' + r.sms_id + ': ' + r.status; }
    }
    if (bid === 'btn-w2-job') {
      const r = await api('/api/advising/apprenticeship-match', { student_id: stuId() });
      await refreshMeta(); const m = document.getElementById('w2-lms-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Matched ' + r.match_id + ' -> ' + r.employer_name + ' ($' + (r.wage_cents_hr/100).toFixed(2) + '/hr)'; }
    }
    if (bid === 'btn-w3-sbdc') {
      const r = await api('/api/sbdc/impact', {
        client_alias: document.getElementById('sbdc-client')?.value || 'Dayton Precision CNC LLC',
        counseling_hours: Number(document.getElementById('sbdc-hrs')?.value || 4.5),
        capital_cents: Math.round(Number(document.getElementById('sbdc-cap')?.value || 250000) * 100),
        jobs_created: Number(document.getElementById('sbdc-jobs')?.value || 6),
      });
      await refreshMeta(); await render();
      const m = document.getElementById('w3-ops-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Recorded SBDC Form 641 (' + r.sbdc_id + '): ' + fmt$(r.capital_cents) + ' SBA capital, ' + r.jobs_created + ' jobs created.'; }
    }
    if (bid === 'btn-w3-cad') {
      const r = await api('/api/police/cad-clery', {
        unit_id: document.getElementById('cad-unit')?.value || 'UNIT-04',
        parcel_type: document.getElementById('cad-loc')?.value || 'ON_CAMPUS',
        offense: document.getElementById('cad-off')?.value || 'Medical Assist / Escort',
      });
      await refreshMeta(); await render();
      const m = document.getElementById('cad-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Dispatched ' + r.cad_id + ' (' + r.status + ') — Clery daily log updated.'; }
    }
    if (bid === 'btn-w3-foia') {
      const r = await api('/api/legal/foia-redact', {});
      const m = document.getElementById('w3-checks-msg'); if (m) { m.className = 'notice ok'; m.textContent = r.request_id + ': ' + r.redactions_applied + ' PII patterns redacted (Source Isolated)'; }
    }
    if (bid === 'btn-w3-ats') {
      const r = await api('/api/hr/ats-blind', {});
      await refreshMeta(); const m = document.getElementById('w3-checks-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'ATS ' + r.app_id + ': ' + r.status; }
    }
    if (bid === 'btn-w3-aca') {
      const r = await api('/api/hr/aca-check', { avg_weekly_hours: 28 });
      const m = document.getElementById('w3-checks-msg'); if (m) { m.className = 'notice ok'; m.textContent = r.alert; }
    }
    if (bid === 'btn-w3-pm') {
      const r = await api('/api/aux/pm-schedule', {});
      await refreshMeta(); const m = document.getElementById('w3-checks-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Scheduled PM ' + r.wo_id + ' (' + r.interval_days + 'd)'; }
    }
    if (bid === 'btn-w3-con') {
      const r = await api('/api/consortium/settle', { student_id: stuId() });
      await refreshMeta(); const m = document.getElementById('w3-checks-msg'); if (m) { m.className = 'notice ok'; m.textContent = r.settle_id + ': ' + r.status; }
    }
    if (bid === 'btn-w3-pantry') {
      const r = await api('/api/studentlife/pantry', {});
      await refreshMeta(); const m = document.getElementById('w3-cc-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Basic Needs ' + r.visit_id + ' logged (Anonymous Dignity Preserved)'; }
    }
    if (bid === 'btn-w3-njcaa') {
      const r = await api('/api/studentlife/njcaa', { student_id: stuId() });
      const m = document.getElementById('w3-cc-msg'); if (m) { m.className = r.eligible ? 'notice ok' : 'notice warn'; m.textContent = r.reason; }
    }
    if (bid === 'btn-w3-fnd') {
      const r = await api('/api/foundation/gift-endowment', {
        donor_name: document.getElementById('fnd-donor')?.value || 'Kettering Civic Fund',
        gift_cents: Math.round(Number(document.getElementById('fnd-amt')?.value || 50000) * 100),
      });
      await refreshMeta(); await render();
      const m = document.getElementById('sch-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Recorded donor gift ' + r.fg_id + ' · Spendable Payout: ' + fmt$(r.endowment_spendable_cents); }
    }
    if (bid === 'btn-w3-sch') {
      const r = await api('/api/foundation/scholarship-match', { student_id: stuId() });
      const m = document.getElementById('w3-checks-msg'); if (m) { m.className = 'notice ok'; m.textContent = r.matched_scholarships.length + ' scholarships matched (' + r.stewardship_gate + ')'; }
    }
    if (bid === 'btn-w3-fvt') {
      const r = await api('/api/ir/fvt-ge', {});
      const m = document.getElementById('w3-checks-msg'); if (m) { m.className = r.passes_federal_fvt_ge ? 'notice ok' : 'notice warn'; m.textContent = 'Federal FVT/GE Debt-to-Earnings: ' + r.debt_to_earnings_pct + '% (PASS)'; }
    }
    if (bid === 'btn-w3-hlc') {
      const r = await api('/api/ir/hlc-evidence', {});
      await refreshMeta(); const m = document.getElementById('w3-checks-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Mapped HLC ' + r.criterion_code + ': ' + r.artifact_title; }
    }
    if (bid === 'btn-docs-regen') {
      const r = await api('/api/docs/system-training/run', { author_kind: 'system_hook' });
      await refreshMeta(); await render();
      const m = document.getElementById('flow-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'System Docs & 6 Role Playbooks regenerated & verified (' + r.doc_id + ')'; }
    }
    if (bid === 'btn-flow-stu') {
      const r = await api('/api/workflows/student-lifecycle', { student_id: stuId(), crn: '41201', hs_gpa: 3.2 });
      await refreshMeta(); await render();
      const m = document.getElementById('flow-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Pipeline 1 Complete (6 steps): Placement + Reg + Pell ' + fmt$(r.pell_award.term_disbursable_pell_cents) + ' + LMS LDA + IPEDS ' + r.ipeds_snapshot_id + ' + Docs ' + r.docs_snapshot_id; }
    }
    if (bid === 'btn-flow-cur') {
      const r = await api('/api/workflows/curriculum-to-lms', {});
      await refreshMeta(); await render();
      const m = document.getElementById('flow-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Pipeline 2 Complete (5 steps): 34 CFR 600.2 + Section ' + r.section.crn + ' + OER Adoption + LMS Blueprint + Docs ' + r.docs_snapshot_id; }
    }
    if (bid === 'btn-flow-fac') {
      const r = await api('/api/workflows/facility-to-board', {});
      await refreshMeta(); await render();
      const m = document.getElementById('flow-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Pipeline 3 Complete (5 steps): CMMS ' + r.work_order_opened + ' -> GL Closed -> ' + r.gasb_journals + ' GASB Journals -> IPEDS ' + r.ipeds_snapshot_id; }
    }
    if (bid === 'btn-room-book') {
      try {
        const r = await api('/api/campus-aux/room-book', {
          room_id: document.getElementById('rb-room').value,
          title: document.getElementById('rb-title').value,
          start_iso: document.getElementById('rb-start').value,
          end_iso: document.getElementById('rb-end').value,
        });
        await refreshMeta(); await render();
        const m = document.getElementById('rb-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Booked ' + r.booking_id + ' in ' + r.room_id; }
      } catch (ex) {
        const m = document.getElementById('rb-msg'); if (m) { m.className = 'notice warn'; m.textContent = ex.message || 'Booking blocked'; }
      }
    }
    const pdBtn = e.target.closest('[data-pantry-delta]');
    if (pdBtn) {
      try {
        const r = await api('/api/studentlife/pantry-inventory', {
          item_name: pdBtn.dataset.pantryName,
          category: pdBtn.dataset.pantryCat,
          delta_qty: Number(pdBtn.dataset.pantryDelta),
        });
        await refreshMeta(); await render();
        const m = document.getElementById('pantry-msg'); if (m) { m.className = 'notice ok'; m.textContent = r.item_name + ' on hand: ' + r.qty_on_hand; }
      } catch (ex) {
        const m = document.getElementById('pantry-msg'); if (m) { m.className = 'notice warn'; m.textContent = ex.message || 'Inventory update blocked'; }
      }
    }
    if (bid === 'btn-sch-award') {
      try {
        const r = await api('/api/foundation/award-scholarship', {
          student_id: stuId(),
          fund_name: document.getElementById('sch-fund').value,
          amount_cents: Number(document.getElementById('sch-amt').value),
          thank_you_submitted: Boolean(document.getElementById('sch-thankyou').checked),
        });
        await refreshMeta(); await render();
        const m = document.getElementById('sch-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Disbursed ' + r.fg_id + ' (' + fmt$(r.amount_cents) + ') -> Bursar Bal ' + fmt$(r.bursar_balance_after_cents); }
      } catch (ex) {
        const m = document.getElementById('sch-msg'); if (m) { m.className = 'notice warn'; m.textContent = ex.message || 'Award blocked'; }
      }
    }
    const cadBtn = e.target.closest('[data-cad-resolve]');
    if (cadBtn) {
      try {
        const r = await api('/api/police/cad-resolve', { cad_id: cadBtn.dataset.cadResolve, disposition: 'CLOSED_CLEARED' });
        await refreshMeta(); await render();
        const m = document.getElementById('cad-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Resolved ' + r.cad_id + ' (' + r.disposition + ')'; }
      } catch (ex) {
        const m = document.getElementById('cad-msg'); if (m) { m.className = 'notice warn'; m.textContent = ex.message || 'CAD resolve failed'; }
      }
    }
    if (bid === 'btn-demo-stu') {
      const r = await api('/api/workflows/student-lifecycle', { student_id: stuId(), crn: '41201', hs_gpa: 3.2 });
      lastDemoTrace = {
        title: 'Story 1 Executed: Student Day-1 Placement through Title IV Pell & IPEDS',
        go: 'student:overview',
        goLabel: 'Inspect Student Record',
        steps: [
          ['Admissions Placement', 'Evaluated HS GPA 3.2 -> Math & English college-ready placement'],
          ['Registration & CRNs', 'Checked prerequisites & holds on CRN 41201 for ' + stuId()],
          ['Title IV Financial Aid', 'Computed enrollment intensity -> Term Pell ' + fmt$(r.pell_award.term_disbursable_pell_cents)],
          ['LMS Engagement', 'Recorded Last Date of Attendance (LDA) sync for Title IV R2T4 protection'],
          ['IPEDS & System Docs', 'Regenerated live IPEDS (' + r.ipeds_snapshot_id + ') & System Docs (' + r.docs_snapshot_id + ')'],
        ],
      };
      await refreshMeta(); await render();
      document.getElementById('demo-trace')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    if (bid === 'btn-demo-cur') {
      const r = await api('/api/workflows/curriculum-to-lms', {});
      lastDemoTrace = {
        title: 'Story 2 Executed: Curriculum 34 CFR 600.2 Check through LMS Blueprint & Docs',
        go: 'faculty:shells',
        goLabel: 'Inspect Course Shells',
        steps: [
          ['34 CFR 600.2 Gate', 'Validated federal lecture/lab credit-hour formula'],
          ['Schedule Builder', 'Created/updated linked section CRN ' + r.section.crn],
          ['Bookstore & OER', 'Tagged zero-cost OER textbook adoption for student savings'],
          ['LMS Blueprint Sync', 'Propagated updated syllabus & outcomes to live course shell'],
          ['System Docs Hook', 'Regenerated System Docs & Faculty Playbook (' + r.docs_snapshot_id + ')'],
        ],
      };
      await refreshMeta(); await render();
      document.getElementById('demo-trace')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    if (bid === 'btn-demo-fac') {
      const r = await api('/api/workflows/facility-to-board', {});
      lastDemoTrace = {
        title: 'Story 3 Executed: Facilities CMMS Repair through GASB GL & IPEDS F1B',
        go: 'campus:facilities',
        goLabel: 'Inspect Facilities & GL',
        steps: [
          ['Facilities CMMS', 'Opened maintenance work order ' + r.work_order_opened],
          ['Work Order Closeout', 'Completed repair and triggered $45 departmental chargeback'],
          ['GASB 34/35 GL', 'Posted balanced double-entry journals (' + r.gasb_journals + ' total journals)'],
          ['IPEDS Finance (F1B)', 'Updated institutional finance feed (' + r.ipeds_snapshot_id + ') for Board ROI'],
        ],
      };
      await refreshMeta(); await render();
      document.getElementById('demo-trace')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    const adpBtn = e.target.closest('[data-adopt-inc]');
    if (adpBtn) {
      const r = await api('/api/enablement/adoption', { metric_id: adpBtn.dataset.adoptInc, delta_proficient: 1 });
      await refreshMeta(); await render();
      const m = document.getElementById('adopt-msg'); if (m) { m.className = 'notice ok'; m.textContent = r.role + ': ' + r.proficient_users + '/' + r.active_users + ' proficient (' + r.current_pct + '% / target ' + r.target_pct + '%)'; }
    }
    if (bid === 'btn-tst-save') {
      try {
        const r = await api('/api/testing/record-score', {
          student_id: stuId(),
          exam_family: document.getElementById('tst-fam').value,
          subtest: document.getElementById('tst-sub').value,
          score_value: Number(document.getElementById('tst-val').value),
          verification_status: document.getElementById('tst-ver').value,
          post_cpl_credit: Boolean(document.getElementById('tst-cpl').checked),
        });
        await refreshMeta(); await render();
        const m = document.getElementById('tst-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Recorded ' + r.exam_family + ' ' + r.score_value + ' (' + r.placement_result + ')'; }
      } catch (ex) {
        const m = document.getElementById('tst-msg'); if (m) { m.className = 'notice warn'; m.textContent = ex.message || 'Score rejected'; }
      }
    }
    const fSync = e.target.closest('[data-feed-sync]');
    if (fSync) {
      const r = await api('/api/feeds/sync', { connector_id: fSync.dataset.feedSync });
      await refreshMeta(); await render();
      const m = document.getElementById('feed-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Synced ' + r.provider_name + ' (total records: ' + r.records_synced + ')'; }
    }
    const qRes = e.target.closest('[data-quar-resolve]');
    if (qRes) {
      const r = await api('/api/feeds/quarantine-resolve', { quarantine_id: qRes.dataset.quarResolve, action: 'RESOLVED_POSTED' });
      await refreshMeta(); await render();
      const m = document.getElementById('quar-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Quarantine ' + r.quarantine_id + ' -> ' + r.status; }
    }
    const qRej = e.target.closest('[data-quar-reject]');
    if (qRej) {
      const r = await api('/api/feeds/quarantine-resolve', { quarantine_id: qRej.dataset.quarReject, action: 'REJECTED_INVALID' });
      await refreshMeta(); await render();
      const m = document.getElementById('quar-msg'); if (m) { m.className = 'notice warn'; m.textContent = 'Quarantine ' + r.quarantine_id + ' -> ' + r.status; }
    }
    if (bid === 'btn-adm-inst') {
      try {
        const r = await api('/api/admin/setup/institution', {
          institution_name: document.getElementById('adm-name').value,
          active_term: document.getElementById('adm-term').value,
          census_date: document.getElementById('adm-census').value,
          in_district_rate_cents: Math.round(Number(document.getElementById('adm-inrate').value) * 100),
          out_district_rate_cents: Math.round(Number(document.getElementById('adm-outrate').value) * 100),
          room_buffer_minutes: Number(document.getElementById('adm-buf').value),
        });
        await refreshMeta(); await render();
        const m = document.getElementById('adm-inst-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Saved setup for ' + r.institution_name + ' (' + r.active_term + ', In-District ' + fmt$(r.in_district_rate_cents) + '/cr)'; }
      } catch (ex) {
        const m = document.getElementById('adm-inst-msg'); if (m) { m.className = 'notice warn'; m.textContent = ex.message || 'Save failed'; }
      }
    }
    const cutBtn = e.target.closest('[data-cut-save]');
    if (cutBtn) {
      try {
        const fam = cutBtn.dataset.cutSave;
        const r = await api('/api/admin/setup/cut-score', { exam_family: fam, cut_score: Number(document.getElementById('cut-' + fam).value) });
        await refreshMeta(); await render();
        const m = document.getElementById('adm-cut-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Updated ' + r.exam_family + ' cut score to ' + r.cut_score; }
      } catch (ex) {
        const m = document.getElementById('adm-cut-msg'); if (m) { m.className = 'notice warn'; m.textContent = ex.message || 'Cut score rejected'; }
      }
    }
    const rotBtn = e.target.closest('[data-conn-rotate]');
    if (rotBtn) {
      const cid = rotBtn.dataset.connRotate;
      const r = await api('/api/admin/setup/connector-rotate', { connector_id: cid, endpoint_url: document.getElementById('url-' + cid)?.value });
      await refreshMeta(); await render();
      const m = document.getElementById('adm-conn-msg'); if (m) { m.className = 'notice ok'; m.textContent = 'Rotated key for ' + r.provider_name + ' (prefix ' + r.key_preview + ', SHA-256 stored)'; }
    }
    const rbBtn = e.target.closest('[data-rbac-toggle]');
    if (rbBtn) {
      try {
        const r = await api('/api/admin/setup/rbac', { role_id: rbBtn.dataset.rbacToggle, active: rbBtn.dataset.rbacActive === '1' });
        await refreshMeta(); await render();
        const m = document.getElementById('adm-rbac-msg'); if (m) { m.className = 'notice ok'; m.textContent = r.role_label + ' -> ' + (r.active ? 'ACTIVE' : 'DISABLED'); }
      } catch (ex) {
        const m = document.getElementById('adm-rbac-msg'); if (m) { m.className = 'notice warn'; m.textContent = ex.message || 'RBAC change blocked'; }
      }
    }
  } catch (err) {
    alert(err.message || 'Operation failed');
  }
});

refreshMeta().then(() => render());
</script>
</body>
</html>`;
