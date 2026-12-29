import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';

const PartnerSupportPackageSchema = new Schema({
  packageId: { type: String, required: true, immutable: true, trim: true, match: /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/ },
  version: { type: Number, required: true, immutable: true, min: 1, validate: Number.isSafeInteger },
  category: { type: String, required: true, immutable: true, enum: [
    'donation', 'grant', 'sponsorship', 'in_kind', 'recoverable_grant',
  ] },
  title: { type: String, required: true, immutable: true, trim: true, maxlength: 120 },
  deliverables: { type: [{ type: String, trim: true, maxlength: 240 }], required: true, immutable: true, validate: {
    validator: (items: string[]) => Array.isArray(items) && items.length >= 1 && items.length <= 20 &&
      items.every(item => typeof item === 'string' && item.length > 0) && new Set(items).size === items.length,
    message: 'Support package deliverables must be unique, non-empty and bounded.',
  } },
  restriction: { type: String, immutable: true, trim: true, maxlength: 500, default: null },
  expiresAt: { type: Date, immutable: true, default: null },
  receiptRequired: { type: Boolean, required: true, immutable: true },
  reportingCadence: { type: String, required: true, immutable: true, enum: [
    'none', 'quarterly', 'semiannual', 'annual', 'at_completion',
  ] },
  financialReturnPromised: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  repaymentTermsDocumented: { type: Boolean, required: true, immutable: true, default: false },
  memberDataAccess: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  safetyInfluence: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  moderationInfluence: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  verificationInfluence: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  matchingInfluence: { type: Boolean, required: true, immutable: true, enum: [false], default: false },
  createdBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
}, { timestamps: true, versionKey: false, strict: 'throw' });

PartnerSupportPackageSchema.plugin(tenantIsolationPlugin);
PartnerSupportPackageSchema.index(
  { tenantId: 1, packageId: 1, version: 1 },
  { unique: true, name: 'tenant_unique_partner_support_package_version' }
);
PartnerSupportPackageSchema.index({ tenantId: 1, packageId: 1, createdAt: -1 });

PartnerSupportPackageSchema.pre('validate', function () {
  if (this.category === 'grant' && !this.restriction) {
    this.invalidate('restriction', 'Restricted grants require explicit restriction terms.');
  }
  if (this.category === 'recoverable_grant' && this.repaymentTermsDocumented !== true) {
    this.invalidate('repaymentTermsDocumented', 'Recoverable grants require documented repayment terms.');
  }
  if (this.category !== 'recoverable_grant' && this.repaymentTermsDocumented === true) {
    this.invalidate('repaymentTermsDocumented', 'Repayment terms are only valid for recoverable grants.');
  }
  if (this.financialReturnPromised !== false || this.memberDataAccess !== false ||
      this.safetyInfluence !== false || this.moderationInfluence !== false ||
      this.verificationInfluence !== false || this.matchingInfluence !== false) {
    this.invalidate('financialReturnPromised', 'Support packages cannot promise returns or grant member, safety or moderation privileges.');
  }
});

PartnerSupportPackageSchema.pre('save', function () {
  if (!this.isNew) throw new Error('PARTNER_SUPPORT_PACKAGE_VERSION_APPEND_ONLY');
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace',
  'deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove', 'insertMany'] as const) {
  PartnerSupportPackageSchema.pre(operation as any, function () {
    throw new Error('PARTNER_SUPPORT_PACKAGE_VERSION_APPEND_ONLY');
  });
}
PartnerSupportPackageSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('PARTNER_SUPPORT_PACKAGE_VERSION_APPEND_ONLY');
});
PartnerSupportPackageSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('PartnerSupportPackage'); });
PartnerSupportPackageSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('PartnerSupportPackage'); });

export default mongoose.models.PartnerSupportPackage ||
  mongoose.model('PartnerSupportPackage', PartnerSupportPackageSchema);
