import assert from 'node:assert/strict';
import test from 'node:test';
import { PERSONAS_100, PRODUCT_GUIDE, reprocessFactoryLayoutFromPersonas } from '../src/personas_100.ts';
import { HTML } from '../src/ui.ts';

test('PERSONAS-100-01: 100 cohesive personas (30/30/40) with >=3 actions, Product Guide & clean public nav', () => {
  assert.equal(PERSONAS_100.length, 100);
  const students = PERSONAS_100.filter((p) => p.category === 'student');
  const faculty = PERSONAS_100.filter((p) => p.category === 'faculty');
  const staff = PERSONAS_100.filter((p) => p.category === 'staff_admin_stakeholder');
  assert.equal(students.length, 30);
  assert.equal(faculty.length, 30);
  assert.equal(staff.length, 40);

  const ids = new Set<string>();
  for (const p of PERSONAS_100) {
    assert.ok(!ids.has(p.persona_id), `Duplicate persona_id ${p.persona_id}`);
    ids.add(p.persona_id);
    assert.ok(p.name.length > 2 && p.identity.length > 5 && p.backstory.length > 10);
    assert.ok(p.goals.length >= 2 && p.barriers.length >= 1);
    assert.ok(Object.keys(p.active_college_state).length >= 2);
    assert.ok(p.actions_to_complete.length >= 3, `${p.persona_id} must have >= 3 actions`);
    assert.ok(p.information_needed.length >= 2);
    assert.ok(p.intent_definition.length > 10 && p.required_blocks.length >= 2);
  }

  const reprocess = reprocessFactoryLayoutFromPersonas(PERSONAS_100);
  assert.equal(reprocess.total_personas, 100);
  assert.equal(reprocess.recommended_workspaces.length, 5);

  assert.ok(PRODUCT_GUIDE.what_it_does.length >= 4);
  assert.ok(PRODUCT_GUIDE.what_it_does_not_do.length >= 4);
  assert.ok(PRODUCT_GUIDE.controls.length >= 4);
  assert.ok(PRODUCT_GUIDE.factory_intents_to_register.length >= 2);

  // Public navigation must NOT expose internal feature-matrix sausage making
  assert.equal(HTML.includes('250-Feature SIS Intent Matrix'), false);
  assert.equal(HTML.includes('10-Area 500-Feature Catalog'), false);
  assert.equal(HTML.includes('Platform Guide &amp; Controls'), true);
});
