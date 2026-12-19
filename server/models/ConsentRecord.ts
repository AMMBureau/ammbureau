import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const ConsentRecordSchema = new Schema({
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
  purpose: { type: String, enum: ['photo_sharing', 'marketing_communications', 'product_analytics'], required: true },
  decision: { type: String, enum: ['granted', 'withdrawn'], required: true },
  policyVersion: { type: String, trim: true, maxlength: 40, required: true },
  changedAt: { type: Date, default: Date.now, required: true },
  source: { type: String, enum: ['member_settings', 'profile_settings', 'system'], default: 'member_settings' },
}, { timestamps: true });
ConsentRecordSchema.plugin(tenantIsolationPlugin);
ConsentRecordSchema.index({ tenantId: 1, accountId: 1, purpose: 1, changedAt: -1 });
export default mongoose.models.ConsentRecord || mongoose.model('ConsentRecord', ConsentRecordSchema);
