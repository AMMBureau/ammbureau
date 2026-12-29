import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('./models/DemoCleanupReceipt.ts', import.meta.url), 'utf8');

test('demo cleanup receipt is tenant-scoped with unique idempotency and receipt identity', () => {
  assert.match(source, /DemoCleanupReceiptSchema\.plugin\(tenantIsolationPlugin\)/);
  assert.match(source, /tenantId: 1, idempotencyKey: 1.*unique: true/);
  assert.match(source, /tenantId: 1, receiptHash: 1.*unique: true/);
  assert.match(source, /tenantId: 1, batchId: 1, completedAt: -1/);
});

test('receipt schema persists only bounded redacted immutable evidence', () => {
  for (const field of ['receiptVersion', 'batchId', 'idempotencyKey', 'planFingerprint',
    'receiptHash', 'actorId', 'completedAt', 'outcomeCount', 'outcomes']) {
    assert.match(source, new RegExp(field + ':\\s*\\{[^}]*immutable:\\s*true'));
  }
  assert.match(source, /rawPayloadsIncluded:.*enum: \[false\]/);
  assert.match(source, /secretsIncluded:.*enum: \[false\]/);
  assert.match(source, /appendOnly:.*enum: \[true\]/);
  assert.match(source, /maxlength: 128/);
  assert.match(source, /max: 5000/);
});

test('receipt schema enforces evidence, reason and protected-retention outcome rules', () => {
  assert.match(source, /mutating && \(!outcome\.evidenceRef \|\| outcome\.reasonCode\)/);
  assert.match(source, /\['retained', 'blocked'\].includes\(outcome\.status\)/);
  assert.match(source, /outcome\.action === 'never-delete'/);
  assert.match(source, /outcome\.action === 'retain-governance'/);
  assert.match(source, /Cleanup receipt outcome count must match its immutable outcomes/);
  assert.match(source, /STATUS_BY_ACTION\[outcome\.action\].*includes\(outcome\.status\)/);
});

test('receipt model blocks updates, replacements, deletes, insertMany and bulk bypasses', () => {
  for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate',
    'replaceOne', 'findOneAndReplace', 'deleteOne', 'deleteMany',
    'findOneAndDelete', 'findOneAndRemove', 'insertMany']) {
    assert.ok(source.includes("'" + operation + "'"), 'missing append-only guard for ' + operation);
  }
  assert.match(source, /DemoCleanupReceiptSchema\.pre\('deleteOne', \{ document: true, query: false \}/);
  assert.match(source, /DemoCleanupReceiptSchema\.static\('bulkWrite'/);
  assert.match(source, /DemoCleanupReceiptSchema\.static\('bulkSave'/);
  assert.match(source, /DEMO_CLEANUP_RECEIPT_APPEND_ONLY/);
});

test('receipt model declares the action/status contract exactly once', () => {
  const declarations = source.match(/const STATUS_BY_ACTION:/g) || [];
  assert.equal(declarations.length, 1, 'duplicate TypeScript const declarations break compilation');
});
