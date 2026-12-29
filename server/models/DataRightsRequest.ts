import mongoose, { Schema } from 'mongoose';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertDataRightsLifecycle } from '../dataRightsLifecyclePolicy.mjs';
import { assertNoDataRightsLifecycleQueryUpdate } from '../lifecycleQueryUpdatePolicy.mjs';
const DataRightsRequestSchema = new Schema({
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true, immutable: true },
  requestType: { type: String, immutable: true, enum: ['access_export', 'account_deletion'], required: true },
  status: { type: String, enum: ['pending', 'in_review', 'approved', 'rejected', 'completed', 'cancelled'], default: 'pending', index: true },
  reason: { type: String, maxlength: 1000 }, resolutionNote: { type: String, maxlength: 1000 },
  reviewedBy: { type: Schema.Types.ObjectId, ref: 'Account' }, reviewedAt: Date,
  approvedBy: { type: Schema.Types.ObjectId, ref: 'Account' }, approvedAt: Date, completedAt: Date,
}, { timestamps: true, versionKey: 'version', optimisticConcurrency: true });
DataRightsRequestSchema.plugin(tenantIsolationPlugin);
DataRightsRequestSchema.pre('validate', function (this: any) {
  try {
    assertDataRightsLifecycle({
      status: this.status,
      accountId: this.accountId ? String(this.accountId) : undefined,
      reviewedBy: this.reviewedBy ? String(this.reviewedBy) : undefined,
      reviewedAt: this.reviewedAt,
      approvedBy: this.approvedBy ? String(this.approvedBy) : undefined,
      approvedAt: this.approvedAt,
      completedAt: this.completedAt,
    });
  } catch {
    // Do not inspect a thrown value: hostile reflection errors can themselves be proxies.
    this.invalidate('status', 'Data-rights lifecycle evidence is invalid.');
  }
  // Defence in depth: the subject cannot review or approve their own request.
  if (this.accountId && this.reviewedBy && String(this.accountId) === String(this.reviewedBy)) {
    this.invalidate('reviewedBy', 'A data-rights request subject cannot review their own request.');
  }
  if (this.accountId && this.approvedBy && String(this.accountId) === String(this.approvedBy)) {
    this.invalidate('approvedBy', 'A data-rights request subject cannot approve their own request.');
  }
  if (this.approvedBy && !this.reviewedBy) {
    this.invalidate('approvedBy', 'A data-rights approval requires a recorded independent reviewer.');
  }
  if (this.status === 'approved' && (!this.approvedBy || !this.approvedAt)) {
    this.invalidate('approvedBy', 'Approved data-rights requests require approver identity and timestamp.');
  }
  if (this.reviewedBy && this.approvedBy && String(this.reviewedBy) === String(this.approvedBy)) {
    this.invalidate('approvedBy', 'The data-rights reviewer and approver must be different accounts.');
  }
});
DataRightsRequestSchema.index({ tenantId: 1, accountId: 1, requestType: 1, status: 1 });

for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'] as const) {
  DataRightsRequestSchema.pre(operation, function (this: any) {
    try { assertNoDataRightsLifecycleQueryUpdate(this.getUpdate()); }
    catch { throw new Error('DATA_RIGHTS_QUERY_UPDATE_FORBIDDEN'); }
  });
}
for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {
  DataRightsRequestSchema.pre(operation, function () {
    throw new Error('DATA_RIGHTS_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE');
  });
}

DataRightsRequestSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('DataRightsRequest'); });
DataRightsRequestSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('DataRightsRequest'); });
for (const operation of ['deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  DataRightsRequestSchema.pre(operation, function () {
    throw new Error('DATARIGHTSREQUEST_LIFECYCLE_DELETE_FORBIDDEN');
  });
}
DataRightsRequestSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('DATARIGHTSREQUEST_LIFECYCLE_DELETE_FORBIDDEN');
});
export default mongoose.models.DataRightsRequest || mongoose.model('DataRightsRequest', DataRightsRequestSchema);
