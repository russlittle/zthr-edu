import { createServer } from 'node:http';
import { computeKrippendorffAlpha, evaluateGenericCpl, getThreeCourseVariants, runStudentCompanion } from './bench.ts';
import { generateCatalogFromCanon } from './canon.ts';
import { getExecutiveBoardPacket, getOrgChartAndDirectory } from './governance_purchasing_exec.ts';
import { generateHookedDocsAndTraining, verifyHookFreshness } from './hooks_and_flow.ts';
import { auditPathwayPlan, scheduleSectionToFacility, triggerSupportEarlyAlert } from './pathway_beacon.ts';
import { generateAccreditationAndStatutoryPacket } from './pulse.ts';
import { issueLearningPassport } from './rings_2_to_5.ts';
import { aggregateObservatoryTelemetry, simulatePolicyTwin } from './rings_6_to_8.ts';
import { ADVISOR_CTX, createSeededNursingCollege, FACULTY_CTX } from './seed.ts';

const core = createSeededNursingCollege();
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
<title>ZTHR EDU · Ring-1 Nursing Vertical Slice</title>
<style>
  :root { --bg:#f5f7f6; --card:#fff; --ink:#13201b; --muted:#4b5c54; --accent:#186a43; --border:#ccd6d0; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--ink); line-height:1.45; }
  header { background:#0f1915; color:#eef4f1; padding:14px 16px; }
  header h1 { margin:0; font-size:1.15rem; }
  header p { margin:4px 0 0; font-size:0.85rem; color:#a9c4b6; }
  main { max-width:960px; margin:0 auto; padding:14px 12px 32px; display:grid; gap:12px; }
  .card { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:14px; }
  .card h2 { margin:0 0 8px; font-size:1rem; }
  .row { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px; }
  button, select, input, textarea { font:inherit; font-size:0.9rem; padding:8px 10px; border-radius:6px; border:1px solid var(--border); }
  button { background:var(--accent); color:#fff; border-color:var(--accent); font-weight:600; cursor:pointer; }
  button.sec { background:#eef3f0; color:var(--ink); border-color:var(--border); }
  button:focus-visible, input:focus-visible, select:focus-visible { outline:2px solid #2ea369; outline-offset:2px; }
  pre { background:#0f1915; color:#e2ede7; padding:10px; border-radius:8px; overflow:auto; font-size:0.78rem; white-space:pre-wrap; }
</style>
</head>
<body>
<header>
  <h1>ZTHR EDU · Ring-1 Nursing Vertical Slice (Apache-2.0)</h1>
  <p>Mobile-First · Deterministic-First · Canon → Bench (3 Variants + Companion + IRR + CPL) → Pathway/Beacon → Pulse</p>
</header>
<main>
  <section class="card">
    <h2>1. ZTHR Canon — Single-Source ADN Catalog</h2>
    <button id="btn-canon">Load Locked Canon Catalog</button>
    <pre id="out-canon">Tap to inspect State Board / ACEN locked ADN outcomes &amp; lab requirements.</pre>
  </section>
  <section class="card">
    <h2>2. ZTHR Bench — 3 Mobile Course Variants &amp; Student Companion</h2>
    <div class="row">
      <button id="btn-variants">Show 3 NUR-201 Variants</button>
      <button class="sec" id="btn-advocate">Ask Advocate (Missed Assignment 7)</button>
      <button class="sec" id="btn-ghost">Test Anti-Ghostwriting Lock</button>
    </div>
    <pre id="out-bench">Tap a button to test 3-variant shells or the Student Companion.</pre>
  </section>
  <section class="card">
    <h2>3. ZTHR Pathway, Beacon &amp; Pulse (Accreditation Side Effect)</h2>
    <div class="row">
      <button id="btn-pathway">Run CCRC Pathway Audit</button>
      <button class="sec" id="btn-beacon">Trigger Support-Only Early Alert</button>
      <button id="btn-pulse">Export ACEN / State Board Packet</button>
    </div>
    <pre id="out-pulse">Tap to run CCRC checks, Beacon resource matching, or live Pulse export.</pre>
  </section>
  <section class="card">
    <h2>4. Outer Rings (Passport, Observatory &amp; Policy Digital Twin)</h2>
    <div class="row">
      <button id="btn-passport">Issue Signed Passport (Ring 4)</button>
      <button class="sec" id="btn-obs">Observatory Telemetry (Ring 6)</button>
      <button class="sec" id="btn-twin">Simulate Sim-Lab Twin (Ring 7)</button>
    </div>
    <pre id="out-rings">Tap to inspect Portable LCR Passport, Federated Observatory, or Policy Twin.</pre>
  </section>
</main>
<script>
const j = (id, d) => { document.getElementById(id).textContent = JSON.stringify(d, null, 2); };
document.getElementById('btn-canon').onclick = async () => j('out-canon', await (await fetch('/api/canon/catalog')).json());
document.getElementById('btn-variants').onclick = async () => j('out-bench', await (await fetch('/api/bench/variants?course=NUR-201')).json());
document.getElementById('btn-advocate').onclick = async () => j('out-bench', await (await fetch('/api/bench/companion', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ course_id:'NUR-201', section_id:'NUR-201-01', prompt:'I missed assignment 7 yesterday, can I turn it in late?' }) })).json());
document.getElementById('btn-ghost').onclick = async () => j('out-bench', await (await fetch('/api/bench/companion', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ course_id:'NUR-201', section_id:'NUR-201-01', prompt:'Write my assignment for me' }) })).json());
document.getElementById('btn-pathway').onclick = async () => j('out-pulse', await (await fetch('/api/pathway/audit?student=stu:1001&courses=MATH-090,NUR-201')).json());
document.getElementById('btn-beacon').onclick = async () => j('out-pulse', await (await fetch('/api/beacon/alert', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ student_id:'stu:1001', barrier:'work shift change and dosage math', missed_count:1 }) })).json());
document.getElementById('btn-pulse').onclick = async () => j('out-pulse', await (await fetch('/api/pulse/packet')).json());
document.getElementById('btn-passport').onclick = async () => j('out-rings', await (await fetch('/api/rings/passport?student=stu:1001')).json());
document.getElementById('btn-obs').onclick = async () => j('out-rings', await (await fetch('/api/rings/observatory')).json());
document.getElementById('btn-twin').onclick = async () => j('out-rings', await (await fetch('/api/rings/twin')).json());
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
    if (url.pathname === '/api/canon/catalog') return json(200, generateCatalogFromCanon(core));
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
    if (url.pathname === '/api/gov/org') return json(200, getOrgChartAndDirectory(core));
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
