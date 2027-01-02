import { createHash } from 'node:crypto';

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
  ['DemoCleanupReceipt', 'retain-governance', 'Append-only demo cleanup receipt evidence is retained under audit policy.'],
  ['DeveloperAuthorizationCode', 'retain-governance', 'Persisted code hashes are retained only for bounded security/replay evidence; raw codes are never stored.'],
  ['DeveloperOAuthTokenCredential', 'retain-governance', 'Hash-only OAuth credential and token-family lifecycle evidence is retained under security policy; raw tokens are never stored.'],
  ['ErasureLegalHold', 'retain-governance', 'Legal holds are never removed by demo batch cleanup.'],
  ['ErasurePlan', 'retain-governance', 'Erasure plans are governed by the data-rights lifecycle.'],
  ['ErasureReceipt', 'retain-governance', 'Erasure receipts are retained as compliance evidence.'],
  ['FinanceJournal', 'retain-governance', 'Immutable financial journal evidence is retained; demo funds are never represented as settled money.'],
  ['FmpContributionRecord', 'retain-governance', 'Immutable contribution intake and evidence-reference records are retained as financial audit evidence; cleanup cannot imply a refund or erase a contribution claim.'],
  ['FmpContributionReconciliationDecision', 'retain-governance', 'Immutable independent reconciliation decisions and evidence digests are retained as financial audit evidence; generic demo cleanup cannot rewrite a funds decision.'],
  ['WooCommerceWebhookReceipt', 'retain-governance', 'Immutable signed webhook receipt metadata and encrypted payload references are retained under integration security policy.'],
  ['Event', 'delete-demo-owned', 'Tenant-scoped demo event record.'],
  ['Introduction', 'delete-demo-owned', 'Tenant-scoped demo introduction record.'],
  ['MahrAgreement', 'delete-demo-owned', 'Tenant-scoped demo agreement record.'],
  ['Member', 'delete-demo-owned', 'Tenant-scoped demo member record; dependent records require ordered cleanup.'],
  ['ModerationAppeal', 'retain-governance', 'Appeal evidence is retained under safeguarding and retention policy.'],
  ['ModerationCase', 'retain-governance', 'Moderation case evidence is retained under safeguarding policy.'],
  ['ModerationEvidence', 'delete-evidence-before-metadata', 'Encrypted object deletion must succeed before evidence metadata deletion.'],
  ['PartnerSupportPackage', 'retain-governance', 'Versioned partner support package definitions are retained as contractual governance evidence.'],
  ['RoiShadowSnapshot', 'retain-governance', 'Immutable synthetic-only ROI calculation inputs and outputs are retained as financial governance evidence.'],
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


function snapshotDenseArray(value, maxLength) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, 'length');
    const length = lengthDescriptor?.value;
    if (!Number.isSafeInteger(length) || length < 0 || length > maxLength) return null;
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1 || keys.some(key => key !== 'length' &&
      (typeof key !== 'string' || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length))) return null;
    const values = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, 'value') || !descriptor.enumerable) return null;
      values.push(descriptor.value);
    }
    return values;
  } catch {
    return null;
  }
}

/**
 * Recompute the canonical fingerprint for the exact tenant/batch target set.
 * A caller-supplied fingerprint is not accepted as proof of plan identity.
 */
export function computeDemoCleanupPlanFingerprint(input) {
  const request = snapshotPlainDataRecord(input, new Set(['tenantId', 'batchId', 'targets']));
  if (!request || !requiredString(request.tenantId) || request.tenantId.length > 128 ||
      !requiredString(request.batchId) || request.batchId.length > 128) {
    throw new TypeError('DEMO_CLEANUP_FINGERPRINT_INPUT_INVALID');
  }
  const targets = snapshotDenseArray(request.targets, 5000);
  if (!targets) throw new TypeError('DEMO_CLEANUP_FINGERPRINT_TARGETS_INVALID');
  const seen = new Set();
  const normalized = targets.map(raw => {
    const target = snapshotPlainDataRecord(raw, new Set(['model', 'recordId', 'action']));
    if (!target || typeof target.model !== 'string' || !byModel.has(target.model) ||
        !requiredString(target.recordId) || target.recordId.length > 128 ||
        byModel.get(target.model).action !== target.action) {
      throw new TypeError('DEMO_CLEANUP_FINGERPRINT_TARGET_INVALID');
    }
    const identity = target.model + ':' + target.recordId;
    if (seen.has(identity)) throw new TypeError('DEMO_CLEANUP_FINGERPRINT_DUPLICATE_TARGET');
    seen.add(identity);
    return Object.freeze({ model: target.model, recordId: target.recordId, action: target.action });
  }).sort((a, b) => a.model.localeCompare(b.model) || a.recordId.localeCompare(b.recordId));
  const canonical = { version: 1, tenantId: request.tenantId, batchId: request.batchId, targets: normalized };
  return createHash('sha256').update('AMMB-MAD-CLEANUP-PLAN-V1\0', 'ascii')
    .update(JSON.stringify(canonical), 'utf8').digest('hex');
}

/**
 * Build a side-effect-free preview from a caller-supplied, already inventoried
 * batch snapshot. This is not an authoritative database/object-store inventory
 * and never authorizes or performs deletion, revocation or cancellation.
 */
export function buildDemoCleanupPreviewPlan(input) {
  const request = snapshotPlainDataRecord(input, new Set([
    'expectedTenantId', 'expectedBatchId', 'records',
  ]));
  if (!request || !requiredString(request.expectedTenantId) ||
      request.expectedTenantId.length > 128 || !requiredString(request.expectedBatchId) ||
      request.expectedBatchId.length > 128) {
    throw new TypeError('DEMO_CLEANUP_PREVIEW_REQUEST_INVALID');
  }
  const rawRecords = snapshotDenseArray(request.records, 5000);
  if (!rawRecords) throw new TypeError('DEMO_CLEANUP_PREVIEW_RECORDS_INVALID');

  const seen = new Set();
  const targets = rawRecords.map(raw => {
    const item = snapshotPlainDataRecord(raw, new Set(['model', 'record']));
    if (!item || typeof item.model !== 'string') {
      throw new TypeError('DEMO_CLEANUP_PREVIEW_ITEM_INVALID');
    }
    const entry = byModel.get(item.model);
    if (!entry) throw new Error('DEMO_CLEANUP_MODEL_UNREGISTERED');
    const record = snapshotPlainDataRecord(item.record, new Set([
      'id', 'tenantId', 'demoBatchId', 'isDemoData',
    ]));
    if (!record || !requiredString(record.id) || record.id.length > 128) {
      throw new TypeError('DEMO_CLEANUP_PREVIEW_RECORD_INVALID');
    }
    if (record.isDemoData !== true || !requiredString(record.tenantId) ||
        !requiredString(record.demoBatchId)) {
      throw new Error('DEMO_CLEANUP_PROVENANCE_REQUIRED');
    }
    if (record.tenantId !== request.expectedTenantId) {
      throw new Error('DEMO_CLEANUP_TENANT_MISMATCH');
    }
    if (record.demoBatchId !== request.expectedBatchId) {
      throw new Error('DEMO_CLEANUP_BATCH_MISMATCH');
    }
    const identity = item.model + ':' + record.id;
    if (seen.has(identity)) throw new Error('DEMO_CLEANUP_DUPLICATE_TARGET');
    seen.add(identity);

    if (destructiveActions.has(entry.action)) {
      const evaluation = evaluateDemoCleanupTarget({
        model: item.model,
        record,
        expectedTenantId: request.expectedTenantId,
        expectedBatchId: request.expectedBatchId,
      });
      if (evaluation.allowed !== true) throw new Error(evaluation.code);
    }
    return Object.freeze({
      model: item.model,
      recordId: record.id,
      action: entry.action,
    });
  }).sort((a, b) => a.model.localeCompare(b.model) || a.recordId.localeCompare(b.recordId));

  const actionCounts = Object.create(null);
  for (const target of targets) actionCounts[target.action] = (actionCounts[target.action] ?? 0) + 1;
  const planFingerprint = computeDemoCleanupPlanFingerprint({
    tenantId: request.expectedTenantId,
    batchId: request.expectedBatchId,
    targets,
  });
  return Object.freeze({
    planFingerprint,
    mode: 'preview_only',
    sideEffects: false,
    executable: false,
    tenantId: request.expectedTenantId,
    demoBatchId: request.expectedBatchId,
    suppliedRecordCount: targets.length,
    actionCounts: Object.freeze({ ...actionCounts }),
    targets: Object.freeze(targets),
    coverage: 'caller_supplied_record_snapshot_only',
    externalEvidenceInventoryRequired: true,
    durableCleanupReceiptRequired: true,
  });
}
