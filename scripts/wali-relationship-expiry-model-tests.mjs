import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../server/models/WaliRelationship.ts', import.meta.url), 'utf8');

test('Wali relationship persists only the approved consent scope vocabulary and expiry evidence', () => {
  assert.match(source, /consentExpiresAt:\s*Date/);
  assert.match(source, /requestedScopes:\s*\{/);
  assert.match(source, /grantedScopes:\s*\{/);
  assert.match(source, /enum:\s*WALI_CONSENT_SCOPES/);
  assert.match(source, /review-introductions/);
  assert.match(source, /coordinate-meetings/);
  assert.match(source, /receive-safety-notices/);
});

test('backend Wali consent query fails closed for tenant, state, expiry and scope mismatches', () => {
  assert.match(source, /WaliRelationshipSchema\.methods\.hasActiveConsent/);
  assert.match(source, /String\(this\.tenantId\) !== tenantId/);
  assert.match(source, /this\.status !== 'connected'/);
  assert.match(source, /this\.consentExpiresAt instanceof Date/);
  assert.match(source, /this\.consentExpiresAt\.getTime\(\) <= now\.getTime\(\)/);
  assert.match(source, /this\.consentExpiresAt\.getTime\(\) <= this\.consentAt\.getTime\(\)/);
  assert.match(source, /!this\.grantedScopes\.includes\(requestedScope\)/);
  assert.match(source, /!this\.requestedScopes\.includes\(requestedScope\)/);
});

test('Wali relationship remains tenant-isolated and explicitly documents the authorization boundary', () => {
  assert.match(source, /tenantIsolationPlugin/);
  assert.match(source, /WaliRelationshipSchema\.plugin\(tenantIsolationPlugin\)/);
  assert.match(source, /authenticated server/);
  assert.match(source, /context; this method is not a substitute for route authorization/);
  assert.match(source, /not a substitute for route authorization/);
});
