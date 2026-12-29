// Declarative safety inventory for demo-data cleanup. This module does not perform I/O.
const entries = [
  ['Account', 'revoke-demo-owned', 'Demo-created credentials must be revoked, never bulk-deleted.'],
  ['Appointment', 'delete-demo-owned', 'Tenant-scoped demo business record.'],
  ['AuditLog', 'retain-governance', 'Append-only audit evidence is retained under its approved policy.'],
  ['AuthToken', 'revoke-demo-owned', 'Revoke demo-owned tokens before removing related demo data.'],
  ['Block', 'delete-demo-owned', 'Tenant-scoped demo relationship record.'],
  ['Chapter', 'delete-demo-owned', 'Tenant-scoped demo chapter record.'],
  ['ConsentRecord', 'retain-governance', 'Consent evidence is not removed by demo cleanup.'],
  ['CrossBorderTransferAssessment', 'retain-governance', 'Transfer assessment evidence is retained under privacy policy.'],
  ['DataRightsRequest', 'retain-governance', 'Data-rights request evidence is retained.'],
  ['DeveloperAuthorizationCode', 'retain-governance', 'Persisted code hashes are retained only for bounded security/replay evidence; raw codes are never stored.'],
  ['ErasureLegalHold', 'retain-governance', 'Legal holds are never removed by demo batch cleanup.'],
  ['ErasurePlan', 'retain-governance', 'Erasure plans are governed by the data-rights lifecycle.'],
  ['ErasureReceipt', 'retain-governance', 'Erasure receipts are retained as compliance evidence.'],
  ['FinanceJournal', 'retain-governance', 'Immutable financial journal evidence is retained; demo funds are never represented as settled money.'],
  ['WooCommerceWebhookReceipt', 'retain-governance', 'Immutable signed webhook receipt metadata and encrypted payload references are retained under integration security policy.'],
  ['Event', 'delete-demo-owned', 'Tenant-scoped demo event record.'],
  ['Introduction', 'delete-demo-owned', 'Tenant-scoped demo introduction record.'],
  ['MahrAgreement', 'delete-demo-owned', 'Tenant-scoped demo agreement record.'],
  ['Member', 'delete-demo-owned', 'Tenant-scoped demo member record; dependent records require ordered cleanup.'],
  ['ModerationAppeal', 'retain-governance', 'Appeal evidence is retained under safeguarding and retention policy.'],
  ['ModerationCase', 'retain-governance', 'Moderation case evidence is retained under safeguarding policy.'],
  ['ModerationEvidence', 'delete-evidence-before-metadata', 'Encrypted object deletion must succeed before evidence metadata deletion.'],
  ['NikahChecklist', 'delete-demo-owned', 'Tenant-scoped demo checklist record.'],
  ['NotificationOutbox', 'cancel-demo-owned', 'Cancel or suppress demo-owned pending delivery; do not erase delivery evidence.'],
  ['NotificationPreference', 'delete-demo-owned', 'Tenant-scoped demo preference record.'],
  ['Report', 'retain-governance', 'Safety reports are retained under safeguarding and retention policy.'],
  ['SavedSearch', 'delete-demo-owned', 'Tenant-scoped demo saved-search record.'],
  ['Tenant', 'never-delete', 'Tenant boundary records are never deleted by demo batch cleanup.'],
  ['VerificationCase', 'retain-governance', 'Verification evidence is retained under approved policy.'],
  ['WaliRelationship', 'delete-demo-owned', 'Tenant-scoped demo relationship record.'],
];
export const DEMO_CLEANUP_MODEL_INVENTORY = Object.freeze(entries.map(([model, action, rationale]) => Object.freeze({ model, action, rationale })));
const byModel = new Map(DEMO_CLEANUP_MODEL_INVENTORY.map(entry => [entry.model, entry]));
const destructiveActions = new Set(['delete-demo-owned', 'delete-evidence-before-metadata']);
const requiredString = value => typeof value === 'string' && value.trim().length > 0;

function snapshotPlainDataRecord(value, allowedKeys) {
  try {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const keys = Reflect.ownKeys(value);
    const snapshot = Object.create(null);
    for (const key of keys) {
      if (typeof key !== 'string' || (allowedKeys && !allowedKeys.has(key))) return null;
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, 'value') || !descriptor.enumerable) return null;
      Object.defineProperty(snapshot, key, {
        value: descriptor.value, enumerable: true, writable: false, configurable: false,
      });
    }
    return snapshot;
  } catch {
    return null;
  }
}

export function evaluateDemoCleanupTarget(input = {}) {
  const request = snapshotPlainDataRecord(input, new Set(['model', 'record', 'expectedTenantId', 'expectedBatchId']));
  if (!request || typeof request.model !== 'string') return Object.freeze({ allowed: false, code: 'DEMO_CLEANUP_REQUEST_INVALID' });
  const entry = byModel.get(request.model);
  if (!entry) return Object.freeze({ allowed: false, code: 'DEMO_CLEANUP_MODEL_UNREGISTERED' });
  const record = snapshotPlainDataRecord(request.record);
  if (!record) return Object.freeze({ allowed: false, code: 'DEMO_CLEANUP_RECORD_INVALID' });
  if (!destructiveActions.has(entry.action)) return Object.freeze({ allowed: false, code: 'DEMO_CLEANUP_ACTION_NOT_DESTRUCTIVE', action: entry.action });
  if (record.isDemoData !== true || !requiredString(record.demoBatchId) || !requiredString(record.tenantId)) {
    return Object.freeze({ allowed: false, code: 'DEMO_CLEANUP_PROVENANCE_REQUIRED' });
  }
  if (!requiredString(request.expectedTenantId) || record.tenantId !== request.expectedTenantId) return Object.freeze({ allowed: false, code: 'DEMO_CLEANUP_TENANT_MISMATCH' });
  if (!requiredString(request.expectedBatchId) || record.demoBatchId !== request.expectedBatchId) return Object.freeze({ allowed: false, code: 'DEMO_CLEANUP_BATCH_MISMATCH' });
  return Object.freeze({ allowed: true, action: entry.action, model: entry.model, tenantId: record.tenantId, demoBatchId: record.demoBatchId });
}
