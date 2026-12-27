import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertAppendOnlyRecordMutationAllowed, assertAppendOnlyRecordMutationForbidden } from '../appendOnlyRecordPolicy.mjs';
const ConsentRecordSchema = new Schema({
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true, immutable: true },
  purpose: { type: String, enum: ['photo_sharing', 'marketing_communications', 'product_analytics'], required: true },
  decision: { type: String, enum: ['granted', 'withdrawn'], required: true },
  policyVersion: { type: String, trim: true, maxlength: 40, required: true },
  changedAt: { type: Date, default: Date.now, required: true },
  source: { type: String, enum: ['member_settings', 'profile_settings', 'system'], default: 'member_settings' },
}, { timestamps: true });
ConsentRecordSchema.plugin(tenantIsolationPlugin);
ConsentRecordSchema.index({ tenantId: 1, accountId: 1, purpose: 1, changedAt: -1 });

ConsentRecordSchema.pre('save', function () {
  assertAppendOnlyRecordMutationAllowed(this.isNew);
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace', 'deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  ConsentRecordSchema.pre(operation, function () {
    assertAppendOnlyRecordMutationForbidden();
  });
}
ConsentRecordSchema.pre('deleteOne', { document: true, query: false }, function () {
  assertAppendOnlyRecordMutationForbidden();
});
ConsentRecordSchema.static('bulkWrite', function () {
  assertAppendOnlyRecordMutationForbidden();
});
ConsentRecordSchema.static('bulkSave', function () {
  assertAppendOnlyRecordMutationForbidden();
});
export default mongoose.models.ConsentRecord || mongoose.model('ConsentRecord', ConsentRecordSchema);
