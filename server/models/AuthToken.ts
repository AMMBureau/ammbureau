import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const AuthTokenSchema = new Schema({
  // Token identity, ownership, purpose and lifetime are fixed at issuance.
  // Only consumedAt may change during the one-time token lifecycle.
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true, immutable: true },
  tokenHash: { type: String, required: true, unique: true, immutable: true },
  purpose: { type: String, enum: ['email_verification', 'password_reset'], required: true, immutable: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 }, immutable: true },
  consumedAt: { type: Date },
}, { timestamps: true });
AuthTokenSchema.plugin(tenantIsolationPlugin);
AuthTokenSchema.index({ tenantId: 1, accountId: 1, purpose: 1, consumedAt: 1 });
export default mongoose.models.AuthToken || mongoose.model('AuthToken', AuthTokenSchema);
