import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createSeededNursingCollege, COMMITTEE_CTX } from '../src/seed.ts';
import { deleteDirectoryEntry, getSpecializedOpsSnapshot, upsertDirectoryEntry } from '../src/specialized_college_ops.ts';
import { getBannerWorkdayLaunchpad, getUnifiedCollegeSpineSnapshot } from '../src/spine.ts';
import { HTML } from '../src/ui.ts';

test('SPINE-01: Unified College Domain Spine joins Student, Finance GL, Campus Aux, IPEDS & Docs Freshness', () => {
  const core = createSeededNursingCollege();
  const spine = getUnifiedCollegeSpineSnapshot(core, 'stu:1001');

  assert.equal(spine.student.student_id, 'stu:1001');
  assert.ok(spine.student.enrolled_credits >= 4);
  assert.equal(spine.finance_spine.gl_balanced, true);
  assert.ok(spine.operations_spine.textbook_adoptions >= 2);
  assert.equal(spine.governance_and_hooks.ledger_valid, true);
  assert.equal(spine.governance_and_hooks.ipeds_freshness, 'VERIFIED_FRESH');
  assert.equal(spine.governance_and_hooks.docs_freshness, 'VERIFIED_FRESH');
});

test('DIR-CRUD-01: Campus Intranet Directory supports full Add, Update, and Delete controls', () => {
  const core = createSeededNursingCollege();
  const created = upsertDirectoryEntry(core, COMMITTEE_CTX, {
    full_name: 'Dr. Avery Brooks',
    title: 'Dean of Workforce',
    department: 'Workforce',
    campus_id: 'MAIN',
    phone: 'x3200',
    email: 'workforce@zthr.edu',
  });
  assert.ok((getSpecializedOpsSnapshot(core).directory as Array<{ entry_id: string }>).some((d) => d.entry_id === created.entry_id));

  upsertDirectoryEntry(core, COMMITTEE_CTX, {
    entry_id: created.entry_id,
    full_name: 'Dr. Avery Brooks',
    title: 'VP of Workforce',
    department: 'Workforce',
    campus_id: 'SAT-NORTH',
    phone: 'x3200',
    email: 'workforce@zthr.edu',
  });
  const del = deleteDirectoryEntry(core, COMMITTEE_CTX, created.entry_id);
  assert.equal(del.deleted, true);
});

test('UI-SYNTAX-01: Client-side script inside HTML parses cleanly with zero JS syntax errors', () => {
  const m = HTML.match(/<script>([\s\S]*)<\/script>/);
  assert.ok(m && m[1], 'Expected <script> block in HTML');
  // Throws SyntaxError if any unescaped quote or syntax bug exists
  new Function(m[1]);
});

test('LAUNCHPAD-01: College Front Door returns server-driven action inbox and 8 role cards', () => {
  const core = createSeededNursingCollege();
  const lp = getBannerWorkdayLaunchpad(core, 'stu:1001');
  assert.equal(lp.spine.student.student_id, 'stu:1001');
  assert.ok(lp.action_inbox.length >= 1);
  assert.equal(lp.cards.length, 8);
});

test('UI-BRAND-01: UI HTML and rendered manifests contain zero competitive or external product names', () => {
  const forbidden = /\b(Banner|Workday|Colleague|PeopleSoft|Anthology|Jenzabar|Canvas|D2L|Blackboard|Brightspace|BoardDocs|Procare|axiUm|Mindbody|Phorest|Neoserra|Tessitura|AudienceView|Mark43|NextRequest|25Live|LACES|Asana|SSP)\b/i;
  const m = HTML.match(forbidden);
  assert.equal(m, null, `Found forbidden product name in UI HTML: ${m?.[0]}`);
  for (const f of ['TOP_250_INTENT_MANIFEST.json', 'UNCOVERED_500_MANIFEST.json']) {
    const raw = readFileSync(new URL(`../intent/${f}`, import.meta.url), 'utf8');
    const hit = raw.match(forbidden);
    assert.equal(hit, null, `Found forbidden product name in ${f}: ${hit?.[0]}`);
  }
});
