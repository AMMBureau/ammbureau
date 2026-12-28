import mongoose, { Schema } from 'mongoose';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertErasurePlanPreviewOnly, assertNoErasurePlanExecutionQueryUpdate } from '../erasurePlanPreviewPolicy.mjs';
import { assertErasurePlanCollectionBounds } from '../erasurePlanCollectionBoundsPolicy.mjs';
const CategorySchema = new Schema({
  key: { type: String, required: true, maxlength: 80 }, label: { type: String, maxlength: 160 },
  count: { type: Number, min: 0, default: null },
  countCoverage: { type: String, enum: ['database_count','database_count_metadata_only','not_integrated','unknown'], default: 'unknown' },
  source: { type: String, maxlength: 200 }, status: { type: String, maxlength: 80 },
  sharedData: { type: Boolean, default: false },
  proposedAction: { type: String, enum: ['erase', 'anonymize', 'retain', 'manual_review'], required: true },
  policyBasis: { type: String, maxlength: 1000, default: 'Policy not approved; action is pending legal/privacy review.' },
}, { _id: false });
const ErasurePlanSchema = new Schema({
  requestId: { type: Schema.Types.ObjectId, ref: 'DataRightsRequest', required: true, index: true, immutable: true },
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true, immutable: true },
  status: { type: String, enum: ['preview_only', 'blocked_by_hold', 'policy_blocked', 'approved_not_executable'], default: 'preview_only', index: true },
  categories: { type: [CategorySchema], default: [] }, holdIds: { type: [Schema.Types.ObjectId], default: [] },
  blockers: { type: [{ type: String, maxlength: 240 }], default: [] }, policyVersion: { type: String, default: 'unapproved' },
  policyInventoryVersion: { type: String, default: 'unapproved' }, inventoryComplete: { type: Boolean, default: false },
  executorAvailable: { type: Boolean, default: false }, retentionAutomationAvailable: { type: Boolean, default: false },
  backupPropagationAvailable: { type: Boolean, default: false }, receiptGenerationAvailable: { type: Boolean, default: false },
  policyApproved: { type: Boolean, default: false },
  previewedBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
  previewedAt: { type: Date, default: Date.now },
  approvals: [{ approverId: { type: Schema.Types.ObjectId, ref: 'Account' }, approvedAt: Date, note: String }],
  executedAt: Date, executionReceipt: { type: Schema.Types.Mixed },
}, { timestamps: true });
ErasurePlanSchema.plugin(tenantIsolationPlugin);
ErasurePlanSchema.pre('validate', function (this: any) {
  try {
    assertErasurePlanPreviewOnly({
      status: this.status,
      executorAvailable: this.executorAvailable,
      retentionAutomationAvailable: this.retentionAutomationAvailable,
      backupPropagationAvailable: this.backupPropagationAvailable,
      receiptGenerationAvailable: this.receiptGenerationAvailable,
      policyApproved: this.policyApproved,
      executedAt: this.executedAt,
      executionReceipt: this.executionReceipt,
      approvals: (this.approvals || []).map((item: any) => ({
        approverId: item.approverId ? String(item.approverId) : undefined,
        approvedAt: item.approvedAt,
      })),
    });
  } catch {
    // Do not inspect thrown values: hostile Proxy errors can execute secondary traps.
    this.invalidate('status', 'Erasure plan must remain preview-only.');
  }
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'] as const) {
  ErasurePlanSchema.pre(operation, function (this: any) {
    try { assertNoErasurePlanExecutionQueryUpdate(this.getUpdate()); }
    catch {
      // Normalize without reading attacker-controlled error prototypes or properties.
      throw new Error('ERASURE_PLAN_QUERY_UPDATE_FORBIDDEN');
    }
  });
}
for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {
  ErasurePlanSchema.pre(operation, function () {
    throw new Error('ERASURE_PLAN_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE');
  });
}
ErasurePlanSchema.index({ tenantId: 1, requestId: 1, createdAt: -1 });
ErasurePlanSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('ErasurePlan'); });
ErasurePlanSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('ErasurePlan'); });
for (const operation of ['deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  ErasurePlanSchema.pre(operation, function () {
    throw new Error('ERASUREPLAN_LIFECYCLE_DELETE_FORBIDDEN');
  });
}
ErasurePlanSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('ERASUREPLAN_LIFECYCLE_DELETE_FORBIDDEN');
});
export default mongoose.models.ErasurePlan || mongoose.model('ErasurePlan', ErasurePlanSchema);
