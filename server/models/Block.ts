import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const BlockSchema = new Schema({
  blockerId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
  blockedAccountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
}, { timestamps: true });
BlockSchema.plugin(tenantIsolationPlugin);
BlockSchema.index({ tenantId: 1, blockerId: 1, blockedAccountId: 1 }, { unique: true });
export default mongoose.models.Block || mongoose.model('Block', BlockSchema);
