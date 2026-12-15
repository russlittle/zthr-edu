export const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sinclair-Model Community College OS · ZTHR EDU</title>
<style>
  :root {
    --bg:#f5f7f9; --surface:#ffffff; --nav:#111827; --nav-muted:#9ca3af;
    --ink:#111827; --muted:#4b5563; --border:#e5e7eb; --soft:#f9fafb;
    --primary:#0f5132; --primary-soft:#e8f3ed; --blue:#1d4ed8; --blue-soft:#eff6ff;
    --amber:#b45309; --amber-soft:#fef3c7; --red:#b91c1c; --red-soft:#fee2e2;
  }
  * { box-sizing:border-box; }
  body { margin:0; font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:var(--bg); color:var(--ink); line-height:1.5; -webkit-font-smoothing:antialiased; }
  .app-bar { background:var(--nav); color:#fff; padding:0 20px; height:54px; display:flex; align-items:center; justify-content:space-between; gap:16px; position:sticky; top:0; z-index:40; border-bottom:1px solid #1f2937; }
  .brand { font-weight:700; font-size:0.98rem; letter-spacing:-0.01em; display:flex; align-items:center; gap:10px; white-space:nowrap; }
  .brand-mark { width:26px; height:26px; border-radius:7px; background:linear-gradient(135deg,#10b981,#0f5132); display:grid; place-items:center; font-size:0.78rem; font-weight:800; color:#fff; }
  .app-tabs { display:flex; gap:4px; overflow-x:auto; }
  .app-tab { background:transparent; color:#d1d5db; border:0; padding:7px 12px; border-radius:6px; font:inherit; font-size:0.84rem; font-weight:500; cursor:pointer; white-space:nowrap; }
  .app-tab:hover { background:#1f2937; color:#fff; }
  .app-tab[aria-selected="true"] { background:#0f5132; color:#fff; font-weight:600; }
  .app-right { display:flex; align-items:center; gap:10px; font-size:0.8rem; }
  .shell { display:grid; grid-template-columns:232px 1fr; min-height:calc(100vh - 54px); }
  @media (max-width:880px) { .shell { grid-template-columns:1fr; } .side { position:static !important; min-height:auto !important; border-right:0 !important; border-bottom:1px solid var(--border); } }
  .side { background:var(--surface); border-right:1px solid var(--border); padding:16px 12px; display:flex; flex-direction:column; gap:4px; position:sticky; top:54px; align-self:start; min-height:calc(100vh - 54px); }
  .side-title { font-size:0.7rem; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:var(--muted); padding:6px 10px 4px; }
  .snav { text-align:left; background:transparent; color:var(--muted); border:0; padding:9px 11px; border-radius:7px; font:inherit; font-size:0.86rem; font-weight:500; cursor:pointer; }
  .snav:hover { background:var(--soft); color:var(--ink); }
  .snav[aria-current="page"] { background:var(--primary-soft); color:var(--primary); font-weight:600; }
  .main { padding:22px 26px 48px; min-width:0; max-width:1280px; }
  .page-head { display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:12px; margin-bottom:18px; }
  .page-head h1 { margin:0; font-size:1.35rem; font-weight:700; letter-spacing:-0.015em; }
  .page-head p { margin:3px 0 0; font-size:0.86rem; color:var(--muted); }
  .grid4 { display:grid; grid-template-columns:repeat(auto-fit, minmax(195px, 1fr)); gap:12px; margin-bottom:16px; }
  .grid3 { display:grid; grid-template-columns:repeat(auto-fit, minmax(250px, 1fr)); gap:12px; margin-bottom:16px; }
  .grid2 { display:grid; grid-template-columns:repeat(auto-fit, minmax(340px, 1fr)); gap:14px; margin-bottom:16px; }
  .card { background:var(--surface); border:1px solid var(--border); border-radius:10px; padding:16px; margin-bottom:14px; box-shadow:0 1px 2px rgba(0,0,0,0.03); }
  .card h2 { margin:0 0 12px; font-size:1rem; font-weight:650; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; }
  .stat .lbl { font-size:0.75rem; font-weight:600; color:var(--muted); text-transform:uppercase; letter-spacing:0.04em; }
  .stat .val { font-size:1.35rem; font-weight:700; margin-top:4px; }
  .stat .sub { font-size:0.78rem; color:var(--muted); margin-top:2px; }
  .pill { display:inline-flex; align-items:center; font-size:0.72rem; font-weight:600; padding:2px 8px; border-radius:999px; background:var(--primary-soft); color:var(--primary); }
  .pill.blue { background:var(--blue-soft); color:var(--blue); }
  .pill.amber { background:var(--amber-soft); color:var(--amber); }
  .pill.red { background:var(--red-soft); color:var(--red); }
  .pill.gray { background:#f3f4f6; color:#374151; }
  .btn { font:inherit; font-size:0.84rem; font-weight:600; padding:8px 14px; border-radius:7px; border:1px solid var(--primary); background:var(--primary); color:#fff; cursor:pointer; }
  .btn:hover { filter:brightness(1.07); }
  .btn.sec { background:#fff; color:var(--ink); border-color:var(--border); }
  .btn.sec:hover { background:var(--soft); }
  .btn.sm { padding:5px 10px; font-size:0.78rem; }
  select, input, textarea { font:inherit; font-size:0.85rem; padding:7px 10px; border:1px solid var(--border); border-radius:7px; background:#fff; color:var(--ink); }
  .row { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
  table { width:100%; border-collapse:collapse; font-size:0.86rem; }
  th, td { text-align:left; padding:10px 8px; border-bottom:1px solid var(--border); vertical-align:middle; }
  th { font-size:0.73rem; text-transform:uppercase; color:var(--muted); letter-spacing:0.04em; font-weight:600; }
  .progress { height:8px; background:#e5e7eb; border-radius:999px; overflow:hidden; margin:8px 0; }
  .progress > div { height:100%; background:var(--primary); border-radius:999px; }
  .term-col { background:var(--soft); border:1px solid var(--border); border-radius:9px; padding:12px; }
  .term-col h3 { margin:0 0 10px; font-size:0.86rem; display:flex; justify-content:space-between; }
  .course-chip { background:#fff; border:1px solid var(--border); border-radius:7px; padding:9px 10px; margin-bottom:8px; }
  .notice { padding:10px 12px; border-radius:8px; font-size:0.84rem; margin-top:10px; border:1px solid var(--border); background:var(--soft); }
  .notice:empty { display:none; }
  .notice.ok { background:var(--primary-soft); border-color:#bbf7d0; color:var(--primary); }
  .notice.warn { background:var(--amber-soft); border-color:#fde68a; color:var(--amber); }
  .footer-bar { margin-top:24px; padding-top:14px; border-top:1px solid var(--border); font-size:0.76rem; color:var(--muted); display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; }
</style>
</head>
<body>
<header class="app-bar">
  <div class="brand">
    <div class="brand-mark">Z</div>
    <span>ZTHR EDU · Community College OS</span>
  </div>
  <nav class="app-tabs" aria-label="College Applications">
    <button class="app-tab" aria-selected="true" data-app="student">Student Portal</button>
    <button class="app-tab" data-app="advising">Advising (SSP)</button>
    <button class="app-tab" data-app="faculty">Faculty &amp; Curriculum</button>
    <button class="app-tab" data-app="finance">Bursar &amp; Purchasing</button>
    <button class="app-tab" data-app="exec">Operations &amp; Board</button>
  </nav>
  <div class="app-right">
    <select id="stu-picker" aria-label="Select Student" style="background:#1f2937;color:#fff;border-color:#374151;padding:4px 8px;font-size:0.8rem">
      <option value="stu:1001">Maya Lin · Nursing AAS</option>
      <option value="stu:1002">Jordan Reyes · Nursing AAS</option>
      <option value="stu:1003">Carlos Vega · Nursing AAS</option>
      <option value="stu:1005">Elena Rostova · Nursing AAS</option>
    </select>
    <span class="pill" id="sys-health" style="background:#1f2937;color:#34d399">Audit Verified</span>
  </div>
</header>

<div class="shell">
  <aside class="side" id="side-nav" aria-label="Section Navigation"></aside>
  <main class="main">
    <div id="content"></div>
    <footer class="footer-bar">
      <span>ZTHR EDU · Apache-2.0 Community College &amp; Workforce Platform</span>
      <span id="foot-lock">Checking governance lock…</span>
    </footer>
  </main>
</div>

<script>
const APPS = {
  student: {
    label: 'Student Portal',
    pages: [
      ['overview', 'Dashboard'],
      ['map', 'Academic Plan (MAP)'],
      ['register', 'Course Catalog & Registration'],
      ['billing', 'Tuition, Aid & Payments'],
      ['coach', 'Course Study Coach'],
    ],
  },
  advising: {
    label: 'Advising & Success (SSP)',
    pages: [
      ['caseload', 'Caseload & Early Alerts'],
      ['audit', 'Degree & Prerequisite Audit'],
      ['leave', 'Protected Student Leave'],
    ],
  },
  faculty: {
    label: 'Faculty & Curriculum',
    pages: [
      ['shells', 'Course Shells & Canon'],
      ['grading', 'Competency Grading & Evidence'],
      ['flac', 'Workload (FLAC) & Leave'],
    ],
  },
  finance: {
    label: 'Bursar, FinAid & Purchasing',
    pages: [
      ['accounts', 'Student Accounts & Billing'],
      ['titleiv', 'Title IV SAP & R2T4'],
      ['purchasing', 'Purchasing & Three-Way Match'],
    ],
  },
  exec: {
    label: 'Operations & Board',
    pages: [
      ['clinical', 'Clinical & Lab Scheduling'],
      ['workforce', 'Workforce & Apprenticeships'],
      ['board', 'Executive, BoardDocs & ROI'],
      ['projects', 'Accreditation Milestones'],
    ],
  },
};

const STUDENTS = {
  'stu:1001': { name: 'Maya Lin', program: 'A.A.S. Registered Nursing', term: 'Fall 2026', earned: 44, req: 65, gpa: '3.62', sap: 'Good Standing' },
  'stu:1002': { name: 'Jordan Reyes', program: 'A.A.S. Registered Nursing', term: 'Fall 2026', earned: 32, req: 65, gpa: '3.28', sap: 'Good Standing' },
  'stu:1003': { name: 'Carlos Vega', program: 'A.A.S. Registered Nursing', term: 'Fall 2026', earned: 18, req: 65, gpa: '2.45', sap: 'Warning' },
  'stu:1005': { name: 'Elena Rostova', program: 'A.A.S. Registered Nursing', term: 'Fall 2026', earned: 51, req: 65, gpa: '3.85', sap: 'Good Standing' },
};

const CATALOG = [
  { code: 'NUR-201', title: 'Clinical Pharmacology & Dosage Safety', mod: 'credit', modLabel: 'Credit Degree', campus: 'Main Campus', sched: 'Tue/Thu 9:00–11:30', units: '4.0 Credits', fee: 740, seats: 4 },
  { code: 'NUR-220', title: 'Acute Care Nursing Clinical Rotation', mod: 'credit', modLabel: 'Credit Degree', campus: 'Miami Valley ICU', sched: 'Fri 6:30–18:30', units: '5.0 Credits', fee: 925, seats: 2 },
  { code: 'CE-IV-20', title: 'IV Therapy & Smart-Pump Certification', mod: 'ceu_clock_hour', modLabel: 'CEU / Clock-Hour', campus: 'North Regional', sched: 'Sat 8:00–13:00', units: '2.0 CEU (20h)', fee: 250, seats: 9 },
  { code: 'CE-BLS-10', title: 'AHA Basic Life Support (BLS) Provider', mod: 'continuing_ed', modLabel: 'Continuing Ed', campus: 'Main Campus', sched: 'Wed 18:00–22:00', units: '1.0 CEU (10h)', fee: 150, seats: 14 },
  { code: 'WF-MED-105', title: 'Hospital Clinical Medication Tech Apprenticeship', mod: 'workforce_apprenticeship', modLabel: 'Workforce / OJT', campus: 'Premier Health', sched: 'Employer Sponsored', units: '120 OJT Hours', fee: 450, seats: 6 },
  { code: 'WF-CNC-101', title: 'Precision CNC Machining & Metrology Setup', mod: 'workforce_apprenticeship', modLabel: 'Workforce / OJT', campus: 'Workforce Center', sched: 'Mon/Wed 17:30–20:30', units: '40 Contact Hours', fee: 300, seats: 7 },
];

let app = 'student';
let page = 'overview';
let catFilter = 'all';
let catQuery = '';
const stuId = () => document.getElementById('stu-picker').value;
const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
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
  const [health, lock] = await Promise.all([api('/health'), api('/api/intent/lock')]);
  document.getElementById('sys-health').textContent = health.ledger?.valid ? 'Audit Verified (' + health.ledger.count + ')' : 'Audit Attention';
  document.getElementById('foot-lock').textContent = lock.persona_count + ' Role Contracts Locked · Intent Studio SHA ' + esc((lock.lock_sha256 || '').slice(0, 12));
}

async function render() {
  document.querySelectorAll('.app-tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.app === app)));
  renderSidebar();
  const el = document.getElementById('content');
  const sid = stuId();
  const st = STUDENTS[sid] || STUDENTS['stu:1001'];

  if (app === 'student' && page === 'overview') {
    const [bursar, holds, pass] = await Promise.all([
      api('/api/bursar/account?student=' + encodeURIComponent(sid)),
      api('/api/student/holds?student=' + encodeURIComponent(sid)),
      api('/api/rings/passport?student=' + encodeURIComponent(sid)),
    ]);
    const pct = Math.round((st.earned / st.req) * 100);
    el.innerHTML =
      '<div class="page-head"><div><h1>Welcome back, ' + esc(st.name) + '</h1><p>' + esc(st.program) + ' · ' + esc(st.term) + '</p></div><button class="btn" data-go="student:register">Browse &amp; Register for Courses</button></div>' +
      '<div class="grid4">' +
      '<div class="card stat"><div class="lbl">Degree Progress</div><div class="val">' + st.earned + ' / ' + st.req + ' cr</div><div class="progress"><div style="width:' + pct + '%"></div></div><div class="sub">' + pct + '% toward graduation</div></div>' +
      '<div class="card stat"><div class="lbl">Cumulative GPA</div><div class="val">' + esc(st.gpa) + '</div><div class="sub">SAP Status: ' + esc(st.sap) + '</div></div>' +
      '<div class="card stat"><div class="lbl">Account Balance</div><div class="val">' + fmt$(bursar.balance_cents) + '</div><div class="sub">' + bursar.enrollments.length + ' active enrollments</div></div>' +
      '<div class="card stat"><div class="lbl">Verified Credentials</div><div class="val">' + (pass.credentials?.length || 0) + '</div><div class="sub">Signed digital passport</div></div>' +
      '</div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>Action Items &amp; Holds <span class="pill ' + (holds.hold_count ? 'amber' : '') + '">' + holds.hold_count + ' items</span></h2>' +
      (holds.holds.length ? holds.holds.map(h => '<div style="padding:10px 0;border-bottom:1px solid var(--border)"><div class="row" style="justify-content:space-between"><strong>' + esc(h.title) + '</strong><span class="pill ' + (h.severity==='block'?'red':'amber') + '">' + (h.severity==='block'?'Hold':'Advising Note') + '</span></div><div style="font-size:0.83rem;color:var(--muted);margin-top:3px">' + esc(h.resolution) + '</div></div>').join('') : '<p style="color:var(--muted)">You are clear for registration and clinical placement.</p>') +
      '</div>' +
      '<div class="card"><h2>Current Schedule &amp; Enrollments <button class="btn sec sm" data-go="student:billing">View Statement</button></h2>' +
      '<table><thead><tr><th>Course</th><th>Type</th><th>Units</th><th>Tuition</th></tr></thead><tbody>' +
      (bursar.enrollments.length ? bursar.enrollments.map(e => '<tr><td><strong>' + esc(e.offering_code) + '</strong><div style="font-size:0.78rem;color:var(--muted)">' + esc(e.offering_title) + '</div></td><td><span class="pill gray">' + esc(e.modality.replace(/_/g,' ')) + '</span></td><td>' + (e.credits ? e.credits + ' cr' : ((e.ceu_awarded || ((e.contact_hours || 0)/10)).toFixed(1) + ' CEU')) + '</td><td>' + fmt$(e.tuition_cents) + '</td></tr>').join('') : '<tr><td colspan="4" style="color:var(--muted)">No enrollments this term.</td></tr>') +
      '</tbody></table></div></div>';
  }

  if (app === 'student' && page === 'map') {
    const aud = await api('/api/pathway/audit?student=' + encodeURIComponent(sid) + '&courses=MATH-090,NUR-201');
    const terms = [
      ['Term 1 · Completed', '15 cr', [['BIO-151', 'Anatomy & Physiology I', '4 cr · A', 'Completed', ''], ['ENG-101', 'English Composition I', '3 cr · B+', 'Completed', ''], ['PSY-110', 'Lifespan Development', '3 cr · A', 'Completed', ''], ['ALH-105', 'Medical Terminology', '2 cr · A', 'Completed', '']]],
      ['Term 2 · Completed', '16 cr', [['BIO-152', 'Anatomy & Physiology II', '4 cr · A-', 'Completed', ''], ['NUR-101', 'Foundations of Nursing', '6 cr · B+', 'Completed', ''], ['MIC-120', 'Microbiology for Health', '4 cr · B', 'Completed', '']]],
      ['Term 3 · In Progress', '13 cr', [['NUR-201', 'Clinical Pharmacology', '4 cr · Enrolled', 'In Progress', 'blue'], ['CE-IV-20', 'IV Therapy & Smart-Pump', '2.0 CEU · Enrolled', 'In Progress', 'blue'], ['NUR-210', 'Adult Health Nursing I', '5 cr · Planned', 'Prereq Check', 'amber']]],
      ['Term 4 · Planned', '14 cr', [['NUR-220', 'Acute Care Clinical', '5 cr · Planned', 'Planned', 'gray'], ['NUR-240', 'NCLEX Capstone Seminar', '4 cr · Planned', 'Planned', 'gray'], ['SOC-101', 'Cultural Competency', '3 cr · Planned', 'Planned', 'gray']]],
    ];
    el.innerHTML =
      '<div class="page-head"><div><h1>My Academic Plan (MAP)</h1><p>Guided Pathway for ' + esc(st.name) + ' · ' + esc(st.program) + '</p></div><span class="pill">Catalog Year 2025–2026</span></div>' +
      (aud.flags.length ? '<div class="card"><h2>Pathway &amp; Prerequisite Guidance</h2>' + aud.flags.map(f => '<div style="margin-bottom:8px"><strong>' + esc(f.message) + '</strong><div style="font-size:0.83rem;color:var(--muted)">' + esc(f.recommendation) + '</div></div>').join('') + '</div>' : '') +
      '<div class="grid4">' +
      terms.map(([tTitle, cr, courses]) => '<div class="term-col"><h3><span>' + esc(tTitle) + '</span><span class="pill gray">' + esc(cr) + '</span></h3>' +
        courses.map(([c, n, u, sLbl, pCls]) => '<div class="course-chip"><div class="row" style="justify-content:space-between"><strong>' + esc(c) + '</strong><span class="pill ' + pCls + '">' + esc(sLbl) + '</span></div><div style="font-size:0.82rem;margin-top:3px">' + esc(n) + '</div><div style="font-size:0.75rem;color:var(--muted);margin-top:2px">' + esc(u) + '</div></div>').join('') +
      '</div>').join('') + '</div>';
  }

  if (app === 'student' && page === 'register') {
    const filtered = CATALOG.filter(c => (catFilter === 'all' || c.mod === catFilter) && (!catQuery || (c.code + ' ' + c.title + ' ' + c.campus).toLowerCase().includes(catQuery.toLowerCase())));
    el.innerHTML =
      '<div class="page-head"><div><h1>Course Catalog &amp; Registration</h1><p>Register seamlessly across Credit Degree, Continuing Ed, CEU, and Workforce offerings</p></div></div>' +
      '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:12px">' +
      '<div class="row"><input id="cat-q" value="' + esc(catQuery) + '" placeholder="Search course code, title, or campus…" style="min-width:240px"><select id="cat-f"><option value="all">All Modalities</option><option value="credit" ' + (catFilter==='credit'?'selected':'') + '>Credit Degree</option><option value="continuing_ed" ' + (catFilter==='continuing_ed'?'selected':'') + '>Continuing Ed</option><option value="ceu_clock_hour" ' + (catFilter==='ceu_clock_hour'?'selected':'') + '>CEU / Clock-Hour</option><option value="workforce_apprenticeship" ' + (catFilter==='workforce_apprenticeship'?'selected':'') + '>Workforce / OJT</option></select></div></div>' +
      '<table><thead><tr><th>Course</th><th>Modality</th><th>Campus &amp; Schedule</th><th>Units</th><th>Tuition</th><th>Seats</th><th></th></tr></thead><tbody>' +
      filtered.map(c => '<tr><td><strong>' + esc(c.code) + '</strong><div>' + esc(c.title) + '</div></td><td><span class="pill blue">' + esc(c.modLabel) + '</span></td><td>' + esc(c.campus) + '<div style="font-size:0.78rem;color:var(--muted)">' + esc(c.sched) + '</div></td><td>' + esc(c.units) + '</td><td>$' + c.fee.toFixed(2) + '</td><td>' + c.seats + ' open</td><td><button class="btn sm" data-enroll="' + esc(c.code) + '">Enroll</button></td></tr>').join('') +
      '</tbody></table><div id="reg-msg" class="notice"></div></div>';
  }

  if (app === 'student' && page === 'billing') {
    const bursar = await api('/api/bursar/account?student=' + encodeURIComponent(sid));
    el.innerHTML =
      '<div class="page-head"><div><h1>Tuition, Aid &amp; Payments</h1><p>Unified statement across credit tuition, CEUs, Pell Grant, and employer vouchers</p></div></div>' +
      '<div class="grid3">' +
      '<div class="card stat"><div class="lbl">Total Charges</div><div class="val">' + fmt$(bursar.charges_cents) + '</div></div>' +
      '<div class="card stat"><div class="lbl">Aid &amp; Payments Applied</div><div class="val">' + fmt$(bursar.payments_cents) + '</div></div>' +
      '<div class="card stat"><div class="lbl">Current Balance Due</div><div class="val">' + fmt$(bursar.balance_cents) + '</div></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>Itemized Statement</h2><table><thead><tr><th>Date</th><th>Description</th><th>Method / Fund</th><th>Amount</th></tr></thead><tbody>' +
      bursar.transactions.map(t => '<tr><td>' + esc(String(t.created_at).slice(0,10)) + '</td><td>' + (t.tx_type === 'charge' ? 'Tuition & Course Fee' : 'Payment / Aid Credit') + '</td><td><span class="pill gray">' + esc(t.source.replace(/_/g,' ')) + '</span></td><td>' + (t.tx_type==='payment' ? '-' : '') + fmt$(t.amount_cents) + '</td></tr>').join('') +
      '</tbody></table></div>' +
      '<div class="card"><h2>Make a Payment or Apply Aid</h2>' +
      '<div style="display:flex;flex-direction:column;gap:10px">' +
      '<label style="font-size:0.84rem">Payment Method<br><select id="pay-src" style="width:100%;margin-top:4px"><option value="tuition_card_ach">Credit / Debit Card or Bank ACH</option><option value="pell_title_iv">Federal Pell Grant (SAP-Verified)</option><option value="workforce_sponsor">Employer / Workforce Sponsor Voucher</option><option value="scholarship_grant">College Foundation Scholarship</option></select></label>' +
      '<label style="font-size:0.84rem">Amount ($ USD)<br><input id="pay-amt" type="number" value="' + Math.max(0, Math.round(bursar.balance_cents / 100)) + '" style="width:100%;margin-top:4px"></label>' +
      '<button class="btn" id="btn-pay">Submit Payment</button></div><div id="pay-msg" class="notice"></div></div></div>';
  }

  if (app === 'student' && page === 'coach') {
    const pass = await api('/api/rings/passport?student=' + encodeURIComponent(sid));
    el.innerHTML =
      '<div class="page-head"><div><h1>Course Study Coach &amp; Passport</h1><p>Syllabus guidance, assignment reminders, and rubric feedback without ghostwriting</p></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>NUR-201 Study Coach</h2>' +
      '<p style="font-size:0.84rem;color:var(--muted);margin-top:0">Ask about syllabus policies, due dates, or paste a draft for pre-submission rubric feedback.</p>' +
      '<textarea id="coach-q" rows="3" style="width:100%;margin-bottom:8px">I missed assignment 7 yesterday, can I turn it in late?</textarea>' +
      '<div class="row"><button class="btn" id="btn-coach">Ask Study Coach</button></div><div id="coach-msg" class="notice"></div></div>' +
      '<div class="card"><h2>Signed Learning Passport</h2>' +
      '<p style="font-size:0.84rem;color:var(--muted);margin-top:0">Portable, cryptographically verifiable record of your earned competencies and CEUs.</p>' +
      '<div style="font-size:0.88rem">Verified Credentials: <strong>' + (pass.credentials?.length || 0) + '</strong></div>' +
      '<div style="font-size:0.78rem;color:var(--muted);margin-top:6px">Digital Signature: <code>' + esc((pass.signature || '').slice(0,28)) + '…</code></div></div></div>';
  }

  if (app === 'advising' && page === 'caseload') {
    const [aud, obs] = await Promise.all([
      api('/api/pathway/audit?student=' + encodeURIComponent(sid) + '&courses=MATH-090,NUR-201'),
      api('/api/rings/observatory'),
    ]);
    el.innerHTML =
      '<div class="page-head"><div><h1>Advising Caseload &amp; Early Alerts (SSP)</h1><p>Support-only barrier matching and closed-loop referrals · Active case: ' + esc(st.name) + '</p></div><span class="pill blue">' + obs.total_interventions + ' interventions logged</span></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>Assigned Student Caseload</h2><table><thead><tr><th>Student</th><th>Program</th><th>Credits</th><th>SAP</th></tr></thead><tbody>' +
      Object.entries(STUDENTS).map(([id, s]) => '<tr data-pick-stu="' + id + '" style="cursor:pointer;background:' + (id===sid?'var(--primary-soft)':'transparent') + '"><td><strong>' + esc(s.name) + '</strong></td><td>' + esc(s.program) + '</td><td>' + s.earned + '/' + s.req + '</td><td><span class="pill ' + (s.sap==='Warning'?'amber':'') + '">' + esc(s.sap) + '</span></td></tr>').join('') +
      '</tbody></table></div>' +
      '<div class="card"><h2>Create Support Action Plan for ' + esc(st.name) + '</h2>' +
      '<div style="display:flex;flex-direction:column;gap:10px">' +
      '<label style="font-size:0.84rem">Identified Barrier<br><select id="bcn-bar" style="width:100%;margin-top:4px"><option value="childcare shift change">Childcare or Work Shift Conflict</option><option value="dosage math coreq">Dosage Math / Corequisite Support</option><option value="car transport emergency">Transportation or Emergency Micro-Grant</option></select></label>' +
      '<button class="btn" id="btn-bcn">Match Resource &amp; Dispatch Plan</button></div><div id="bcn-msg" class="notice"></div>' +
      '<div style="margin-top:14px"><h3>Pathway Flags</h3>' + aud.flags.map(f => '<div style="font-size:0.82rem;margin-top:6px">• <strong>' + esc(f.message) + '</strong></div>').join('') + '</div></div></div>';
  }

  if (app === 'advising' && page === 'audit') {
    const aud = await api('/api/pathway/audit?student=' + encodeURIComponent(sid) + '&courses=MATH-090,NUR-201');
    el.innerHTML =
      '<div class="page-head"><div><h1>Degree &amp; Prerequisite Audit</h1><p>Evaluating ' + esc(st.name) + ' against A.A.S. Nursing catalog requirements</p></div></div>' +
      '<div class="card"><h2>Pathway Findings</h2>' +
      aud.flags.map(f => '<div style="padding:10px 0;border-bottom:1px solid var(--border)"><strong>' + esc(f.message) + '</strong><div style="font-size:0.83rem;color:var(--muted);margin-top:2px">' + esc(f.recommendation) + '</div></div>').join('') +
      '<div class="row" style="margin-top:12px"><button class="btn sec" id="btn-gpa">Recalculate Repeat-Forgiveness GPA (BIO-151 D → A)</button></div><div id="gpa-msg" class="notice"></div></div>';
  }

  if (app === 'advising' && page === 'leave') {
    el.innerHTML =
      '<div class="page-head"><div><h1>Protected Student Leave &amp; Withdrawals</h1><p>Medical, military deployment, and bereavement protections with guaranteed seat return</p></div></div>' +
      '<div class="card"><h2>Process Protected Leave for ' + esc(st.name) + '</h2>' +
      '<div class="row"><select id="slv-type"><option value="medical_withdrawal">Medical Withdrawal (Pro-Rata Refund + Excused W)</option><option value="military_deployment">Military Deployment (100% Tuition Refund + Readmit)</option><option value="bereavement_incomplete">Bereavement Incomplete (90-Day Extension)</option></select><button class="btn" id="btn-stu-lv">Approve Protected Leave</button></div><div id="slv-msg" class="notice"></div></div>';
  }

  if (app === 'faculty' && page === 'shells') {
    const [vars, cat] = await Promise.all([api('/api/bench/variants?course=NUR-201'), api('/api/canon/catalog')]);
    el.innerHTML =
      '<div class="page-head"><div><h1>Course Shells &amp; Curriculum Canon</h1><p>Standards locked in Canon; full instructional freedom across 3 ready-to-teach course shells</p></div><span class="pill">' + (cat.courses?.length || 0) + ' Canon Courses</span></div>' +
      '<div class="grid3">' + vars.map(x => '<div class="card"><h2>' + esc(x.label) + '</h2><p style="font-size:0.84rem;color:var(--muted);margin:0">' + esc(x.target_audience) + '</p></div>').join('') + '</div>' +
      '<div class="card"><h2>Curriculum Outcomes &amp; CPL Crosswalk</h2><p style="font-size:0.84rem;color:var(--muted);margin-top:0">All assessments must match declared Bloom cognitive levels before publication.</p>' +
      '<div class="row"><button class="btn sec" id="btn-cpl">Evaluate Military JST → NUR-201 Credit</button></div><div id="cpl-msg" class="notice"></div></div>';
  }

  if (app === 'faculty' && page === 'grading') {
    const def = await api('/api/evidence/defense?student=' + encodeURIComponent(sid) + '&course=NUR-201');
    el.innerHTML =
      '<div class="page-head"><div><h1>Competency Grading &amp; Accreditation Evidence</h1><p>Non-compensatory clinical mastery with blind multi-rater calibration (Krippendorff α = ' + def.rater_triangulation.krippendorff_alpha + ')</p></div><span class="pill ' + (def.defensible_credential_earned?'':'amber') + '">' + (def.defensible_credential_earned ? 'Credential Verified' : 'Hold') + '</span></div>' +
      '<div class="card"><h2>' + esc(st.name) + ' · Clinical Pharmacology Mastery</h2>' +
      '<table><thead><tr><th>Rubric Criterion</th><th>Threshold</th><th>Blind Rater Scores</th><th>Status</th></tr></thead><tbody>' +
      def.non_compensatory_criteria.map(c => '<tr><td>' + esc(c.description) + '</td><td>≥ ' + c.required_milestone + '</td><td>' + esc(c.rater_scores.join(', ')) + ' (avg ' + c.avg_score + ')</td><td><span class="pill ' + (c.criterion_met?'':'red') + '">' + (c.criterion_met ? 'Met' : 'Not Met') + '</span></td></tr>').join('') +
      '</tbody></table>' +
      '<div class="row" style="margin-top:12px"><input id="art-title" value="IV Titration & Safety Check" style="flex:1;min-width:200px"><select id="art-scores"><option value="4,4">Score [4, 4] — All Criteria Met</option><option value="1,4">Score [1, 4] — Safety Criterion Missed</option></select><button class="btn" id="btn-art">Record Evaluation</button></div><div id="art-msg" class="notice"></div></div>';
  }

  if (app === 'faculty' && page === 'flac') {
    const u = await api('/api/union/load');
    el.innerHTML =
      '<div class="page-head"><div><h1>Faculty Workload (FLAC) &amp; CBA Leave</h1><p>Contract load accounting across lecture, lab multipliers, release time, and accruals</p></div><span class="pill">' + esc(u.compliance_status.replace(/_/g,' ')) + '</span></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>Current Term Load Statement</h2><table><tbody>' +
      '<tr><th>Instructor</th><td>Dr. Keller (Full-Time Nursing)</td></tr>' +
      '<tr><th>Total Load Hours</th><td><strong>' + u.total_load_hours + ' hrs</strong> (Lecture + 0.75×Lab + Release)</td></tr>' +
      '<tr><th>Overload &amp; Cap Stipend</th><td>' + fmt$(u.overload_pay_cents) + ' overload · ' + fmt$(u.over_cap_stipend_cents) + ' over-cap</td></tr></tbody></table></div>' +
      '<div class="card"><h2>Request Leave or Sabbatical</h2><div class="row">' +
      '<select id="lv-type"><option value="sabbatical">Sabbatical (≥6 yrs FT)</option><option value="sick">Sick Leave (120h avail)</option><option value="vacation">Annual / Vacation (80h avail)</option><option value="personal">Personal Leave (24h avail)</option><option value="fmla">FMLA Protected Leave (480h)</option><option value="military_userra">Military Leave (USERRA)</option><option value="union_release">Union Release Time</option></select>' +
      '<input id="lv-hrs" type="number" value="40" style="width:78px" aria-label="Hours"><button class="btn" id="btn-emp-lv">Submit Request</button></div><div id="lv-msg" class="notice"></div></div></div>';
  }

  if (app === 'finance' && page === 'accounts') {
    const bursar = await api('/api/bursar/account?student=' + encodeURIComponent(sid));
    el.innerHTML =
      '<div class="page-head"><div><h1>Student Accounts &amp; Double-Entry Ledger</h1><p>' + esc(st.name) + ' · Balance: ' + fmt$(bursar.balance_cents) + '</p></div></div>' +
      '<div class="card"><h2>Account Transactions</h2><table><thead><tr><th>Date</th><th>Type</th><th>Funding Source</th><th>Amount</th></tr></thead><tbody>' +
      bursar.transactions.map(t => '<tr><td>' + esc(String(t.created_at).slice(0,10)) + '</td><td>' + esc(t.tx_type) + '</td><td>' + esc(t.source.replace(/_/g,' ')) + '</td><td>' + fmt$(t.amount_cents) + '</td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (app === 'finance' && page === 'titleiv') {
    el.innerHTML =
      '<div class="page-head"><div><h1>Title IV SAP &amp; R2T4 Compliance</h1><p>Federal Satisfactory Academic Progress and Return of Title IV Funds calculators</p></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>Satisfactory Academic Progress (SAP)</h2><div class="row"><label style="font-size:0.8rem">GPA <input id="sap-gpa" type="number" step="0.1" value="1.85" style="width:74px"></label><label style="font-size:0.8rem">Attempted <input id="sap-att" type="number" value="24" style="width:70px"></label><label style="font-size:0.8rem">Earned <input id="sap-ear" type="number" value="18" style="width:70px"></label><button class="btn" id="btn-sap">Evaluate SAP</button></div><div id="sap-msg" class="notice"></div></div>' +
      '<div class="card"><h2>Return of Title IV Funds (R2T4)</h2><div class="row"><label style="font-size:0.8rem">Days Attended <input id="r2-days" type="number" value="30" style="width:68px"></label><label style="font-size:0.8rem">Term Days <input id="r2-term" type="number" value="100" style="width:68px"></label><label style="font-size:0.8rem">Disbursed ($) <input id="r2-aid" type="number" value="3000" style="width:82px"></label><button class="btn" id="btn-r2t4">Calculate Return</button></div><div id="r2-msg" class="notice"></div></div></div>';
  }

  if (app === 'finance' && page === 'purchasing') {
    const exec = await api('/api/exec/board');
    el.innerHTML =
      '<div class="page-head"><div><h1>Departmental Purchasing &amp; Three-Way Match</h1><p>Nursing &amp; Allied Health · Available unencumbered budget: ' + fmt$(exec.financial_stewardship.available_cents) + '</p></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>Submit Purchase Requisition</h2><div class="row"><input id="po-ven" value="Laerdal Medical" style="flex:1;min-width:150px"><input id="po-amt" type="number" value="1200" style="width:96px" aria-label="Amount"><button class="btn" id="btn-po">Encumber Funds</button></div><div id="po-msg" class="notice"></div></div>' +
      '<div class="card"><h2>AP Three-Way Match (PO = Receiving = Invoice)</h2><div class="row"><label style="font-size:0.8rem">PO $ <input id="m-po" type="number" value="1200" style="width:74px"></label><label style="font-size:0.8rem">Rec $ <input id="m-rec" type="number" value="1200" style="width:74px"></label><label style="font-size:0.8rem">Inv $ <input id="m-inv" type="number" value="1200" style="width:74px"></label><button class="btn" id="btn-match">Authorize Payment</button></div><div id="match-msg" class="notice"></div></div></div>';
  }

  if (app === 'exec' && page === 'clinical') {
    el.innerHTML =
      '<div class="page-head"><div><h1>Clinical Rotations &amp; Lab Scheduling</h1><p>Enforces hospital MOU dates, CPR/immunization clearance, and 1:8 state board ratios</p></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>Clinical Site Placement Check</h2><div class="row"><input id="clin-site" value="Miami Valley Hospital ICU" style="flex:1"><input id="clin-mou" value="2027-06-30" style="width:115px"><button class="btn" id="btn-clin">Check Clearance</button></div><div id="clin-msg" class="notice"></div></div>' +
      '<div class="card"><h2>Qualified Simulation Lab Assignment</h2><div class="row"><label style="font-size:0.82rem">Cohort Size <input id="ops-cnt" type="number" value="10" style="width:76px"></label><button class="btn" id="btn-ops">Assign Lab Bay</button></div><div id="ops-msg" class="notice"></div></div></div>';
  }

  if (app === 'exec' && page === 'workforce') {
    const wf = await api('/api/workforce');
    el.innerHTML =
      '<div class="page-head"><div><h1>Workforce Boards &amp; Apprenticeships</h1><p>Employer-sponsored OJT tracks stackable directly into associate degrees</p></div></div>' +
      '<div class="card"><table><thead><tr><th>Program Track</th><th>Sector</th><th>Industry Credential</th><th>OJT Hours</th><th>Degree Bridge</th><th>Employer Sponsor</th></tr></thead><tbody>' +
      wf.tracks.map(t => '<tr><td><strong>' + esc(t.title) + '</strong></td><td><span class="pill blue">' + esc(t.sector_mode) + '</span></td><td>' + esc(t.industry_credential) + '</td><td>' + t.required_ojt_hours + 'h</td><td>' + esc(t.stackable_canon_course_id) + '</td><td>' + esc(t.employer_sponsor) + '</td></tr>').join('') +
      '</tbody></table></div>';
  }

  if (app === 'exec' && page === 'board') {
    const [msr, comm, twin] = await Promise.all([api('/api/measure'), api('/api/community/portal'), api('/api/rings/twin')]);
    el.innerHTML =
      '<div class="page-head"><div><h1>Executive, BoardDocs &amp; Taxpayer ROI</h1><p>Audited institutional stewardship, capacity modeling, and public community return</p></div><span class="pill">' + (msr.double_entry_gl.balanced ? 'GL Reconciled' : 'Check GL') + '</span></div>' +
      '<div class="grid4">' +
      '<div class="card stat"><div class="lbl">Double-Entry GL</div><div class="val">' + fmt$(msr.double_entry_gl.total_debits_cents) + '</div><div class="sub">' + msr.double_entry_gl.journal_count + ' balanced journals</div></div>' +
      '<div class="card stat"><div class="lbl">Rater Calibration (α)</div><div class="val">' + msr.metrology_irr.alpha + '</div><div class="sub">Accreditation reliability</div></div>' +
      '<div class="card stat"><div class="lbl">Taxpayer Payback</div><div class="val">' + comm.taxpayer_roi.tuition_payback_years + ' yrs</div><div class="sub">' + fmt$(comm.taxpayer_roi.median_graduate_wage_cents) + '/yr RN wage</div></div>' +
      '<div class="card stat"><div class="lbl">Sim-Lab Capacity</div><div class="val" id="twin-out">' + twin.baseline_sim_seats + ' → ' + twin.projected_sim_seats + '</div><div class="sub">Evening section modeling</div></div></div>' +
      '<div class="grid2">' +
      '<div class="card"><h2>Board of Trustees Motions</h2>' + comm.board_docs_agendas.map(a => '<div style="padding:8px 0;border-bottom:1px solid var(--border)"><strong>' + esc(a.title) + '</strong><div style="font-size:0.8rem;color:var(--muted)">' + esc(a.meeting_date + ' · ' + a.vote_result) + '</div></div>').join('') + '</div>' +
      '<div class="card"><h2>Sim-Lab Expansion Modeler</h2><div class="row"><label style="font-size:0.84rem">Additional Evening Sections <input id="tw-sec" type="number" value="4" style="width:68px"></label><button class="btn" id="btn-twin">Update Projection</button></div></div></div>';
  }

  if (app === 'exec' && page === 'projects') {
    const port = await api('/api/work/portfolio');
    el.innerHTML =
      '<div class="page-head"><div><h1>Accreditation &amp; Program Milestones</h1><p>' + port.verified_count + ' of ' + port.total_tasks + ' milestones verified (' + port.completion_pct + '%)</p></div></div>' +
      '<div class="card"><div class="row" style="margin-bottom:12px"><input id="new-task-title" placeholder="New milestone title…" style="flex:1;min-width:220px"><button class="btn" id="btn-task">Add Milestone</button></div>' +
      '<table><thead><tr><th>Milestone</th><th>Area</th><th>Owner</th><th>Status</th><th>Blockers</th></tr></thead><tbody>' +
      port.tasks.map(t => '<tr><td><strong>' + esc(t.title) + '</strong></td><td><span class="pill gray">' + esc(t.ring_area) + '</span></td><td>' + esc(t.owner_id) + '</td><td><span class="pill ' + (t.status==='verified'?'':'blue') + '">' + esc(t.status.replace('_',' ')) + '</span></td><td>' + (t.blocked_by.length ? t.blocked_by.length + ' upstream' : 'None') + '</td></tr>').join('') +
      '</tbody></table></div>';
  }
}

document.getElementById('stu-picker').addEventListener('change', () => render());
document.addEventListener('input', (e) => {
  if (e.target.id === 'cat-q') { catQuery = e.target.value; render(); }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'cat-f') { catFilter = e.target.value; render(); }
});
document.addEventListener('click', async (e) => {
  const tab = e.target.closest('[data-app]');
  if (tab) { app = tab.dataset.app; page = APPS[app].pages[0][0]; await render(); return; }
  const snav = e.target.closest('[data-page]');
  if (snav) { page = snav.dataset.page; await render(); return; }
  const go = e.target.closest('[data-go]');
  if (go) { const [a, p] = go.dataset.go.split(':'); app = a; page = p; await render(); return; }
  const pick = e.target.closest('[data-pick-stu]');
  if (pick) { document.getElementById('stu-picker').value = pick.dataset.pickStu; await render(); return; }

  try {
    const enrBtn = e.target.closest('[data-enroll]');
    if (enrBtn) {
      const c = CATALOG.find(x => x.code === enrBtn.dataset.enroll);
      if (!c) return;
      const r = await api('/api/enroll', { student_id: stuId(), modality: c.mod, offering_code: c.code, offering_title: c.title, campus_id: 'MAIN', credits: c.mod==='credit'?4:0, contact_hours: 10, tuition_cents: c.fee * 100 });
      const msgEl = document.getElementById('reg-msg');
      msgEl.className = 'notice ok';
      msgEl.textContent = 'Enrolled in ' + c.code + ' (' + c.title + '). Updated account balance: ' + fmt$(r.balance_cents) + '.';
      await refreshMeta();
    }
    if (e.target.id === 'btn-pay') {
      const r = await api('/api/bursar/pay', { student_id: stuId(), source: document.getElementById('pay-src').value, amount_cents: Math.round(Number(document.getElementById('pay-amt').value) * 100) });
      await refreshMeta();
      await render();
      const el = document.getElementById('pay-msg');
      el.className = r.applied ? 'notice ok' : 'notice warn';
      el.textContent = r.reason + ' New balance: ' + fmt$(r.balance_after_cents) + '.';
    }
    if (e.target.id === 'btn-coach') {
      const r = await api('/api/bench/companion', { course_id: 'NUR-201', section_id: 'NUR-201-01', prompt: document.getElementById('coach-q').value });
      const el = document.getElementById('coach-msg');
      el.className = 'notice ok';
      el.textContent = r.message;
    }
    if (e.target.id === 'btn-bcn') {
      const r = await api('/api/beacon/alert', { student_id: stuId(), barrier: document.getElementById('bcn-bar').value, missed_count: 1 });
      await refreshMeta();
      await render();
      const el = document.getElementById('bcn-msg');
      el.className = 'notice ok';
      el.textContent = 'Action plan created and matched to ' + (r.matched_resource?.name || 'Student Success Advisor') + '.';
    }
    if (e.target.id === 'btn-gpa') {
      const r = await api('/api/registrar/gpa', { attempts: [{ course_id:'BIO-151', term:'2025FA', credits:4, grade:'D' }, { course_id:'BIO-151', term:'2026SP', credits:4, grade:'A', repeat_policy:'use_highest' }, { course_id:'ENG-101', term:'2025FA', credits:3, grade:'B' }] });
      const el = document.getElementById('gpa-msg');
      el.className = 'notice ok';
      el.textContent = 'Recalculated GPA: ' + r.gpa + ' (' + r.earned_credits + ' earned credits with repeat forgiveness).';
    }
    if (e.target.id === 'btn-stu-lv') {
      const r = await api('/api/hr/leave', { kind:'student', student_id: stuId(), leave_type: document.getElementById('slv-type').value, has_documentation:true, term_progress_pct:40, tuition_paid_cents:74000 });
      await refreshMeta();
      const el = document.getElementById('slv-msg');
      el.className = 'notice ok';
      el.textContent = r.reason;
    }
    if (e.target.id === 'btn-cpl') {
      const r = await api('/api/bench/cpl', { student_id: stuId(), course_id:'NUR-201', milestone_scores:[4, 3] });
      await refreshMeta();
      const el = document.getElementById('cpl-msg');
      el.className = 'notice ok';
      el.textContent = r.reason || 'CPL credit evaluation recorded.';
    }
    if (e.target.id === 'btn-art') {
      const title = document.getElementById('art-title').value;
      const sc = document.getElementById('art-scores').value.split(',').map(Number);
      const d = await api('/api/evidence/submit', { student_id: stuId(), course_id:'NUR-201', outcome_id:'OUT-NUR201-1', artifact_title: title, artifact_text: title, verdicts:[{ rater_id:'fac:peer', rater_family:'human_faculty', criterion_scores: sc, rationale:'Peer review' }, { rater_id:'ai:ds', rater_family:'ai_deepseek', criterion_scores: sc, rationale:'Blind check' }] });
      await refreshMeta();
      await render();
      const el = document.getElementById('art-msg');
      el.className = d.defensible_credential_earned ? 'notice ok' : 'notice warn';
      el.textContent = d.defensible_credential_earned ? 'Evaluation recorded: all non-compensatory criteria met.' : 'Hold: ' + d.blockers.join('; ');
    }
    if (e.target.id === 'btn-emp-lv') {
      const r = await api('/api/hr/leave', { kind:'employee', employee_id:'fac:keller', employee_type:'full_time_faculty', years_of_service:7, leave_type: document.getElementById('lv-type').value, hours_requested: Number(document.getElementById('lv-hrs').value) });
      await refreshMeta();
      const el = document.getElementById('lv-msg');
      el.className = r.approved ? 'notice ok' : 'notice warn';
      el.textContent = r.reason;
    }
    if (e.target.id === 'btn-sap') {
      const r = await api('/api/registrar/sap', { gpa: Number(document.getElementById('sap-gpa').value), attempted_credits: Number(document.getElementById('sap-att').value), earned_credits: Number(document.getElementById('sap-ear').value) });
      const el = document.getElementById('sap-msg');
      el.className = r.new_status === 'GOOD' ? 'notice ok' : 'notice warn';
      el.textContent = 'SAP Status: ' + r.new_status + ' (' + r.pace_pct + '% pace, max ' + r.max_timeframe_credits + ' credits)' + (r.failures.length ? ' — ' + r.failures.join('; ') : '');
    }
    if (e.target.id === 'btn-r2t4') {
      const r = await api('/api/bursar/r2t4', { days_completed: Number(document.getElementById('r2-days').value), total_term_days: Number(document.getElementById('r2-term').value), title_iv_disbursed_cents: Math.round(Number(document.getElementById('r2-aid').value)*100) });
      const el = document.getElementById('r2-msg');
      el.className = 'notice ok';
      el.textContent = 'Earned ' + (r.pct_earned*100).toFixed(1) + '% (' + fmt$(r.earned_cents) + '). Title IV Return Required: ' + fmt$(r.return_required_cents) + '.';
    }
    if (e.target.id === 'btn-po') {
      const r = await api('/api/purchasing/po', { budget_id:'BUD-NUR-FY27', unit_id:'DEPT-NURSING', vendor: document.getElementById('po-ven').value, description:'Department Requisition', amount_cents: Math.round(Number(document.getElementById('po-amt').value)*100) });
      await refreshMeta();
      const el = document.getElementById('po-msg');
      el.className = r.approved ? 'notice ok' : 'notice warn';
      el.textContent = r.reason + ' Remaining budget: ' + fmt$(r.available_after_cents) + '.';
    }
    if (e.target.id === 'btn-match') {
      const r = await api('/api/purchasing/match', { po_id:'po:seed-1', budget_id:'BUD-NUR-FY27', unit_id:'DEPT-NURSING', po_cents: Math.round(Number(document.getElementById('m-po').value)*100), received_cents: Math.round(Number(document.getElementById('m-rec').value)*100), invoice_cents: Math.round(Number(document.getElementById('m-inv').value)*100) });
      await refreshMeta();
      const el = document.getElementById('match-msg');
      el.className = r.paid ? 'notice ok' : 'notice warn';
      el.textContent = r.paid ? 'Three-way match verified and AP payment authorized.' : r.reason;
    }
    if (e.target.id === 'btn-clin') {
      const r = await api('/api/ops/clinical-gate', { site_name: document.getElementById('clin-site').value, mou_expires_iso: document.getElementById('clin-mou').value, student_ids: [stuId()] });
      const el = document.getElementById('clin-msg');
      el.className = r.approved ? 'notice ok' : 'notice warn';
      el.textContent = r.approved ? 'Cleared for placement (up to ' + r.max_allowed_students + ' students per faculty).' : r.reasons.join('; ');
    }
    if (e.target.id === 'btn-ops') {
      const r = await api('/api/ops/schedule', { course_id:'NUR-201', campus_id:'MAIN', enrolled_count: Number(document.getElementById('ops-cnt').value) });
      const el = document.getElementById('ops-msg');
      el.className = r.scheduled ? 'notice ok' : 'notice warn';
      el.textContent = r.scheduled ? 'Assigned ' + (r.room_id || 'Simulation Lab') + ' (' + (r.campus_id || 'Main Campus') + ').' : (r.reason || 'Unable to assign room.');
    }
    if (e.target.id === 'btn-twin') {
      const r = await api('/api/rings/twin', { additional_evening_sim_sections: Number(document.getElementById('tw-sec').value), seats_per_section:12, microgrant_budget_cents:500000, avg_grant_cents:25000 });
      document.getElementById('twin-out').textContent = r.baseline_sim_seats + ' → ' + r.projected_sim_seats;
    }
    if (e.target.id === 'btn-task') {
      const title = document.getElementById('new-task-title').value.trim();
      if (!title) return;
      await api('/api/work/create', { title, owner_id: 'chair:nursing' });
      await render();
    }
  } catch (err) {
    alert(err.message || 'Operation failed');
  }
});

refreshMeta().then(() => render());
</script>
</body>
</html>`;
