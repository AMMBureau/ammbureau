import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertAuthTokenConsumeQuery, assertAuthTokenDocumentSaveAllowed } from '../authTokenLifecyclePolicy.mjs';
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

AuthTokenSchema.pre('save', function () {
  assertAuthTokenDocumentSaveAllowed(this.isNew);
});
for (const operation of ['updateOne', 'findOneAndUpdate'] as const) {
  AuthTokenSchema.pre(operation, function (this: any) {
    if (this.getOptions().upsert === true) throw new Error('AUTH_TOKEN_UPSERT_FORBIDDEN');
    assertAuthTokenConsumeQuery(this.getFilter(), this.getUpdate());
  });
}
for (const operation of ['update', 'updateMany', 'replaceOne', 'findOneAndReplace'] as const) {
  AuthTokenSchema.pre(operation as any, function () {
    throw new Error('AUTH_TOKEN_QUERY_OPERATION_FORBIDDEN');
  });
}

export default mongoose.models.AuthToken || mongoose.model('AuthToken', AuthTokenSchema);
