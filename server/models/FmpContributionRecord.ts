import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';

const FmpContributionRecordSchema = new Schema({
  contributionId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  partnerId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  agreementId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  packageId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  packageVersion: { type: Number, required: true, immutable: true, min: 1, validate: Number.isSafeInteger },
  contributionType: { type: String, required: true, immutable: true, enum: ['donation', 'grant', 'sponsorship', 'in_kind', 'recoverable_grant'] },
  currency: { type: String, required: true, immutable: true, match: /^[A-Z]{3}$/ },
  amountMinor: { type: Number, required: true, immutable: true, min: 1, validate: Number.isSafeInteger },
  status: { type: String, required: true, immutable: true, enum: ['proposed', 'evidence_pending', 'received_unreconciled'] },
  sourceReference: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  receivedAt: { type: Date, immutable: true, default: null },
  evidenceRefs: { type: [{ type: String, trim: true, maxlength: 128 }], immutable: true, default: null },
  restrictionCode: { type: String, immutable: true, trim: true, maxlength: 128, default: null },
  idempotencyKey: { type: String, required: true, immutable: true, trim: true, maxlength: 180 },
  payloadHash: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
  evidenceVerified: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  reconciliationVerified: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  createdBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
}, { timestamps: true, versionKey: false, strict: 'throw' });

FmpContributionRecordSchema.plugin(tenantIsolationPlugin);
FmpContributionRecordSchema.index({ tenantId: 1, contributionId: 1 }, { unique: true, name: 'tenant_unique_fmp_contribution_id' });
FmpContributionRecordSchema.index({ tenantId: 1, idempotencyKey: 1 }, { unique: true, name: 'tenant_unique_fmp_contribution_idempotency' });
FmpContributionRecordSchema.index({ tenantId: 1, partnerId: 1, createdAt: -1 });
FmpContributionRecordSchema.index({ tenantId: 1, status: 1, createdAt: -1 });

FmpContributionRecordSchema.pre('validate', function () {
  if (this.status === 'received_unreconciled' && (!this.receivedAt || !Array.isArray(this.evidenceRefs) || this.evidenceRefs.length < 1)) {
    this.invalidate('evidenceRefs', 'A received contribution claim requires receipt timestamp and evidence references.');
  }
  if (this.contributionType === 'grant' && !this.restrictionCode) {
    this.invalidate('restrictionCode', 'Grant contribution records require an explicit restriction code.');
  }
  if (this.contributionType === 'in_kind' && (!Array.isArray(this.evidenceRefs) || this.evidenceRefs.length < 1)) {
    this.invalidate('evidenceRefs', 'In-kind contribution records require valuation evidence references.');
  }
});
FmpContributionRecordSchema.pre('save', function () {
  if (!this.isNew) throw new Error('FMP_CONTRIBUTION_RECORD_APPEND_ONLY');
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace',
  'deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove', 'insertMany'] as const) {
  FmpContributionRecordSchema.pre(operation as any, function () {
    throw new Error('FMP_CONTRIBUTION_RECORD_APPEND_ONLY');
  });
}
FmpContributionRecordSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('FMP_CONTRIBUTION_RECORD_APPEND_ONLY');
});
FmpContributionRecordSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('FmpContributionRecord'); });
FmpContributionRecordSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('FmpContributionRecord'); });

export default mongoose.models.FmpContributionRecord ||
  mongoose.model('FmpContributionRecord', FmpContributionRecordSchema);
