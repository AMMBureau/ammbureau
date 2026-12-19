import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const model = await readFile(new URL('../server/models/Member.ts', import.meta.url), 'utf8');
const privacy = await readFile(new URL('../server/memberPrivacy.mjs', import.meta.url), 'utf8');
const validation = await readFile(new URL('../server/validation.ts', import.meta.url), 'utf8');

const fields = ['age', 'gender', 'country', 'region', 'language', 'bio', 'deenValues', 'marriageGoals'];

test('member model stores an explicit default-deny visibility flag for every discoverable field', () => {
  for (const field of fields) {
    assert.match(model, new RegExp('\\b' + field + ':\\s*\\{\\s*type:\\s*Boolean,\\s*default:\\s*false'));
    assert.match(validation, new RegExp('\\b' + field + ':z\\.boolean\\(\\)\\.optional\\(\\)'));
    assert.ok(privacy.includes("'" + field + "'"), 'privacy projection must account for ' + field);
  }
});

test('private profile and internal moderation fields are not part of the discovery projection allowlist', () => {
  for (const field of ['familyBackground', 'preferences', 'verificationStatus', 'waliStatus', 'chapterId', 'photoConsent']) {
    assert.doesNotMatch(privacy, new RegExp('\\b' + field + '\\b'));
  }
});
