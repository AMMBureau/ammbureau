import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';

const CleanupOutcomeSchema = new Schema({
  model: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  recordId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  action: { type: String, required: true, immutable: true, enum: [
    'delete-demo-owned', 'delete-evidence-before-metadata',
    'revoke-demo-owned', 'cancel-demo-owned', 'retain-governance', 'never-delete',
  ] },
  status: { type: String, required: true, immutable: true, enum: [
    'deleted', 'revoked', 'cancelled', 'retained', 'blocked',
  ] },
  evidenceRef: { type: String, immutable: true, trim: true, maxlength: 128 },
  reasonCode: { type: String, immutable: true, trim: true, maxlength: 128 },
}, { _id: false, strict: 'throw' });

const DemoCleanupReceiptSchema = new Schema({
  receiptVersion: { type: Number, required: true, immutable: true, enum: [1] },
  batchId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  idempotencyKey: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  planFingerprint: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
  receiptHash: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
  actorId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
  completedAt: { type: Date, required: true, immutable: true },
  outcomeCount: { type: Number, required: true, immutable: true, min: 1, max: 5000, validate: Number.isSafeInteger },
  outcomes: { type: [CleanupOutcomeSchema], required: true, immutable: true },
  appendOnly: { type: Boolean, required: true, immutable: true, enum: [true], default: true },
  rawPayloadsIncluded: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  secretsIncluded: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
}, { timestamps: true, versionKey: false, strict: 'throw' });

const STATUS_BY_ACTION: Record<string, readonly string[]> = Object.freeze({
  'delete-demo-owned': ['deleted', 'blocked'],
  'delete-evidence-before-metadata': ['deleted', 'blocked'],
  'revoke-demo-owned': ['revoked', 'blocked'],
  'cancel-demo-owned': ['cancelled', 'blocked'],
  'retain-governance': ['retained', 'blocked'],
  'never-delete': ['retained', 'blocked'],
});

const STATUS_BY_ACTION: Record<string, readonly string[]> = Object.freeze({
  'delete-demo-owned': ['deleted', 'blocked'],
  'delete-evidence-before-metadata': ['deleted', 'blocked'],
  'revoke-demo-owned': ['revoked', 'blocked'],
  'cancel-demo-owned': ['cancelled', 'blocked'],
  'retain-governance': ['retained', 'blocked'],
  'never-delete': ['retained', 'blocked'],
});

DemoCleanupReceiptSchema.plugin(tenantIsolationPlugin);
DemoCleanupReceiptSchema.index({ tenantId: 1, idempotencyKey: 1 }, { unique: true, name: 'tenant_unique_demo_cleanup_receipt_idempotency' });
DemoCleanupReceiptSchema.index({ tenantId: 1, batchId: 1, completedAt: -1 });
DemoCleanupReceiptSchema.index({ tenantId: 1, receiptHash: 1 }, { unique: true, name: 'tenant_unique_demo_cleanup_receipt_hash' });

DemoCleanupReceiptSchema.pre('validate', function () {
  if (!Array.isArray(this.outcomes) || this.outcomes.length !== this.outcomeCount) {
    this.invalidate('outcomeCount', 'Cleanup receipt outcome count must match its immutable outcomes.');
  }
  for (const outcome of this.outcomes || []) {
    if (!STATUS_BY_ACTION[outcome.action]?.includes(outcome.status)) {
      this.invalidate('outcomes', 'Cleanup outcome status is not valid for its action.');
    }
    const mutating = ['deleted', 'revoked', 'cancelled'].includes(outcome.status);
    if (mutating && (!outcome.evidenceRef || outcome.reasonCode)) {
      this.invalidate('outcomes', 'Mutating cleanup outcomes require evidence and cannot carry a retention reason.');
    }
    if (['retained', 'blocked'].includes(outcome.status) && (!outcome.reasonCode || outcome.evidenceRef)) {
      this.invalidate('outcomes', 'Retained or blocked cleanup outcomes require a reason code.');
    }
    if (outcome.action === 'never-delete' && outcome.status !== 'retained' && outcome.status !== 'blocked') {
      this.invalidate('outcomes', 'Never-delete targets may only be retained or blocked.');
    }
    if (outcome.action === 'retain-governance' && outcome.status !== 'retained' && outcome.status !== 'blocked') {
      this.invalidate('outcomes', 'Governance targets may only be retained or blocked.');
    }
  }
});

DemoCleanupReceiptSchema.pre('save', function () {
  if (!this.isNew) throw new Error('DEMO_CLEANUP_RECEIPT_APPEND_ONLY');
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace',
  'deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove', 'insertMany'] as const) {
  DemoCleanupReceiptSchema.pre(operation as any, function () {
    throw new Error('DEMO_CLEANUP_RECEIPT_APPEND_ONLY');
  });
}
DemoCleanupReceiptSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('DEMO_CLEANUP_RECEIPT_APPEND_ONLY');
});
DemoCleanupReceiptSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('DemoCleanupReceipt'); });
DemoCleanupReceiptSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('DemoCleanupReceipt'); });

export default mongoose.models.DemoCleanupReceipt ||
  mongoose.model('DemoCleanupReceipt', DemoCleanupReceiptSchema);
