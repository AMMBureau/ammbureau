import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const DataRightsRequestSchema = new Schema({
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
  requestType: { type: String, enum: ['access_export', 'account_deletion'], required: true },
  status: { type: String, enum: ['pending', 'in_review', 'approved', 'rejected', 'completed', 'cancelled'], default: 'pending', index: true },
  reason: { type: String, maxlength: 1000 }, resolutionNote: { type: String, maxlength: 1000 },
  reviewedBy: { type: Schema.Types.ObjectId, ref: 'Account' }, reviewedAt: Date,
  approvedBy: { type: Schema.Types.ObjectId, ref: 'Account' }, approvedAt: Date, completedAt: Date,
}, { timestamps: true });
DataRightsRequestSchema.plugin(tenantIsolationPlugin);
DataRightsRequestSchema.pre('validate', function (this: any) {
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
export default mongoose.models.DataRightsRequest || mongoose.model('DataRightsRequest', DataRightsRequestSchema);
