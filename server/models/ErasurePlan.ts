import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const CategorySchema = new Schema({
  key: { type: String, required: true }, label: { type: String, maxlength: 160 },
  count: { type: Number, min: 0, default: null },
  countCoverage: { type: String, enum: ['database_count','database_count_metadata_only','not_integrated','unknown'], default: 'unknown' },
  source: { type: String, maxlength: 200 }, status: { type: String, maxlength: 80 },
  sharedData: { type: Boolean, default: false },
  proposedAction: { type: String, enum: ['erase', 'anonymize', 'retain', 'manual_review'], required: true },
  policyBasis: { type: String, default: 'Policy not approved; action is pending legal/privacy review.' },
}, { _id: false });
const ErasurePlanSchema = new Schema({
  requestId: { type: Schema.Types.ObjectId, ref: 'DataRightsRequest', required: true, index: true },
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
  status: { type: String, enum: ['preview_only', 'blocked_by_hold', 'policy_blocked', 'approved_not_executable'], default: 'preview_only', index: true },
  categories: { type: [CategorySchema], default: [] }, holdIds: { type: [Schema.Types.ObjectId], default: [] },
  blockers: { type: [String], default: [] }, policyVersion: { type: String, default: 'unapproved' },
  policyInventoryVersion: { type: String, default: 'unapproved' }, inventoryComplete: { type: Boolean, default: false },
  executorAvailable: { type: Boolean, default: false }, retentionAutomationAvailable: { type: Boolean, default: false },
  backupPropagationAvailable: { type: Boolean, default: false }, receiptGenerationAvailable: { type: Boolean, default: false },
  policyApproved: { type: Boolean, default: false },
  previewedBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
  previewedAt: { type: Date, default: Date.now },
  approvals: [{ approverId: { type: Schema.Types.ObjectId, ref: 'Account' }, approvedAt: Date, note: String }],
  executedAt: Date, executionReceipt: { type: Schema.Types.Mixed },
}, { timestamps: true });
ErasurePlanSchema.plugin(tenantIsolationPlugin);
ErasurePlanSchema.index({ tenantId: 1, requestId: 1, createdAt: -1 });
export default mongoose.models.ErasurePlan || mongoose.model('ErasurePlan', ErasurePlanSchema);
