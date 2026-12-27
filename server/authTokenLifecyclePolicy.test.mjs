import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assertAuthTokenConsumeQuery,
  assertAuthTokenDocumentSaveAllowed,
  assertAuthTokenQueryOperationAllowed,
} from './authTokenLifecyclePolicy.mjs';

const validFilter = () => ({ _id: 'token-record-id', consumedAt: null, tenantId: 'tenant-id' });
const validUpdate = () => ({ $set: { consumedAt: new Date('2026-12-27T00:00:00.000Z'), updatedAt: new Date('2026-12-27T00:00:00.000Z') } });

test('allows only atomic one-time consumption scoped by id, unconsumed state and tenant', () => {
  assert.equal(assertAuthTokenConsumeQuery(validFilter(), validUpdate()), true);
});

test('rejects selectors without token id, null consumed state or tenant scope', () => {
  for (const filter of [
    { consumedAt: null, tenantId: 'tenant-id' },
    { _id: 'token-record-id', tenantId: 'tenant-id' },
    { _id: 'token-record-id', consumedAt: new Date(), tenantId: 'tenant-id' },
    { _id: 'token-record-id', consumedAt: null },
    { _id: 'token-record-id', consumedAt: null, tenantId: 'tenant-id', purpose: 'password_reset' },
  ]) assert.throws(() => assertAuthTokenConsumeQuery(filter, validUpdate()), /AUTH_TOKEN_CONSUME_SELECTOR_INVALID/);
});

test('rejects changes to token identity, expiry, purpose and every update except consumedAt', () => {
  for (const update of [
    { $set: { tokenHash: 'replacement', consumedAt: new Date() } },
    { $set: { purpose: 'password_reset', consumedAt: new Date() } },
    { $set: { expiresAt: new Date(), consumedAt: new Date() } },
    { $unset: { consumedAt: 1 } },
    { $inc: { attempts: 1 } },
    { $set: { consumedAt: null } },
    { $set: { consumedAt: '2026-12-27T00:00:00Z' } },
    { $set: { consumedAt: new Date(), accountId: 'another-account' } },
  ]) assert.throws(() => assertAuthTokenConsumeQuery(validFilter(), update), /AUTH_TOKEN_UPDATE_FORBIDDEN/);
});

test('rejects inherited, accessor-backed, symbol-keyed, cyclic and hostile proxy inputs without invoking getters', () => {
  let calls = 0;
  const accessor = {};
  Object.defineProperty(accessor, '_id', { enumerable: true, get() { calls += 1; return 'id'; } });
  assert.throws(() => assertAuthTokenConsumeQuery(accessor, validUpdate()), /AUTH_TOKEN_FILTER_INVALID/);
  assert.equal(calls, 0);

  const symbolFilter = validFilter();
  symbolFilter[Symbol('extra')] = true;
  assert.throws(() => assertAuthTokenConsumeQuery(symbolFilter, validUpdate()), /AUTH_TOKEN_FILTER_INVALID/);

  const cyclic = {};
  cyclic.self = cyclic;
  assert.throws(() => assertAuthTokenConsumeQuery(cyclic, validUpdate()), /AUTH_TOKEN_(FILTER|CONSUME_SELECTOR)_INVALID/);

  const hostile = new Proxy(validFilter(), { ownKeys() { throw new Error('trap'); } });
  assert.throws(() => assertAuthTokenConsumeQuery(hostile, validUpdate()), /AUTH_TOKEN_FILTER_INVALID/);
});

test('only new token documents may be saved; existing token changes require atomic consume', () => {
  assert.equal(assertAuthTokenDocumentSaveAllowed(true), true);
  assert.throws(() => assertAuthTokenDocumentSaveAllowed(false), /AUTH_TOKEN_EXISTING_DOCUMENT_SAVE_FORBIDDEN/);
});

test('only updateOne and findOneAndUpdate are allowed query mutation operations', () => {
  assert.equal(assertAuthTokenQueryOperationAllowed('updateOne'), true);
  assert.equal(assertAuthTokenQueryOperationAllowed('findOneAndUpdate'), true);
  for (const operation of ['update', 'updateMany', 'replaceOne', 'findOneAndReplace', 'deleteOne', 'deleteMany']) {
    assert.throws(() => assertAuthTokenQueryOperationAllowed(operation), /AUTH_TOKEN_QUERY_OPERATION_FORBIDDEN/);
  }
});

test('AuthToken model wires lifecycle middleware after tenant isolation and before compilation', async () => {
  const { readFile } = await import('node:fs/promises');
  const source = await readFile(new URL('./models/AuthToken.ts', import.meta.url), 'utf8');
  assert.match(source, /import \{ assertAuthTokenConsumeQuery, assertAuthTokenDocumentSaveAllowed \} from '\.\.\/authTokenLifecyclePolicy\.mjs';/);
  assert.match(source, /AuthTokenSchema\.pre\('save', function \(\) \{\s*assertAuthTokenDocumentSaveAllowed\(this\.isNew\);/);
  assert.match(source, /for \(const operation of \['updateOne', 'findOneAndUpdate'\] as const\)/);
  assert.match(source, /assertAuthTokenConsumeQuery\(this\.getFilter\(\), this\.getUpdate\(\)\)/);
  assert.match(source, /for \(const operation of \['update', 'updateMany', 'replaceOne', 'findOneAndReplace'\] as const\)/);
  assert.ok(source.indexOf('AuthTokenSchema.plugin(tenantIsolationPlugin)') < source.indexOf("AuthTokenSchema.pre('save'"));
  assert.ok(source.indexOf("AuthTokenSchema.pre('save'") < source.indexOf("mongoose.model('AuthToken'"));
});
