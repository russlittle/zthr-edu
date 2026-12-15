import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

test('INTENT-01: All 16 Community College Personas, Commercial Tool Mappings, Outcomes, Needs & Registered Intents match Requirements Spec', () => {
  const personasDoc = JSON.parse(readFileSync(new URL('../intent/PERSONAS_AND_INTENTS.json', import.meta.url), 'utf8')) as {
    schema: string;
    personas: Array<{
      persona_id: string;
      name: string;
      replaces_tools: string[];
      daily_friction: string;
      outcomes: string[];
      hard_needs: string[];
      registered_intent: {
        intent_id: string;
        invariants: string[];
        failure_modes_blocked: string[];
      };
    }>;
  };
  const reqSpec = JSON.parse(readFileSync(new URL('../intent/REQUIREMENTS_SPEC.json', import.meta.url), 'utf8')) as {
    factory_coupling: { registered_persona_intents: string[] };
  };

  assert.equal(personasDoc.schema, 'zthr.intent.personas/1');
  assert.equal(personasDoc.personas.length, 16);

  const seenPersonaIds = new Set<string>();
  const seenIntentIds = new Set<string>();

  for (const p of personasDoc.personas) {
    assert.ok(p.persona_id.startsWith('persona:'), `Invalid persona_id: ${p.persona_id}`);
    assert.ok(!seenPersonaIds.has(p.persona_id), `Duplicate persona_id: ${p.persona_id}`);
    seenPersonaIds.add(p.persona_id);

    assert.ok(p.replaces_tools.length >= 2, `${p.persona_id} must list commercial tools replaced`);
    assert.ok(p.daily_friction.length > 20, `${p.persona_id} missing daily friction`);
    assert.ok(p.outcomes.length >= 2, `${p.persona_id} must define >=2 measurable outcomes`);
    assert.ok(p.hard_needs.length >= 2, `${p.persona_id} must define >=2 hard needs`);

    const intentId = p.registered_intent.intent_id;
    assert.ok(intentId.startsWith('root:intent:zthr-edu:'), `Invalid intent_id: ${intentId}`);
    assert.ok(!seenIntentIds.has(intentId), `Duplicate intent_id: ${intentId}`);
    seenIntentIds.add(intentId);

    assert.ok(p.registered_intent.invariants.length >= 2, `${intentId} must define >=2 invariants`);
    assert.ok(p.registered_intent.failure_modes_blocked.length >= 2, `${intentId} must list failure modes blocked`);
  }

  assert.deepEqual(
    [...seenIntentIds].sort(),
    [...reqSpec.factory_coupling.registered_persona_intents].sort(),
    'REQUIREMENTS_SPEC.json registered_persona_intents must match PERSONAS_AND_INTENTS.json 1:1',
  );
});
