import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { assertNoWaliRelationshipLifecycleQueryUpdate } from '../lifecycleQueryUpdatePolicy.mjs';

export const WALI_CONSENT_SCOPES = [
  'review-introductions',
  'coordinate-meetings',
  'receive-safety-notices',
] as const;

const WaliRelationshipSchema = new Schema({
  memberId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
  waliAccountId: { type: Schema.Types.ObjectId, ref: 'Account' },
  waliEmail: { type: String, lowercase: true, trim: true },
  waliName: { type: String, trim: true },
  relationship: { type: String, trim: true },
  status: { type: String, enum: ['invited', 'connected', 'revoked'], default: 'invited' },
  consentAt: Date,
  consentExpiresAt: Date,
  requestedScopes: { type: [{ type: String, enum: WALI_CONSENT_SCOPES }], default: [] },
  grantedScopes: { type: [{ type: String, enum: WALI_CONSENT_SCOPES }], default: [] },
}, { timestamps: true, versionKey: 'version', optimisticConcurrency: true });

/**
 * Fails closed for missing/invalid expiry, wrong tenant, non-connected status,
 * and scopes that were not both requested and granted. Callers must derive
 * tenant and scope from authenticated server context; this is not route auth.
 */
WaliRelationshipSchema.methods.hasActiveConsent = function (
  requestedScope: string,
  tenantId: string,
  now: Date = new Date(),
): boolean {
  if (
    typeof requestedScope !== 'string' ||
    !WALI_CONSENT_SCOPES.includes(requestedScope as typeof WALI_CONSENT_SCOPES[number]) ||
    typeof tenantId !== 'string' || !tenantId ||
    !this.tenantId || String(this.tenantId) !== tenantId ||
    this.status !== 'connected' ||
    !(this.consentAt instanceof Date) || !Number.isFinite(this.consentAt.getTime()) ||
    !(this.consentExpiresAt instanceof Date) || !Number.isFinite(this.consentExpiresAt.getTime()) ||
    !(now instanceof Date) || !Number.isFinite(now.getTime()) ||
    this.consentAt.getTime() > now.getTime() ||
    this.consentExpiresAt.getTime() <= now.getTime() ||
    this.consentExpiresAt.getTime() <= this.consentAt.getTime() ||
    !Array.isArray(this.grantedScopes) || !Array.isArray(this.requestedScopes) ||
    !this.grantedScopes.includes(requestedScope) || !this.requestedScopes.includes(requestedScope)
  ) return false;
  return true;
};

for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'] as const) {
  WaliRelationshipSchema.pre(operation, function () { assertNoWaliRelationshipLifecycleQueryUpdate(this.getUpdate()); });
}
for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {
  WaliRelationshipSchema.pre(operation, function () { throw new Error('WALIRELATIONSHIP_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE'); });
}
WaliRelationshipSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('WaliRelationship'); });
WaliRelationshipSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('WaliRelationship'); });
WaliRelationshipSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.WaliRelationship || mongoose.model('WaliRelationship', WaliRelationshipSchema);
