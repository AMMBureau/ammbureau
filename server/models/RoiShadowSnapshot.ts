import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';

const PartnerInputSchema = new Schema({
  partnerId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  contractVersion: { type: Number, required: true, immutable: true, min: 1, validate: Number.isSafeInteger },
  method: { type: String, required: true, immutable: true, enum: ['revenue_share', 'profit_share', 'principal_repayment'] },
  shareBps: { type: Number, required: true, immutable: true, min: 0, max: 10000, validate: Number.isSafeInteger },
  principalOutstandingMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
  capRemainingMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
}, { _id: false, strict: 'throw' });

const AllocationSchema = new Schema({
  partnerId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  contractVersion: { type: Number, required: true, immutable: true, min: 1, validate: Number.isSafeInteger },
  method: { type: String, required: true, immutable: true, enum: ['revenue_share', 'profit_share', 'principal_repayment'] },
  targetMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
  allocatedMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
  cappedOrProrated: { type: Boolean, required: true, immutable: true },
}, { _id: false, strict: 'throw' });

const RoiShadowSnapshotSchema = new Schema({
  scenarioId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  snapshotVersion: { type: Number, required: true, immutable: true, min: 1, validate: Number.isSafeInteger },
  formulaVersion: { type: String, required: true, immutable: true, enum: ['fmp-shadow-v1'] },
  currency: { type: String, required: true, immutable: true, match: /^[A-Z]{3}$/ },
  calculationDate: { type: Date, required: true, immutable: true },
  syntheticOnly: { type: Boolean, required: true, immutable: true, enum: [true], default: true },
  mode: { type: String, required: true, immutable: true, enum: ['synthetic_shadow_only'] },
  inputHash: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
  resultHash: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
  inputs: {
    grossRevenueMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
    refundsMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
    eligibleCostsMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
    feesMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
    withholdingMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
    reserveMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
    distributablePoolMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
    partners: { type: [PartnerInputSchema], required: true, immutable: true },
  },
  revenueShareBaseMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
  profitBaseMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
  availablePoolMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
  requestedTotalMinor: { type: String, required: true, immutable: true, match: /^(0|[1-9][0-9]*)$/ },
  allocatedTotalMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
  unallocatedPoolMinor: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
  allocations: { type: [AllocationSchema], required: true, immutable: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
}, { timestamps: true, versionKey: false, strict: 'throw' });

RoiShadowSnapshotSchema.plugin(tenantIsolationPlugin);
RoiShadowSnapshotSchema.index(
  { tenantId: 1, scenarioId: 1, formulaVersion: 1, snapshotVersion: 1 },
  { unique: true, name: 'tenant_unique_roi_shadow_snapshot_version' }
);
RoiShadowSnapshotSchema.index({ tenantId: 1, calculationDate: -1 });

RoiShadowSnapshotSchema.pre('validate', function () {
  const partners = this.inputs?.partners || [];
  const allocations = this.allocations || [];
  const ids = partners.map((item: any) => item.partnerId);
  const allocationIds = allocations.map((item: any) => item.partnerId);
  if (!Array.isArray(partners) || partners.length < 1 || partners.length > 100 ||
      new Set(ids).size !== ids.length || !Array.isArray(allocations) ||
      allocations.length !== partners.length || new Set(allocationIds).size !== allocationIds.length ||
      ids.some((id: string) => !allocationIds.includes(id))) {
    this.invalidate('allocations', 'ROI shadow snapshot requires a bounded one-to-one partner allocation set.');
  }
  if (this.inputs?.refundsMinor > this.inputs?.grossRevenueMinor ||
      this.allocatedTotalMinor > this.availablePoolMinor ||
      this.unallocatedPoolMinor !== this.availablePoolMinor - this.allocatedTotalMinor ||
      allocations.reduce((sum: number, item: any) => sum + item.allocatedMinor, 0) !== this.allocatedTotalMinor) {
    this.invalidate('allocatedTotalMinor', 'ROI shadow snapshot totals must reconcile within the synthetic pool ceiling.');
  }
  if (this.syntheticOnly !== true || this.mode !== 'synthetic_shadow_only') {
    this.invalidate('syntheticOnly', 'Only explicitly synthetic shadow calculations may be persisted.');
  }
});
RoiShadowSnapshotSchema.pre('save', function () {
  if (!this.isNew) throw new Error('ROI_SHADOW_SNAPSHOT_APPEND_ONLY');
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace',
  'deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove', 'insertMany'] as const) {
  RoiShadowSnapshotSchema.pre(operation as any, function () {
    throw new Error('ROI_SHADOW_SNAPSHOT_APPEND_ONLY');
  });
}
RoiShadowSnapshotSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('ROI_SHADOW_SNAPSHOT_APPEND_ONLY');
});
RoiShadowSnapshotSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('RoiShadowSnapshot'); });
RoiShadowSnapshotSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('RoiShadowSnapshot'); });

export default mongoose.models.RoiShadowSnapshot ||
  mongoose.model('RoiShadowSnapshot', RoiShadowSnapshotSchema);
