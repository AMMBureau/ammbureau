import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { DEMO_CLEANUP_MODEL_INVENTORY, evaluateDemoCleanupTarget } from '../server/demoDataCleanupInventoryPolicy.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const expectedModels = (await readdir(resolve(root, 'server/models'))).filter(name => name.endsWith('.ts')).map(name => name.slice(0, -3)).sort();
const registeredModels = DEMO_CLEANUP_MODEL_INVENTORY.map(entry => entry.model).sort();

test('every canonical Mongoose model has an explicit demo-cleanup disposition', () => {
  assert.deepEqual(registeredModels, expectedModels);
});
test('inventory has unique model names and explicit rationales', () => {
  assert.equal(new Set(registeredModels).size, registeredModels.length);
  for (const entry of DEMO_CLEANUP_MODEL_INVENTORY) {
    assert.ok(entry.rationale.length > 20);
    assert.ok(['delete-demo-owned', 'delete-evidence-before-metadata', 'revoke-demo-owned', 'cancel-demo-owned', 'retain-governance', 'never-delete'].includes(entry.action));
  }
});
test('unknown models fail closed', () => {
  assert.deepEqual(evaluateDemoCleanupTarget({ model: 'FutureModel', record: {} }), { allowed: false, code: 'DEMO_CLEANUP_MODEL_UNREGISTERED' });
});
test('cleanup requires explicit demo provenance and exact tenant and batch scope', () => {
  const record = { isDemoData: true, tenantId: 'tenant-a', demoBatchId: 'batch-7' };
  assert.equal(evaluateDemoCleanupTarget({ model: 'Member', record, expectedTenantId: 'tenant-a', expectedBatchId: 'batch-7' }).allowed, true);
  assert.equal(evaluateDemoCleanupTarget({ model: 'Member', record: { ...record, isDemoData: false }, expectedTenantId: 'tenant-a', expectedBatchId: 'batch-7' }).code, 'DEMO_CLEANUP_PROVENANCE_REQUIRED');
  assert.equal(evaluateDemoCleanupTarget({ model: 'Member', record, expectedTenantId: 'tenant-b', expectedBatchId: 'batch-7' }).code, 'DEMO_CLEANUP_TENANT_MISMATCH');
  assert.equal(evaluateDemoCleanupTarget({ model: 'Member', record, expectedTenantId: 'tenant-a', expectedBatchId: 'batch-8' }).code, 'DEMO_CLEANUP_BATCH_MISMATCH');
});
test('governance, tenant, token, and outbox records are not deleted by generic demo cleanup', () => {
  for (const model of ['AuditLog', 'ConsentRecord', 'DataRightsRequest', 'ErasureLegalHold', 'ErasurePlan', 'ErasureReceipt', 'FmpContributionRecord', 'FmpContributionReconciliationDecision', 'ModerationAppeal', 'ModerationCase', 'Report', 'Tenant', 'VerificationCase', 'AuthToken', 'Account', 'NotificationOutbox']) {
    const result = evaluateDemoCleanupTarget({ model, record: { isDemoData: true, tenantId: 'tenant-a', demoBatchId: 'batch-7' }, expectedTenantId: 'tenant-a', expectedBatchId: 'batch-7' });
    assert.equal(result.allowed, false, model);
  }
});
test('evidence cleanup is explicitly ordered before metadata removal', () => {
  const result = evaluateDemoCleanupTarget({ model: 'ModerationEvidence', record: { isDemoData: true, tenantId: 'tenant-a', demoBatchId: 'batch-7' }, expectedTenantId: 'tenant-a', expectedBatchId: 'batch-7' });
  assert.equal(result.allowed, true);
  assert.equal(result.action, 'delete-evidence-before-metadata');
});

test('cleanup provenance reads only own enumerable data properties and never invokes getters', () => {
  let getterCalls = 0;
  const record = { isDemoData: true, tenantId: 'tenant-a', demoBatchId: 'batch-7' };
  Object.defineProperty(record, 'tenantId', { enumerable: true, get() { getterCalls += 1; return 'tenant-a'; } });
  assert.deepEqual(evaluateDemoCleanupTarget({ model: 'Member', record, expectedTenantId: 'tenant-a', expectedBatchId: 'batch-7' }), { allowed: false, code: 'DEMO_CLEANUP_RECORD_INVALID' });
  assert.equal(getterCalls, 0);
});

test('cleanup rejects inherited, class-instance, symbol and hidden record properties', () => {
  const inherited = Object.assign(Object.create({ tenantId: 'tenant-a' }), { isDemoData: true, demoBatchId: 'batch-7' });
  const classRecord = new (class Record { constructor() { this.isDemoData = true; this.tenantId = 'tenant-a'; this.demoBatchId = 'batch-7'; } })();
  const symbolRecord = { isDemoData: true, tenantId: 'tenant-a', demoBatchId: 'batch-7' };
  symbolRecord[Symbol('extra')] = true;
  const hiddenRecord = { isDemoData: true, tenantId: 'tenant-a', demoBatchId: 'batch-7' };
  Object.defineProperty(hiddenRecord, 'hidden', { value: true, enumerable: false });
  for (const record of [inherited, classRecord, symbolRecord, hiddenRecord]) {
    assert.equal(evaluateDemoCleanupTarget({ model: 'Member', record, expectedTenantId: 'tenant-a', expectedBatchId: 'batch-7' }).code, 'DEMO_CLEANUP_RECORD_INVALID');
  }
});

test('cleanup normalizes hostile and revoked request and record proxies to fail-closed results', () => {
  const valid = { isDemoData: true, tenantId: 'tenant-a', demoBatchId: 'batch-7' };
  const expected = { allowed: false, code: 'DEMO_CLEANUP_REQUEST_INVALID' };
  for (const trap of ['getPrototypeOf', 'ownKeys', 'getOwnPropertyDescriptor']) {
    const request = new Proxy({ model: 'Member', record: valid, expectedTenantId: 'tenant-a', expectedBatchId: 'batch-7' }, { [trap]() { throw new Error('hostile request reflection'); } });
    assert.deepEqual(evaluateDemoCleanupTarget(request), expected);
  }
  const revokedRequest = Proxy.revocable({ model: 'Member', record: valid }, {});
  revokedRequest.revoke();
  assert.deepEqual(evaluateDemoCleanupTarget(revokedRequest.proxy), expected);
  for (const trap of ['getPrototypeOf', 'ownKeys', 'getOwnPropertyDescriptor']) {
    const record = new Proxy(valid, { [trap]() { throw new Error('hostile record reflection'); } });
    assert.deepEqual(evaluateDemoCleanupTarget({ model: 'Member', record, expectedTenantId: 'tenant-a', expectedBatchId: 'batch-7' }), { allowed: false, code: 'DEMO_CLEANUP_RECORD_INVALID' });
  }
  const revokedRecord = Proxy.revocable(valid, {});
  revokedRecord.revoke();
  assert.deepEqual(evaluateDemoCleanupTarget({ model: 'Member', record: revokedRecord.proxy, expectedTenantId: 'tenant-a', expectedBatchId: 'batch-7' }), { allowed: false, code: 'DEMO_CLEANUP_RECORD_INVALID' });
});

test('cleanup request rejects unknown and accessor-backed fields without reading accessors', () => {
  let getterCalls = 0;
  assert.equal(evaluateDemoCleanupTarget({ model: 'Member', record: {}, expectedTenantId: 'tenant-a', expectedBatchId: 'batch-7', elevated: true }).code, 'DEMO_CLEANUP_REQUEST_INVALID');
  const accessor = { model: 'Member', record: {}, expectedTenantId: 'tenant-a', expectedBatchId: 'batch-7' };
  Object.defineProperty(accessor, 'model', { enumerable: true, get() { getterCalls += 1; return 'Member'; } });
  assert.equal(evaluateDemoCleanupTarget(accessor).code, 'DEMO_CLEANUP_REQUEST_INVALID');
  assert.equal(getterCalls, 0);
});
