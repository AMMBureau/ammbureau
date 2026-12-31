import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('./models/DeveloperOAuthTokenCredential.ts', import.meta.url), 'utf8');

test('OAuth credentials persist only tenant-bound hashes and bounded grant metadata', () => {
  assert.match(source, /tenantIsolationPlugin/);
  assert.match(source, /tokenHash:.*match: \/\^\[a-f0-9\]\{64\}\$/);
  assert.match(source, /tenantId: 1, tokenHash: 1/);
  assert.match(source, /unique: true, name: 'tenant_unique_developer_oauth_token_hash'/);
  assert.match(source, /familyId/);
  assert.match(source, /clientId/);
  assert.match(source, /tokenKind:.*enum: \['access', 'refresh'\]/);
  assert.match(source, /scopes:.*required: true, immutable: true/);
  assert.match(source, /expiresAtSeconds/);
  assert.doesNotMatch(source, /accessToken\s*:/);
  assert.doesNotMatch(source, /refreshToken\s*:/);
  assert.doesNotMatch(source, /rawToken\s*:/);
});

test('OAuth credential lifecycle metadata is internally consistent and replay evidence is retained', () => {
  assert.match(source, /this\.expiresAtSeconds <= this\.issuedAtSeconds/);
  assert.match(source, /Access tokens cannot be consumed or rotated/);
  assert.match(source, /A consumed refresh credential must be consumed or subsequently revoked/);
  assert.match(source, /A revoked OAuth credential must have revoked status/);
  assert.match(source, /do not add a TTL index/);
  assert.doesNotMatch(source, /expireAfterSeconds/);
});

test('OAuth credential updates and deletion require explicit controlled CAS methods', () => {
  for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate',
    'replaceOne', 'findOneAndReplace', 'deleteOne', 'deleteMany',
    'findOneAndDelete', 'findOneAndRemove', 'insertMany']) {
    assert.ok(source.includes("'" + operation + "'"), 'missing lifecycle guard for ' + operation);
  }
  assert.match(source, /OAUTH_TOKEN_CREDENTIAL_LIFECYCLE_REQUIRES_CONTROLLED_CAS/);
  assert.match(source, /OAUTH_TOKEN_CREDENTIAL_DELETE_FORBIDDEN/);
  assert.match(source, /DeveloperOAuthTokenCredentialSchema\.static\('bulkWrite'/);
});

test('refresh rotation and family revocation use tenant-scoped session-bound compare-and-set primitives', () => {
  assert.match(source, /DeveloperOAuthTokenCredentialSchema\.static\('consumeOneTime'/);
  assert.match(source, /DeveloperOAuthTokenCredentialSchema\.static\('revokeFamily'/);
  assert.match(source, /currentTenant\(\)/);
  assert.match(source, /this\.collection\.findOneAndUpdate/);
  assert.match(source, /this\.collection\.find\(/);
  assert.match(source, /this\.collection\.updateOne/);
  assert.match(source, /const OAUTH_TOKEN_MUTATION_QUERY_MAX_TIME_MS = 10_000/);
  assert.match(source, /returnDocument: 'after', maxTimeMS: OAUTH_TOKEN_MUTATION_QUERY_MAX_TIME_MS/);
  assert.match(source, /session: args\.session, maxTimeMS: OAUTH_TOKEN_MUTATION_QUERY_MAX_TIME_MS/);
  assert.match(source, /expectedRotationCounter/);
  assert.match(source, /expectedVersion/);
  assert.match(source, /OAUTH_TOKEN_FAMILY_REVOCATION_CONFLICT/);
  assert.match(source, /const OAUTH_FAMILY_REVOCATION_QUERY_MAX_TIME_MS = OAUTH_TOKEN_MUTATION_QUERY_MAX_TIME_MS/);
  assert.match(source, /const MAX_OAUTH_FAMILY_CREDENTIALS = 100/);
  assert.match(source, /typeof query\.limit !== 'function'/);
  assert.match(source, /typeof query\.maxTimeMS !== 'function'/);
  assert.match(source, /query\.limit\(MAX_OAUTH_FAMILY_CREDENTIALS \+ 1\)/);
  assert.match(source, /boundedQuery\.maxTimeMS\(OAUTH_FAMILY_REVOCATION_QUERY_MAX_TIME_MS\)\.toArray\(\)/);
  assert.match(source, /rows\.length > MAX_OAUTH_FAMILY_CREDENTIALS/);
  assert.match(source, /OAUTH_TOKEN_FAMILY_QUERY_ADAPTER_INVALID/);
  assert.match(source, /updatedAt: new Date\(args\.nowSeconds \* 1000\)/);
  assert.match(source, /consumedAtSeconds: null/);
  assert.match(source, /revokedAtSeconds: null/);
});
