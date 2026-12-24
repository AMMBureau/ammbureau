import test from 'node:test';
import assert from 'node:assert/strict';
import { assertTenantBulkWriteForbidden } from './tenantBulkWritePolicy.mjs';

for (const operation of ['bulkWrite', 'bulkSave']) {
  test(operation + ' is denied for tenant-owned models', () => {
    assert.throws(() => assertTenantBulkWriteForbidden(operation, 'Member'), new RegExp('TENANT_BULK_WRITE_FORBIDDEN:Member:' + operation));
  });
}
test('unknown bulk operations fail closed', () => {
  assert.throws(() => assertTenantBulkWriteForbidden('insertMany', 'Member'), /INVALID_TENANT_BULK_OPERATION/);
});
