import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';

export const WALI_CONSENT_SCOPES = [
  'review-introductions',
  'coordinate-meetings',
  'receive-safety-notices',
] as const;

const WaliRelationshipSchema = new Schema({
  memberId: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
  waliAccountId: { type: Schema.Types.ObjectId, ref: 'Account' },
  waliEmail: { type: String, lowercase: true, trim: true },
  waliName: { type: String, trim: true },
  relationship: { type: String, trim: true },
  status: { type: String, enum: ['invited', 'connected', 'revoked'], default: 'invited' },
  // Legacy consentAt is retained for compatibility; new consent grants must
  // also persist an explicit expiry and the exact scopes the member approved.
  consentAt: Date,
  consentExpiresAt: Date,
  requestedScopes: {
    type: [{ type: String, enum: WALI_CONSENT_SCOPES }],
    default: [],
  },
  grantedScopes: {
    type: [{ type: String, enum: WALI_CONSENT_SCOPES }],
    default: [],
  },
}, { timestamps: true });

/**
 * A persisted relationship is active only while tenant scope, connected status,
 * consent timestamp, expiry and requested grant scope all agree. This helper
 * deliberately fails closed for legacy connected records without expiry data.
 *
 * Callers must still derive tenantId and scope from authenticated server
 * context; this method is not a substitute for route authorization.
 */
WaliRelationshipSchema.methods.hasActiveConsent = function (
  requestedScope: string,
  tenantId: string,
  now: Date = new Date(),
): boolean {
  if (
    typeof requestedScope !== 'string' ||
    !WALI_CONSENT_SCOPES.includes(requestedScope as typeof WALI_CONSENT_SCOPES[number]) ||
    typeof tenantId !== 'string' ||
    !tenantId ||
    !this.tenantId ||
    String(this.tenantId) !== tenantId ||
    this.status !== 'connected' ||
    !(this.consentAt instanceof Date) ||
    !Number.isFinite(this.consentAt.getTime()) ||
    !(this.consentExpiresAt instanceof Date) ||
    !Number.isFinite(this.consentExpiresAt.getTime()) ||
    !(now instanceof Date) ||
    !Number.isFinite(now.getTime()) ||
    this.consentExpiresAt.getTime() <= now.getTime() ||
    this.consentExpiresAt.getTime() <= this.consentAt.getTime() ||
    !Array.isArray(this.grantedScopes) ||
    !Array.isArray(this.requestedScopes) ||
    !this.grantedScopes.includes(requestedScope) ||
    !this.requestedScopes.includes(requestedScope)
  ) return false;
  return true;
};

WaliRelationshipSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.WaliRelationship || mongoose.model('WaliRelationship', WaliRelationshipSchema);
