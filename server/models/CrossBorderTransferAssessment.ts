import mongoose, { Schema } from 'mongoose';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertTransferConsentLifecycle } from '../transferConsentStatePolicy.mjs';
import { assertOnwardTransferEvidence } from '../onwardTransferEvidencePolicy.mjs';

const TransferConsentSchema = new Schema({
  status: { type: String, enum: ['valid', 'revoked', 'expired'], required: true },
  scope: { type: String, enum: ['cross-border-transfer'], required: true },
  recordId: { type: String, trim: true, maxlength: 128, required: true },
  noticeVersion: { type: String, trim: true, maxlength: 128, required: true },
  capturedAt: { type: Date, required: true },
  revokedAt: Date,
  revokedBy: { type: Schema.Types.ObjectId, ref: 'Account' },
}, { _id: false, strict: 'throw' });

const OnwardTransferSchema = new Schema({
  destinationCountry: { type: String, required: true, uppercase: true, match: /^[A-Z]{2,3}$/ },
  recipientId: { type: String, required: true, trim: true, maxlength: 256 },
  instrument: { type: String, required: true, trim: true, maxlength: 96 },
  legalBasis: { type: String, required: true, trim: true, maxlength: 256 },
  legalRuleSetVersion: { type: String, required: true, trim: true, maxlength: 64 },
  safeguardEvidenceId: { type: String, required: true, trim: true, maxlength: 128 },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
  approvedAt: { type: Date, required: true },
  requiresExplicitConsent: { type: Boolean, required: true },
  consentRecordId: { type: String, trim: true, maxlength: 128 },
  consentNoticeVersion: { type: String, trim: true, maxlength: 128 },
  consentCapturedAt: Date,
}, { _id: false, strict: 'throw' });

const CrossBorderTransferAssessmentSchema = new Schema({
  assessmentKey: { type: String, required: true, trim: true, minlength: 1, maxlength: 128, match: /^[A-Za-z0-9][A-Za-z0-9._:-]*$/, immutable: true },
  status: { type: String, enum: ['draft', 'pending_review', 'approved', 'suspended', 'revoked', 'expired'], default: 'draft', required: true, index: true },
  originCountry: { type: String, required: true, uppercase: true, match: /^[A-Z]{2,3}$/, immutable: true, immutable: true },
  destinationCountry: { type: String, required: true, uppercase: true, match: /^[A-Z]{2,3}$/, immutable: true },
  recipientId: { type: String, required: true, trim: true, maxlength: 256, immutable: true },
  recipientType: { type: String, enum: ['processor', 'subprocessor', 'controller', 'support-provider', 'hosting-provider', 'other'], required: true, immutable: true, immutable: true },
  purpose: { type: String, required: true, trim: true, maxlength: 512, immutable: true, immutable: true },
  dataCategories: { type: [{ type: String, trim: true, minlength: 1, maxlength: 128 }], required: true, validate: [(values: string[]) => Array.isArray(values) && values.length > 0 && new Set(values).size === values.length, 'Data categories must be non-empty and unique.'], immutable: true, immutable: true },
  processorIds: { type: [{ type: String, trim: true, minlength: 1, maxlength: 128 }], required: true, validate: [(values: string[]) => Array.isArray(values) && values.length > 0 && new Set(values).size === values.length, 'Processor IDs must be non-empty and unique.'], immutable: true, immutable: true },
  instrument: { type: String, enum: ['adequacy', 'approved-transfer-regulations', 'standard-contractual-clauses', 'binding-corporate-rules', 'approved-transfer-instrument', 'statutory-condition', 'explicit-consent'] },
  governingRegime: { type: String, required: true, trim: true, minlength: 2, maxlength: 96, match: /^[A-Z][A-Z0-9._:-]*$/, immutable: true, immutable: true },
  legalRuleSetVersion: { type: String, required: true, trim: true, minlength: 1, maxlength: 64, immutable: true },
  legalAssessmentId: { type: String, trim: true, maxlength: 128 },
  recipientContractId: { type: String, trim: true, maxlength: 128 },
  securityAssessmentId: { type: String, trim: true, maxlength: 128 },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'Account' },
  approvedAt: Date,
  expiresAt: Date,
  onwardTransfersApproved: { type: Boolean, default: false },
  onwardTransfers: { type: [OnwardTransferSchema], default: [] },
  securityControlsVerified: { type: Boolean, default: false },
  highRisk: { type: Boolean, default: false },
  dpiaStatus: { type: String, enum: ['not_required', 'draft', 'in_review', 'approved', 'rejected'] },
  consent: { type: TransferConsentSchema, default: undefined },
  revokedAt: Date,
  revokedBy: { type: Schema.Types.ObjectId, ref: 'Account' },
  revocationReason: { type: String, trim: true, maxlength: 1000 },
  reviewDueAt: Date,
  createdBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true },
}, { timestamps: true, strict: 'throw', minimize: false });

// Transfer endpoint and legal-scope identity is immutable: corrections require a new versioned assessment.\nCrossBorderTransferAssessmentSchema.plugin(tenantIsolationPlugin);
CrossBorderTransferAssessmentSchema.pre('validate', function (this: any) {
  try {
    const onwardTransferEdges = Array.from(this.onwardTransfers ?? []).map((edge: any) => {
      const plain = edge && typeof edge.toObject === 'function'
        ? edge.toObject({ depopulate: true, getters: false, virtuals: false })
        : edge;
      return plain && typeof plain === 'object'
        ? { ...plain, approvedBy: plain.approvedBy ? String(plain.approvedBy) : plain.approvedBy }
        : plain;
    });
    assertOnwardTransferEvidence(onwardTransferEdges, this.originCountry);
    if (Array.isArray(this.onwardTransfers) && this.onwardTransfers.length > 0 && this.onwardTransfersApproved !== true) {
      this.invalidate('onwardTransfersApproved', 'Every recorded onward-transfer edge requires assessment-level authorization.');
    }
  } catch (error) {
    this.invalidate('onwardTransfers', error instanceof Error ? error.message : 'Onward-transfer evidence is invalid.');
  }
  if (this.originCountry && this.destinationCountry && this.originCountry === this.destinationCountry) {
    this.invalidate('destinationCountry', 'Origin and destination must differ for a cross-border assessment.');
  }
  if (this.status === 'approved') {
    for (const field of ['instrument', 'legalAssessmentId', 'recipientContractId', 'securityAssessmentId', 'approvedBy', 'approvedAt', 'expiresAt']) {
      if (!this.get(field)) this.invalidate(field, 'Approved assessments require complete legal, contract, security and approval evidence.');
    }
    if (this.approvedAt && this.expiresAt && this.expiresAt <= this.approvedAt) this.invalidate('expiresAt', 'Assessment expiry must be later than approval.');
    if (this.createdBy && this.approvedBy && String(this.createdBy) === String(this.approvedBy)) this.invalidate('approvedBy', 'The assessment creator cannot approve their own transfer assessment.');
    if (this.onwardTransfersApproved !== true) this.invalidate('onwardTransfersApproved', 'Onward transfer approval is required.');
    if (this.securityControlsVerified !== true) this.invalidate('securityControlsVerified', 'Security controls must be verified.');
    if (this.highRisk === true && this.dpiaStatus !== 'approved') this.invalidate('dpiaStatus', 'High-risk transfers require an approved DPIA.');
    if (this.instrument === 'explicit-consent') {
      const consent = this.consent;
      if (!consent || consent.status !== 'valid' || consent.scope !== 'cross-border-transfer' || !consent.recordId || !consent.noticeVersion || !consent.capturedAt) {
        this.invalidate('consent', 'Explicit-consent assessments require current, scoped consent evidence.');
      }
    }
  }
  if (this.status === 'revoked' && (!this.revokedAt || !this.revokedBy || !this.revocationReason)) {
    this.invalidate('revokedAt', 'Revoked assessments require actor, timestamp and reason.');
  }
  if (this.consent) {
    try {
      assertTransferConsentLifecycle({
        status: this.consent.status,
        capturedAt: this.consent.capturedAt,
        revokedAt: this.consent.revokedAt ?? null,
        revokedBy: this.consent.revokedBy ? String(this.consent.revokedBy) : null,
        assessmentStatus: this.status,
        instrument: this.instrument ?? null,
        approvedAt: this.approvedAt ?? null,
      });
    } catch (error) {
      this.invalidate('consent', error instanceof Error ? error.message : 'Consent lifecycle evidence is inconsistent.');
    }
  }
});
CrossBorderTransferAssessmentSchema.index({ tenantId: 1, assessmentKey: 1 }, { unique: true });
CrossBorderTransferAssessmentSchema.index({ tenantId: 1, status: 1, expiresAt: 1 });
CrossBorderTransferAssessmentSchema.index({ tenantId: 1, originCountry: 1, destinationCountry: 1, recipientId: 1 });

// Lifecycle state must pass document validation and the consent/onward-transfer
// invariants above. Query updates bypass document validation by default, so deny
// every query-level mutation and require callers to load, authorize and save a
// tenant-scoped document instead.
for (const operation of ['updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace'] as const) {
  CrossBorderTransferAssessmentSchema.pre(operation, function () {
    throw new Error('CROSSBORDERTRANSFERASSESSMENT_LIFECYCLE_QUERY_MUTATION_FORBIDDEN');
  });
}
CrossBorderTransferAssessmentSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('CrossBorderTransferAssessment'); });
CrossBorderTransferAssessmentSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('CrossBorderTransferAssessment'); });
for (const operation of ['deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  CrossBorderTransferAssessmentSchema.pre(operation, function () {
    throw new Error('CROSSBORDERTRANSFERASSESSMENT_LIFECYCLE_DELETE_FORBIDDEN');
  });
}
CrossBorderTransferAssessmentSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('CROSSBORDERTRANSFERASSESSMENT_LIFECYCLE_DELETE_FORBIDDEN');
});
export default mongoose.models.CrossBorderTransferAssessment ||
  mongoose.model('CrossBorderTransferAssessment', CrossBorderTransferAssessmentSchema);
