import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');

test('global operation feedback is announced to assistive technology', () => {
  assert.match(app, /\{msg&&<div role="status" aria-live="polite" className=\{\x60notice/);
});

test('chapter directory empty state distinguishes administrators from members', () => {
  assert.match(app, /!chapters\\.length&&<p className="empty-state">\\{\\['admin','master_admin'\\]\\.includes\\(role\\)\\?/);
  assert.match(app, /Use the Master Admin Console chapter form to create the first regional chapter/);
  assert.match(app, /No regional chapters have been published for this tenant yet/);
});

test('chapter creation remains in the guarded MAC workflow', () => {
  assert.match(app, /\\['admin','master_admin'\\]\\.includes\\(role\\)&&<form className="event-create" onSubmit=\\{createChapter\\}/);
  assert.match(app, /api\\('\/admin\/chapters',\\{method:'POST'/);
});
