import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { currentTenant } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';

const OAUTH_TOKEN_MUTATION_QUERY_MAX_TIME_MS = 10_000;
const OAUTH_FAMILY_REVOCATION_QUERY_MAX_TIME_MS = OAUTH_TOKEN_MUTATION_QUERY_MAX_TIME_MS;
const MAX_OAUTH_FAMILY_CREDENTIALS = 100;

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


function snapshotRefreshMutationInput(input: any, allowed: string[], session: any) {
  try {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error();
    const prototype = Object.getPrototypeOf(input);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(input);
    if (keys.some(key => typeof key !== 'string' || !allowed.includes(key))) throw new Error();
    const value: Record<string, any> = Object.create(null);
    for (const key of keys as string[]) {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor || !Object.hasOwn(descriptor, 'value') || !descriptor.enumerable) throw new Error();
      value[key] = descriptor.value;
    }
    const scope = currentTenant();
    if (!session || typeof session !== 'object' ||
        typeof value.tenantId !== 'string' || !/^[a-fA-F0-9]{24}$/.test(value.tenantId) ||
        !scope || String(scope.tenantId) !== value.tenantId ||
        typeof value.clientId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value.clientId) ||
        typeof value.familyId !== 'string' || !/^[a-f0-9]{32}$/.test(value.familyId) ||
        !Number.isSafeInteger(value.nowSeconds) || value.nowSeconds < 0) throw new Error();
    return { ...value, tenantObjectId: new mongoose.Types.ObjectId(value.tenantId), session };
  } catch {
    throw new TypeError('OAUTH_TOKEN_CREDENTIAL_MUTATION_CONTEXT_INVALID');
  }
}

DeveloperOAuthTokenCredentialSchema.static('consumeOneTime', async function (this: any, input: any, session: any) {
  const args = snapshotRefreshMutationInput(input, [
    'tenantId', 'clientId', 'familyId', 'tokenHash', 'expectedRotationCounter', 'expectedVersion', 'nowSeconds',
  ], session);
  if (typeof args.tokenHash !== 'string' || !/^[a-f0-9]{64}$/.test(args.tokenHash) ||
      !Number.isSafeInteger(args.expectedRotationCounter) || args.expectedRotationCounter < 0 ||
      args.expectedRotationCounter >= 1000000 ||
      !Number.isSafeInteger(args.expectedVersion) || args.expectedVersion < 0) {
    throw new TypeError('OAUTH_TOKEN_REFRESH_CAS_INPUT_INVALID');
  }
  const result = await this.collection.findOneAndUpdate({
    tenantId: args.tenantObjectId,
    clientId: args.clientId,
    familyId: args.familyId,
    tokenHash: args.tokenHash,
    tokenKind: 'refresh',
    status: 'active',
    consumedAtSeconds: null,
    revokedAtSeconds: null,
    rotationCounter: args.expectedRotationCounter,
    version: args.expectedVersion,
  }, {
    $set: { status: 'consumed', consumedAtSeconds: args.nowSeconds, updatedAt: new Date(args.nowSeconds * 1000) },
    $inc: { version: 1 },
  }, { session: args.session, returnDocument: 'after', maxTimeMS: OAUTH_TOKEN_MUTATION_QUERY_MAX_TIME_MS });
  if (result && Object.prototype.hasOwnProperty.call(result, 'value')) return result.value ?? null;
  return result ?? null;
});

DeveloperOAuthTokenCredentialSchema.static('revokeFamily', async function (this: any, input: any, session: any) {
  const args = snapshotRefreshMutationInput(input, [
    'tenantId', 'clientId', 'familyId', 'nowSeconds',
  ], session);
  const query = this.collection.find({
    tenantId: args.tenantObjectId,
    clientId: args.clientId,
    familyId: args.familyId,
    status: 'active',
  }, {
    session: args.session,
    projection: { _id: 1, status: 1, tokenKind: 1, consumedAtSeconds: 1, revokedAtSeconds: 1, version: 1 },
  });
  if (!query || typeof query.limit !== 'function' ||
      typeof query.maxTimeMS !== 'function' || typeof query.toArray !== 'function') {
    throw new TypeError('OAUTH_TOKEN_FAMILY_QUERY_ADAPTER_INVALID');
  }
  const boundedQuery = query.limit(MAX_OAUTH_FAMILY_CREDENTIALS + 1);
  if (!boundedQuery || typeof boundedQuery.maxTimeMS !== 'function') {
    throw new TypeError('OAUTH_TOKEN_FAMILY_QUERY_ADAPTER_INVALID');
  }
  const rows = await boundedQuery.maxTimeMS(OAUTH_FAMILY_REVOCATION_QUERY_MAX_TIME_MS).toArray();
  if (!Array.isArray(rows) || rows.length > MAX_OAUTH_FAMILY_CREDENTIALS) {
    throw new Error('OAUTH_TOKEN_FAMILY_REVOCATION_LIMIT_EXCEEDED');
  }
  let revokedCount = 0;
  for (const row of rows) {
    if (!row?._id || row.status !== 'active' || !['access', 'refresh'].includes(row.tokenKind) ||
        row.consumedAtSeconds !== null || row.revokedAtSeconds !== null ||
        !Number.isSafeInteger(row.version) || row.version < 0) {
      throw new Error('OAUTH_TOKEN_FAMILY_REVOCATION_RECORD_INVALID');
    }
    const result = await this.collection.updateOne({
      _id: row._id,
      tenantId: args.tenantObjectId,
      clientId: args.clientId,
      familyId: args.familyId,
      status: 'active',
      consumedAtSeconds: null,
      revokedAtSeconds: null,
      version: row.version,
    }, {
      $set: { status: 'revoked', revokedAtSeconds: args.nowSeconds, updatedAt: new Date(args.nowSeconds * 1000) },
      $inc: { version: 1 },
    }, { session: args.session, maxTimeMS: OAUTH_TOKEN_MUTATION_QUERY_MAX_TIME_MS });
    const matched = result?.matchedCount ?? result?.result?.n ?? 0;
    if (matched !== 1) throw new Error('OAUTH_TOKEN_FAMILY_REVOCATION_CONFLICT');
    revokedCount += 1;
  }
  return revokedCount;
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
