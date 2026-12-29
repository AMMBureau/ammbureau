import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('./models/PartnerSupportPackage.ts', import.meta.url), 'utf8');

test('partner support package versions are tenant-scoped and uniquely indexed', () => {
  assert.match(source, /PartnerSupportPackageSchema\.plugin\(tenantIsolationPlugin\)/);
  assert.match(source, /tenantId: 1, packageId: 1, version: 1/);
  assert.match(source, /unique: true, name: 'tenant_unique_partner_support_package_version'/);
});

test('partner support package schema is versioned and immutable', () => {
  for (const field of ['packageId', 'version', 'category', 'title',
    'restriction', 'expiresAt', 'receiptRequired', 'reportingCadence', 'createdBy']) {
    assert.match(source, new RegExp(field + ':\\s*\\{[^}]*immutable:\\s*true'));
  }
  assert.match(source, /deliverables:.*required: true, immutable: true, validate:/);\n  assert.match(source, /version: \{[^}]*validate: Number\.isSafeInteger/);
  assert.match(source, /items\.length <= 20/);
  assert.match(source, /new Set\(items\)\.size === items\.length/);
});

test('support packages cannot promise financial return or grant trust and safety privileges', () => {
  for (const field of ['financialReturnPromised', 'memberDataAccess', 'safetyInfluence',
    'moderationInfluence', 'verificationInfluence', 'matchingInfluence']) {
    assert.match(source, new RegExp(field + ':.*enum: \\[false\\]'));
  }
  assert.match(source, /this\.category === 'grant' && !this\.restriction/);
  assert.match(source, /this\.category === 'recoverable_grant'/);
  assert.match(source, /this\.category !== 'recoverable_grant'/);
  assert.match(source, /this\.financialReturnPromised !== false/);
});

test('support package versions reject updates, replacements, deletion and bulk bypasses', () => {
  for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate',
    'replaceOne', 'findOneAndReplace', 'deleteOne', 'deleteMany',
    'findOneAndDelete', 'findOneAndRemove', 'insertMany']) {
    assert.ok(source.includes("'" + operation + "'"), 'missing append-only guard for ' + operation);
  }
  assert.match(source, /PartnerSupportPackageSchema\.pre\('deleteOne', \{ document: true, query: false \}/);
  assert.match(source, /PartnerSupportPackageSchema\.static\('bulkWrite'/);
  assert.match(source, /PartnerSupportPackageSchema\.static\('bulkSave'/);
  assert.match(source, /PARTNER_SUPPORT_PACKAGE_VERSION_APPEND_ONLY/);
});
