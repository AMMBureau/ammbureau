import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';

const FmpContributionReconciliationSchema = new Schema({
  reconciliationId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  contributionId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  sourceReference: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  currency: { type: String, required: true, immutable: true, match: /^[A-Z]{3}$/ },
  expectedAmountMinor: { type: Number, required: true, immutable: true, min: 1, validate: Number.isSafeInteger },
  observedAmountMinor: { type: Number, required: true, immutable: true, min: 1, validate: Number.isSafeInteger },
  evidenceRef: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  evidenceVersion: { type: Number, required: true, immutable: true, min: 1, validate: Number.isSafeInteger },
  evidenceSha256: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
  decision: { type: String, required: true, immutable: true, enum: ['reconciled', 'held', 'rejected'] },
  reasonCode: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  recordedBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
  reviewedBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
  idempotencyKey: { type: String, required: true, immutable: true, trim: true, maxlength: 180 },
  payloadHash: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
}, { timestamps: true, versionKey: false, strict: 'throw' });

FmpContributionReconciliationSchema.plugin(tenantIsolationPlugin);
FmpContributionReconciliationSchema.index({ tenantId: 1, reconciliationId: 1 }, { unique: true, name: 'tenant_unique_fmp_reconciliation_id' });
FmpContributionReconciliationSchema.index({ tenantId: 1, idempotencyKey: 1 }, { unique: true, name: 'tenant_unique_fmp_reconciliation_idempotency' });
FmpContributionReconciliationSchema.index({ tenantId: 1, contributionId: 1, createdAt: -1 }, { name: 'tenant_fmp_reconciliation_history' });

FmpContributionReconciliationSchema.pre('validate', function () {
  if (this.decision === 'reconciled' && this.expectedAmountMinor !== this.observedAmountMinor) {
    this.invalidate('observedAmountMinor', 'A reconciled decision requires exact amount equality.');
  }
  if (String(this.recordedBy) === String(this.reviewedBy)) {
    this.invalidate('reviewedBy', 'Reconciliation requires an independent reviewer.');
  }
});
FmpContributionReconciliationSchema.pre('save', function () {
  if (!this.isNew) throw new Error('FMP_CONTRIBUTION_RECONCILIATION_APPEND_ONLY');
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace',
  'deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove', 'insertMany'] as const) {
  FmpContributionReconciliationSchema.pre(operation as any, function () {
    throw new Error('FMP_CONTRIBUTION_RECONCILIATION_APPEND_ONLY');
  });
}
FmpContributionReconciliationSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('FMP_CONTRIBUTION_RECONCILIATION_APPEND_ONLY');
});
FmpContributionReconciliationSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('FmpContributionReconciliation'); });
FmpContributionReconciliationSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('FmpContributionReconciliation'); });

export default mongoose.models.FmpContributionReconciliation ||
  mongoose.model('FmpContributionReconciliation', FmpContributionReconciliationSchema);
