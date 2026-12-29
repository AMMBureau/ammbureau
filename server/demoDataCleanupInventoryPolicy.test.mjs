import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEMO_CLEANUP_MODEL_INVENTORY,
  evaluateDemoCleanupTarget,
} from './demoDataCleanupInventoryPolicy.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));

test('demo cleanup inventory covers every persisted model schema exactly once', () => {
  const modelDirectory = path.join(root, 'models');
  const schemaModels = fs.readdirSync(modelDirectory)
    .filter((name) => name.endsWith('.ts'))
    .map((name) => name.slice(0, -3))
    .sort();
  const inventoryModels = DEMO_CLEANUP_MODEL_INVENTORY.map((entry) => entry.model);
  assert.equal(new Set(inventoryModels).size, inventoryModels.length, 'inventory model names must be unique');
  assert.deepEqual([...inventoryModels].sort(), schemaModels);
});

test('every cleanup inventory action has an explicit supported lifecycle classification', () => {
  const actions = new Set([
    'revoke-demo-owned',
    'delete-demo-owned',
    'retain-governance',
    'delete-evidence-before-metadata',
    'cancel-demo-owned',
    'never-delete',
  ]);
  for (const entry of DEMO_CLEANUP_MODEL_INVENTORY) {
    assert.ok(actions.has(entry.action), entry.model + ' has an unrecognized cleanup action');
    assert.equal(typeof entry.rationale, 'string');
    assert.ok(entry.rationale.trim().length > 0, entry.model + ' requires a rationale');
  }
});

test('cleanup target requires exact demo provenance, tenant and batch scope', () => {
  const record = { isDemoData: true, demoBatchId: 'batch-1', tenantId: 'tenant-1' };
  assert.deepEqual(evaluateDemoCleanupTarget({
    model: 'Member', record, expectedTenantId: 'tenant-1', expectedBatchId: 'batch-1',
  }), {
    allowed: true, action: 'delete-demo-owned', model: 'Member',
    tenantId: 'tenant-1', demoBatchId: 'batch-1',
  });
  assert.equal(evaluateDemoCleanupTarget({
    model: 'Member', record, expectedTenantId: 'tenant-2', expectedBatchId: 'batch-1',
  }).code, 'DEMO_CLEANUP_TENANT_MISMATCH');
  assert.equal(evaluateDemoCleanupTarget({
    model: 'Member', record, expectedTenantId: 'tenant-1', expectedBatchId: 'batch-2',
  }).code, 'DEMO_CLEANUP_BATCH_MISMATCH');
  assert.equal(evaluateDemoCleanupTarget({
    model: 'Member', record: { ...record, isDemoData: false },
    expectedTenantId: 'tenant-1', expectedBatchId: 'batch-1',
  }).code, 'DEMO_CLEANUP_PROVENANCE_REQUIRED');
});

test('cleanup denies non-destructive lifecycle records and routes evidence through its ordered action', () => {
  const record = { isDemoData: true, demoBatchId: 'batch-1', tenantId: 'tenant-1' };
  for (const [model, action] of [
    ['AuditLog', 'retain-governance'],
    ['AuthToken', 'revoke-demo-owned'],
    ['NotificationOutbox', 'cancel-demo-owned'],
    ['Tenant', 'never-delete'],
  ]) {
    assert.equal(DEMO_CLEANUP_MODEL_INVENTORY.find((entry) => entry.model === model)?.action, action);
    assert.equal(evaluateDemoCleanupTarget({
      model, record, expectedTenantId: 'tenant-1', expectedBatchId: 'batch-1',
    }).code, 'DEMO_CLEANUP_ACTION_NOT_DESTRUCTIVE');
  }
  assert.deepEqual(evaluateDemoCleanupTarget({
    model: 'ModerationEvidence', record, expectedTenantId: 'tenant-1', expectedBatchId: 'batch-1',
  }), {
    allowed: true, action: 'delete-evidence-before-metadata', model: 'ModerationEvidence',
    tenantId: 'tenant-1', demoBatchId: 'batch-1',
  });
});

test('cleanup fails closed for accessor properties, hostile proxies and unregistered models', () => {
  const accessorRecord = { isDemoData: true, demoBatchId: 'batch-1', tenantId: 'tenant-1' };
  Object.defineProperty(accessorRecord, 'tenantId', {
    enumerable: true, get() { throw new Error('must not execute'); },
  });
  assert.equal(evaluateDemoCleanupTarget({
    model: 'Member', record: accessorRecord, expectedTenantId: 'tenant-1', expectedBatchId: 'batch-1',
  }).code, 'DEMO_CLEANUP_RECORD_INVALID');

  const hostile = new Proxy({}, { ownKeys() { throw new Error('hostile reflection'); } });
  assert.equal(evaluateDemoCleanupTarget(hostile).code, 'DEMO_CLEANUP_REQUEST_INVALID');
  assert.equal(evaluateDemoCleanupTarget({
    model: 'UnknownModel', record: {}, expectedTenantId: 'tenant-1', expectedBatchId: 'batch-1',
  }).code, 'DEMO_CLEANUP_MODEL_UNREGISTERED');
});
