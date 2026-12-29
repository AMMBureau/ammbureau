import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';

const ALLOWED_SCOPES = [
  'profile:read:public', 'chapters:read:public', 'events:read:public',
  'commerce:orders:read', 'commerce:orders:write', 'commerce:refunds:create',
  'webhooks:manage', 'developer:usage:read',
];

const DeveloperOAuthTokenCredentialSchema = new Schema({
  clientId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  familyId: { type: String, required: true, immutable: true, match: /^[a-f0-9]{32}$/ },
  tokenHash: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
  tokenKind: { type: String, required: true, immutable: true, enum: ['access', 'refresh'] },
  scopes: { type: [{ type: String, enum: ALLOWED_SCOPES }], required: true, immutable: true, validate: {
    validator: (items: string[]) => Array.isArray(items) && items.length >= 1 && items.length <= 8 &&
      new Set(items).size === items.length,
    message: 'OAuth token scopes must be unique, allowlisted and bounded.',
  } },
  issuedAtSeconds: { type: Number, required: true, immutable: true, min: 0, validate: Number.isSafeInteger },
  expiresAtSeconds: { type: Number, required: true, immutable: true, min: 1, validate: Number.isSafeInteger },
  consumedAtSeconds: { type: Number, default: null, min: 0, validate: value => value === null || Number.isSafeInteger(value) },
  revokedAtSeconds: { type: Number, default: null, min: 0, validate: value => value === null || Number.isSafeInteger(value) },
  rotationCounter: { type: Number, required: true, min: 0, max: 1000000, validate: Number.isSafeInteger, default: 0 },
  status: { type: String, required: true, enum: ['active', 'consumed', 'revoked'], default: 'active' },
}, { timestamps: true, versionKey: 'version', optimisticConcurrency: true, strict: 'throw' });

DeveloperOAuthTokenCredentialSchema.plugin(tenantIsolationPlugin);
DeveloperOAuthTokenCredentialSchema.index(
  { tenantId: 1, tokenHash: 1 },
  { unique: true, name: 'tenant_unique_developer_oauth_token_hash' }
);
DeveloperOAuthTokenCredentialSchema.index({ tenantId: 1, clientId: 1, tokenKind: 1, status: 1, expiresAtSeconds: 1 });
DeveloperOAuthTokenCredentialSchema.index({ tenantId: 1, familyId: 1, tokenKind: 1, rotationCounter: 1 });

// Expired credentials are intentionally retained as bounded replay/revocation evidence;
// do not add a TTL index that silently erases token-family history.
DeveloperOAuthTokenCredentialSchema.pre('validate', function () {
  if (!Number.isSafeInteger(this.issuedAtSeconds) || !Number.isSafeInteger(this.expiresAtSeconds) ||
      this.issuedAtSeconds < 0 || this.expiresAtSeconds <= this.issuedAtSeconds) {
    this.invalidate('expiresAtSeconds', 'OAuth credential expiry must follow its issuance time.');
  }
  if (this.tokenKind === 'access' && (this.consumedAtSeconds !== null || this.rotationCounter !== 0)) {
    this.invalidate('tokenKind', 'Access tokens cannot be consumed or rotated as refresh credentials.');
  }
  if (this.tokenKind === 'refresh' && this.consumedAtSeconds !== null &&
      this.status !== 'consumed' && this.status !== 'revoked') {
    this.invalidate('status', 'A consumed refresh credential must be consumed or subsequently revoked.');
  }
  if (this.revokedAtSeconds !== null && this.status !== 'revoked') {
    this.invalidate('status', 'A revoked OAuth credential must have revoked status.');
  }
  if (this.status === 'consumed' && (this.tokenKind !== 'refresh' || this.consumedAtSeconds === null)) {
    this.invalidate('status', 'Only a consumed refresh credential may use consumed status.');
  }
});

DeveloperOAuthTokenCredentialSchema.pre('save', function () {
  if (!this.isNew) throw new Error('OAUTH_TOKEN_CREDENTIAL_LIFECYCLE_REQUIRES_CONTROLLED_CAS');
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace',
  'deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove', 'insertMany'] as const) {
  DeveloperOAuthTokenCredentialSchema.pre(operation as any, function () {
    throw new Error('OAUTH_TOKEN_CREDENTIAL_LIFECYCLE_REQUIRES_CONTROLLED_CAS');
  });
}
DeveloperOAuthTokenCredentialSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('OAUTH_TOKEN_CREDENTIAL_DELETE_FORBIDDEN');
});
DeveloperOAuthTokenCredentialSchema.static('bulkWrite', function () {
  assertLifecycleBulkWriteForbidden('DeveloperOAuthTokenCredential');
});
DeveloperOAuthTokenCredentialSchema.static('bulkSave', function () {
  assertLifecycleBulkWriteForbidden('DeveloperOAuthTokenCredential');
});

export default mongoose.models.DeveloperOAuthTokenCredential ||
  mongoose.model('DeveloperOAuthTokenCredential', DeveloperOAuthTokenCredentialSchema);
