import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const AuthTokenSchema = new Schema({
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
  tokenHash: { type: String, required: true, unique: true },
  purpose: { type: String, enum: ['email_verification', 'password_reset'], required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }, consumedAt: { type: Date },
}, { timestamps: true });
AuthTokenSchema.plugin(tenantIsolationPlugin);
AuthTokenSchema.index({ tenantId: 1, accountId: 1, purpose: 1, consumedAt: 1 });
export default mongoose.models.AuthToken || mongoose.model('AuthToken', AuthTokenSchema);
