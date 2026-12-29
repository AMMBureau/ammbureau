import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { currentTenant } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { assertSafeAuthorizationCodeConsumptionQuery, buildAuthorizationCodeConsumption } from '../developerAuthorizationCodeConsumptionPolicy.mjs';
import { isAuthorizationCodeRedemptionCandidate } from '../developerAuthorizationCodePolicy.mjs';

const approvedQueries = new WeakSet<object>();

const DeveloperAuthorizationCodeSchema = new Schema({
  clientId: { type: String, required: true, immutable: true, maxlength: 128 },
  codeHash: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
  redirectUri: { type: String, required: true, immutable: true, maxlength: 2048 },
  codeChallenge: { type: String, required: true, immutable: true, match: /^[A-Za-z0-9_-]{43}$/ },
  codeChallengeMethod: { type: String, required: true, immutable: true, enum: ['S256'] },
  scopes: { type: [{ type: String, required: true }], required: true, immutable: true },
  expiresAt: { type: Date, required: true, immutable: true, index: true },
  consumedAt: { type: Date, default: null },
  status: { type: String, enum: ['issued', 'consumed', 'revoked'], default: 'issued', required: true, index: true },
}, { timestamps: true, versionKey: 'version', optimisticConcurrency: true });

DeveloperAuthorizationCodeSchema.plugin(tenantIsolationPlugin);
DeveloperAuthorizationCodeSchema.index({ tenantId: 1, codeHash: 1 }, { unique: true });
DeveloperAuthorizationCodeSchema.index({ tenantId: 1, clientId: 1, status: 1, expiresAt: 1 });

DeveloperAuthorizationCodeSchema.pre('insertMany', function () { throw new Error('OAUTH_CODE_ISSUANCE_REQUIRES_CONTROLLED_CREATE'); });
DeveloperAuthorizationCodeSchema.pre('save', function () {
  if (!this.isNew && (this.isModified('status') || this.isModified('consumedAt'))) {
    throw new Error('OAUTH_CODE_CONSUMPTION_REQUIRES_ATOMIC_COMPARE_AND_SET');
  }
});
DeveloperAuthorizationCodeSchema.pre('findOneAndUpdate', function () {
  if (!approvedQueries.has(this)) throw new Error('OAUTH_CODE_LIFECYCLE_MUTATION_REQUIRES_ATOMIC_CONSUME');
  assertSafeAuthorizationCodeConsumptionQuery(this.getFilter(), this.getUpdate());
});
for (const operation of ['update', 'updateOne', 'updateMany', 'replaceOne', 'findOneAndReplace'] as const) {
  DeveloperAuthorizationCodeSchema.pre(operation, function () {
    throw new Error('OAUTH_CODE_LIFECYCLE_MUTATION_REQUIRES_ATOMIC_CONSUME');
  });
}
for (const operation of ['deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  DeveloperAuthorizationCodeSchema.pre(operation, function () {
    throw new Error('OAUTH_CODE_DELETE_FORBIDDEN');
  });
}
DeveloperAuthorizationCodeSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('DeveloperAuthorizationCode'); });
DeveloperAuthorizationCodeSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('DeveloperAuthorizationCode'); });

DeveloperAuthorizationCodeSchema.static('consumeOneTime', function (input: any) {
  const scope = currentTenant();
  if (!scope) throw new Error('Tenant context is required for OAuth code consumption.');
  if (!input || typeof input !== 'object' || !isAuthorizationCodeRedemptionCandidate(input.candidate)) {
    throw new Error('OAUTH_CODE_PKCE_REDEMPTION_CANDIDATE_REQUIRED');
  }
  const command = buildAuthorizationCodeConsumption(input, scope.tenantId);
  const query = this.findOneAndUpdate(command.filter, command.update, {
    new: true, runValidators: true, context: 'query',
  });
  approvedQueries.add(query);
  return query.exec();
});

export default mongoose.models.DeveloperAuthorizationCode ||
  mongoose.model('DeveloperAuthorizationCode', DeveloperAuthorizationCodeSchema);
