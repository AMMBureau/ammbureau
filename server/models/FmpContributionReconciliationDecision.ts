import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';

const FmpContributionReconciliationDecisionSchema = new Schema({
  contributionId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  sourceReference: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  currency: { type: String, required: true, immutable: true, match: /^[A-Z]{3}$/ },
  reconciledAmountMinor: { type: Number, required: true, immutable: true, min: 1, validate: Number.isSafeInteger },
  statementEvidenceRef: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  evidenceVersion: { type: Number, required: true, immutable: true, min: 1, validate: Number.isSafeInteger },
  evidenceSha256: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
  status: { type: String, required: true, immutable: true, enum: ['reconciled_decision_recorded'], default: 'reconciled_decision_recorded' },
  evidenceVerified: { type: Boolean, required: true, immutable: true, enum: [true], default: true },
  reconciliationVerified: { type: Boolean, required: true, immutable: true, enum: [true], default: true },
  liveFundsAcceptanceEnabled: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  receiptIssued: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  entitlementCreated: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  ledgerPostingCreated: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  payoutInstructionCreated: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  recordedBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
  reconciledBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
  requestHash: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
  decisionHash: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
  idempotencyKey: { type: String, required: true, immutable: true, trim: true, maxlength: 180 },
}, { timestamps: true, versionKey: false, strict: 'throw' });

FmpContributionReconciliationDecisionSchema.plugin(tenantIsolationPlugin);
FmpContributionReconciliationDecisionSchema.index({ tenantId: 1, contributionId: 1 }, { unique: true, name: 'tenant_unique_fmp_contribution_reconciliation' });
FmpContributionReconciliationDecisionSchema.index({ tenantId: 1, idempotencyKey: 1 }, { unique: true, name: 'tenant_unique_fmp_contribution_reconciliation_idempotency' });
FmpContributionReconciliationDecisionSchema.index({ tenantId: 1, reconciledBy: 1, createdAt: -1 });

FmpContributionReconciliationDecisionSchema.pre('save', function () {
  if (!this.isNew) throw new Error('FMP_CONTRIBUTION_RECONCILIATION_DECISION_APPEND_ONLY');
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace',
  'deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove', 'insertMany'] as const) {
  FmpContributionReconciliationDecisionSchema.pre(operation as any, function () {
    throw new Error('FMP_CONTRIBUTION_RECONCILIATION_DECISION_APPEND_ONLY');
  });
}
FmpContributionReconciliationDecisionSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('FMP_CONTRIBUTION_RECONCILIATION_DECISION_APPEND_ONLY');
});
FmpContributionReconciliationDecisionSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('FmpContributionReconciliationDecision'); });
FmpContributionReconciliationDecisionSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('FmpContributionReconciliationDecision'); });

export default mongoose.models.FmpContributionReconciliationDecision ||
  mongoose.model('FmpContributionReconciliationDecision', FmpContributionReconciliationDecisionSchema);
