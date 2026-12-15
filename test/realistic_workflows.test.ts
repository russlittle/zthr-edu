import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { test } from 'node:test';
import { createEduServer } from '../src/server.ts';

test('REAL-01: Live HTTP /api/student/holds, /api/registrar/gpa, /api/purchasing/match & /api/rings/twin', async () => {
  const srv = createEduServer(0);
  try {
    const port = (srv.address() as AddressInfo).port;
    const base = `http://127.0.0.1:${port}`;

    const holds = await fetch(`${base}/api/student/holds?student=stu:1001`).then((r) => r.json()) as {
      hold_count: number;
      holds: Array<{ code: string }>;
    };
    assert.ok(holds.hold_count >= 1);
    assert.ok(holds.holds.some((h) => h.code === 'HOLD_BURSAR_BAL'));

    const gpa = await fetch(`${base}/api/registrar/gpa`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        attempts: [
          { course_id: 'BIO-151', term: '2025FA', credits: 4, grade: 'D' },
          { course_id: 'BIO-151', term: '2026SP', credits: 4, grade: 'A', repeat_policy: 'use_highest' },
          { course_id: 'ENG-101', term: '2025FA', credits: 3, grade: 'B' },
        ],
      }),
    }).then((r) => r.json()) as { gpa: number; earned_credits: number };
    assert.ok(gpa.gpa > 3.5);
    assert.equal(gpa.earned_credits, 11);

    const badMatch = await fetch(`${base}/api/purchasing/match`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ po_id: 'po:t1', po_cents: 10000, received_cents: 10000, invoice_cents: 12000 }),
    }).then((r) => r.json()) as { paid: boolean };
    assert.equal(badMatch.paid, false);

    const goodMatch = await fetch(`${base}/api/purchasing/match`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ po_id: 'po:t1', po_cents: 10000, received_cents: 10000, invoice_cents: 10000 }),
    }).then((r) => r.json()) as { paid: boolean };
    assert.equal(goodMatch.paid, true);

    const twin = await fetch(`${base}/api/rings/twin`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ additional_evening_sim_sections: 4, seats_per_section: 12 }),
    }).then((r) => r.json()) as { projected_sim_seats: number; baseline_sim_seats: number };
    assert.equal(twin.projected_sim_seats, twin.baseline_sim_seats + 48);

    const html = await fetch(`${base}/`).then((r) => r.text());
    assert.ok(html.includes('Degree Audit & Transcript'));
    assert.ok(html.includes('Term Schedule & CRN Add/Drop'));
    assert.ok(!html.includes('Test Ghostwrite'));
    assert.ok(!html.includes('Test Canon Alignment'));
  } finally {
    srv.close();
  }
});
