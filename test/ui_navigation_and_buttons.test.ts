import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { ZthrEduCore } from '../src/core.ts';
import { getBannerWorkdayLaunchpad } from '../src/spine.ts';
import { HTML } from '../src/ui.ts';

test('UI-NAV-01: Clean business-function navigation, contextual student bar, no silly Launchpad/Front Door & 100% button wiring', () => {
  const html = HTML;
  const uiSrc = readFileSync(join(import.meta.dirname, '..', 'src', 'ui.ts'), 'utf8');
  const srvSrc = readFileSync(join(import.meta.dirname, '..', 'src', 'server.ts'), 'utf8');

  // 1. No "College Launchpad" or "Front Door" on the UI surface
  assert.equal(/College Launchpad|Front Door/i.test(html), false, 'UI should not contain College Launchpad or Front Door');

  // 2. Global header must NOT pin #stu-picker
  const headerMatch = /<header class="app-bar">[\s\S]*?<\/header>/.exec(html);
  assert.ok(headerMatch);
  assert.equal(headerMatch[0].includes('stu-picker'), false, 'Global header must not hardcode student selector');

  // 3. All btn-* IDs have matching bid === handlers
  const htmlBtns = [...new Set([...uiSrc.matchAll(/id="(btn-[^"]+)"/g)].map((m) => m[1]))];
  const handled = new Set([...uiSrc.matchAll(/bid === '(btn-[^']+)'/g)].map((m) => m[1]));
  const missingBtns = htmlBtns.filter((b) => !handled.has(b));
  assert.deepEqual(missingBtns, [], `Unhandled btn-* IDs: ${missingBtns.join(', ')}`);

  // 4. All UI api('/api/...') paths exist in server.ts
  const uiUrls = [...new Set([...uiSrc.matchAll(/api\('([^'?]+)/g)].map((m) => m[1]))];
  const srvRoutes = new Set([...srvSrc.matchAll(/url\.pathname === '([^']+)'/g)].map((m) => m[1]));
  const missingRoutes = uiUrls.filter((u) => !srvRoutes.has(u));
  assert.deepEqual(missingRoutes, [], `Missing server routes: ${missingRoutes.join(', ')}`);

  // 5. All launchpad go: targets resolve cleanly
  const core = new ZthrEduCore(':memory:');
  const lp = getBannerWorkdayLaunchpad(core, 'stu:1001');
  for (const item of [...lp.action_inbox, ...lp.cards]) {
    const [a, p] = item.go.split(':');
    assert.ok(uiSrc.includes(`${a}: {`), `Missing app tab ${a} for go=${item.go}`);
    assert.ok(uiSrc.includes(`['${p}'`), `Missing page ${p} for go=${item.go}`);
  }
  core.gov.close();
});
