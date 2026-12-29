import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';

const BlockSchema = new Schema({
  blockerId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
  blockedAccountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
}, { timestamps: true, versionKey: 'version', optimisticConcurrency: true });

for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate']) {
  BlockSchema.pre(operation, function () {
    throw new Error('MEMBER_SAFETY_BLOCK_QUERY_UPDATE_FORBIDDEN_USE_TRANSACTIONAL_SERVICE');
  });
}
for (const operation of ['replaceOne', 'findOneAndReplace']) {
  BlockSchema.pre(operation, function () {
    throw new Error('MEMBER_SAFETY_BLOCK_REPLACEMENT_FORBIDDEN');
  });
}
BlockSchema.static('bulkWrite', function () {
  assertLifecycleBulkWriteForbidden('Block');
});
BlockSchema.static('bulkSave', function () {
  assertLifecycleBulkWriteForbidden('Block');
});
BlockSchema.plugin(tenantIsolationPlugin);
BlockSchema.index({ tenantId: 1, blockerId: 1, blockedAccountId: 1 }, { unique: true });

export default mongoose.models.Block || mongoose.model('Block', BlockSchema);
