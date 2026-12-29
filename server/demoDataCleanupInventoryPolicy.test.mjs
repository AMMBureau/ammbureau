import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEMO_CLEANUP_MODEL_INVENTORY,
  evaluateDemoCleanupTarget,
  buildDemoCleanupPreviewPlan,
  computeDemoCleanupPlanFingerprint,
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


const demoRecord = (id, overrides = {}) => ({
  id, tenantId: 'tenant-1', demoBatchId: 'batch-1', isDemoData: true, ...overrides,
});

test('builds a deterministic side-effect-free preview across destructive and retained lifecycle classes', () => {
  const plan = buildDemoCleanupPreviewPlan({
    expectedTenantId: 'tenant-1',
    expectedBatchId: 'batch-1',
    records: [
      { model: 'Member', record: demoRecord('member-2') },
      { model: 'ModerationEvidence', record: demoRecord('evidence-1') },
      { model: 'AuthToken', record: demoRecord('token-1') },
      { model: 'AuditLog', record: demoRecord('audit-1') },
      { model: 'NotificationOutbox', record: demoRecord('outbox-1') },
    ],
  });
  assert.equal(plan.mode, 'preview_only');
  assert.equal(plan.sideEffects, false);
  assert.equal(plan.executable, false);
  assert.equal(plan.coverage, 'caller_supplied_record_snapshot_only');
  assert.equal(plan.externalEvidenceInventoryRequired, true);
  assert.equal(plan.durableCleanupReceiptRequired, true);
  assert.equal(plan.suppliedRecordCount, 5);
  assert.deepEqual(plan.actionCounts, {
    'delete-demo-owned': 1,
    'delete-evidence-before-metadata': 1,
    'revoke-demo-owned': 1,
    'retain-governance': 1,
    'cancel-demo-owned': 1,
  });
  assert.deepEqual(plan.targets.map(item => [item.model, item.recordId]), [
    ['AuditLog', 'audit-1'],
    ['AuthToken', 'token-1'],
    ['Member', 'member-2'],
    ['ModerationEvidence', 'evidence-1'],
    ['NotificationOutbox', 'outbox-1'],
  ]);
  assert.equal(Object.isFrozen(plan), true);
  assert.equal(Object.isFrozen(plan.targets), true);
});

test('rejects unknown, duplicate, non-demo, cross-tenant and cross-batch preview targets', () => {
  const base = { expectedTenantId: 'tenant-1', expectedBatchId: 'batch-1' };
  assert.throws(() => buildDemoCleanupPreviewPlan({
    ...base, records: [{ model: 'UnknownModel', record: demoRecord('x') }],
  }), /MODEL_UNREGISTERED/);
  assert.throws(() => buildDemoCleanupPreviewPlan({
    ...base, records: [
      { model: 'Member', record: demoRecord('same') },
      { model: 'Member', record: demoRecord('same') },
    ],
  }), /DUPLICATE_TARGET/);
  assert.throws(() => buildDemoCleanupPreviewPlan({
    ...base, records: [{ model: 'Member', record: demoRecord('real', { isDemoData: false }) }],
  }), /PROVENANCE_REQUIRED/);
  assert.throws(() => buildDemoCleanupPreviewPlan({
    ...base, records: [{ model: 'Member', record: demoRecord('foreign', { tenantId: 'tenant-2' }) }],
  }), /TENANT_MISMATCH/);
  assert.throws(() => buildDemoCleanupPreviewPlan({
    ...base, records: [{ model: 'Member', record: demoRecord('other-batch', { demoBatchId: 'batch-2' }) }],
  }), /BATCH_MISMATCH/);
});

test('rejects hostile, sparse, accessor and unexpected preview input without executing getters', () => {
  const sparse = [];
  sparse.length = 1;
  assert.throws(() => buildDemoCleanupPreviewPlan({
    expectedTenantId: 'tenant-1', expectedBatchId: 'batch-1', records: sparse,
  }), /RECORDS_INVALID/);
  const record = demoRecord('accessor');
  Object.defineProperty(record, 'tenantId', { enumerable: true, get() {
    throw new Error('must not execute');
  } });
  assert.throws(() => buildDemoCleanupPreviewPlan({
    expectedTenantId: 'tenant-1', expectedBatchId: 'batch-1',
    records: [{ model: 'Member', record }],
  }), /PREVIEW_RECORD_INVALID/);
  const hostile = new Proxy({}, { ownKeys() { throw new Error('hostile'); } });
  assert.throws(() => buildDemoCleanupPreviewPlan(hostile), /PREVIEW_REQUEST_INVALID/);
  assert.throws(() => buildDemoCleanupPreviewPlan({
    expectedTenantId: 'tenant-1', expectedBatchId: 'batch-1', records: [], extra: true,
  }), /PREVIEW_REQUEST_INVALID/);
});

test('preview plan carries a deterministic tenant/batch/target-bound fingerprint', () => {
  const plan = buildDemoCleanupPreviewPlan({
    expectedTenantId: 'tenant-1',
    expectedBatchId: 'batch-1',
    records: [
      { model: 'Member', record: demoRecord('member-2') },
      { model: 'AuthToken', record: demoRecord('token-1') },
    ],
  });
  assert.match(plan.planFingerprint, /^[a-f0-9]{64}$/);
  assert.equal(plan.planFingerprint, computeDemoCleanupPlanFingerprint({
    tenantId: plan.tenantId, batchId: plan.demoBatchId, targets: plan.targets,
  }));
  assert.notEqual(plan.planFingerprint, computeDemoCleanupPlanFingerprint({
    tenantId: 'tenant-2', batchId: plan.demoBatchId, targets: plan.targets,
  }));
  assert.notEqual(plan.planFingerprint, computeDemoCleanupPlanFingerprint({
    tenantId: plan.tenantId, batchId: 'batch-2', targets: plan.targets,
  }));
  assert.throws(() => computeDemoCleanupPlanFingerprint({
    tenantId: plan.tenantId, batchId: plan.demoBatchId,
    targets: [...plan.targets, plan.targets[0]],
  }), /DUPLICATE_TARGET/);
});

test('empty no-op preview snapshots still receive a deterministic plan fingerprint', () => {
  const plan = buildDemoCleanupPreviewPlan({
    expectedTenantId: 'tenant-1',
    expectedBatchId: 'empty-batch',
    records: [],
  });
  assert.equal(plan.suppliedRecordCount, 0);
  assert.match(plan.planFingerprint, /^[a-f0-9]{64}$/);
  assert.equal(plan.planFingerprint, computeDemoCleanupPlanFingerprint({
    tenantId: 'tenant-1', batchId: 'empty-batch', targets: [],
  }));
});
