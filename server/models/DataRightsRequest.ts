import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const DataRightsRequestSchema = new Schema({
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
  requestType: { type: String, enum: ['access_export', 'account_deletion'], required: true },
  status: { type: String, enum: ['pending', 'in_review', 'approved', 'rejected', 'completed', 'cancelled'], default: 'pending', index: true },
  reason: { type: String, maxlength: 1000 }, resolutionNote: { type: String, maxlength: 1000 },
  reviewedBy: { type: Schema.Types.ObjectId, ref: 'Account' }, reviewedAt: Date, completedAt: Date,
}, { timestamps: true });
DataRightsRequestSchema.plugin(tenantIsolationPlugin);
DataRightsRequestSchema.pre('validate', function (this: any) {
  // Defence in depth: a request subject cannot be recorded as its own reviewer.
  if (this.accountId && this.reviewedBy && String(this.accountId) === String(this.reviewedBy)) {
    this.invalidate('reviewedBy', 'A data-rights request subject cannot review their own request.');
  }
});
DataRightsRequestSchema.index({ tenantId: 1, accountId: 1, requestType: 1, status: 1 });
export default mongoose.models.DataRightsRequest || mongoose.model('DataRightsRequest', DataRightsRequestSchema);
