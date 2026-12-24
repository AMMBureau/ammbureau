export function assertTenantBulkWriteForbidden(operation, modelName) {
  if (operation !== 'bulkWrite' && operation !== 'bulkSave') {
    throw new TypeError('INVALID_TENANT_BULK_OPERATION');
  }
  const model = typeof modelName === 'string' && modelName.length > 0 ? modelName : 'tenant-owned';
  throw new Error('TENANT_BULK_WRITE_FORBIDDEN:' + model + ':' + operation);
}
