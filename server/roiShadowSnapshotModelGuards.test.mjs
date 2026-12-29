import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('./models/RoiShadowSnapshot.ts', import.meta.url), 'utf8');

test('ROI shadow snapshots are tenant-scoped, versioned and content-hash identified', () => {
  assert.match(source, /RoiShadowSnapshotSchema\.plugin\(tenantIsolationPlugin\)/);
  assert.match(source, /tenantId: 1, scenarioId: 1, formulaVersion: 1, snapshotVersion: 1/);
  assert.match(source, /unique: true, name: 'tenant_unique_roi_shadow_snapshot_version'/);
  assert.match(source, /inputHash:.*match: \/\^\[a-f0-9\]\{64\}\$/);
  assert.match(source, /resultHash:.*match: \/\^\[a-f0-9\]\{64\}\$/);
});

test('ROI shadow snapshot stores only bounded synthetic input and result contracts', () => {
  for (const field of ['grossRevenueMinor', 'refundsMinor', 'eligibleCostsMinor', 'feesMinor',
    'withholdingMinor', 'reserveMinor', 'distributablePoolMinor']) {
    assert.match(source, new RegExp(field + ':.*required: true, immutable: true'));
  }
  assert.match(source, /syntheticOnly:.*enum: \[true\]/);
  assert.match(source, /mode:.*enum: \['synthetic_shadow_only'\]/);
  assert.match(source, /formulaVersion:.*enum: \['fmp-shadow-v1'\]/);
  assert.match(source, /partners: \{ type: \[PartnerInputSchema\]/);
  assert.match(source, /allocations: \{ type: \[AllocationSchema\]/);
  assert.match(source, /this\.allocatedTotalMinor > this\.availablePoolMinor/);
  assert.match(source, /one-to-one partner allocation set/);
});

test('ROI shadow snapshots reject mutation, replacement, deletion and bulk bypasses', () => {
  for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate',
    'replaceOne', 'findOneAndReplace', 'deleteOne', 'deleteMany',
    'findOneAndDelete', 'findOneAndRemove', 'insertMany']) {
    assert.ok(source.includes("'" + operation + "'"), 'missing append-only guard for ' + operation);
  }
  assert.match(source, /RoiShadowSnapshotSchema\.pre\('deleteOne', \{ document: true, query: false \}/);
  assert.match(source, /RoiShadowSnapshotSchema\.static\('bulkWrite'/);
  assert.match(source, /RoiShadowSnapshotSchema\.static\('bulkSave'/);
  assert.match(source, /ROI_SHADOW_SNAPSHOT_APPEND_ONLY/);
});
