import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { assertNoMemberLifecycleQueryUpdate } from '../lifecycleQueryUpdatePolicy.mjs';
const DiscoveryFieldVisibilitySchema = new Schema({ age: { type: Boolean, default: false }, gender: { type: Boolean, default: false }, country: { type: Boolean, default: false }, region: { type: Boolean, default: false }, language: { type: Boolean, default: false }, bio: { type: Boolean, default: false }, deenValues: { type: Boolean, default: false }, familyBackground: { type: Boolean, default: false }, marriageGoals: { type: Boolean, default: false } }, { _id: false, strict: 'throw' });
const MemberSchema = new Schema({
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true, immutable: true },
  displayName: { type: String, trim: true, maxlength: 80, required: true },
  age: { type: Number, min: 18, max: 100, validate: { validator: Number.isInteger, message: 'age must be a whole number of years' } }, gender: { type: String, enum: ['female','male','other','prefer_not_to_say'] },
  country: { type: String, trim: true, maxlength: 80 }, region: { type: String, trim: true, maxlength: 80 },
  language: { type: String, trim: true, maxlength: 60 }, bio: { type: String, maxlength: 2000, default: '' },
  deenValues: { type: String, maxlength: 1000, default: '' }, familyBackground: { type: String, maxlength: 1000, default: '' },
  marriageGoals: { type: String, maxlength: 1000, default: '' }, preferences: { type: Schema.Types.Mixed, default: {} },
  profileVisibility: { type: String, enum: ['members','private'], default: 'members' },
  discoveryFieldVisibility: { type: DiscoveryFieldVisibilitySchema, default: () => ({}) },
  discoveryBioVisible: { type: Boolean, default: false }, discoveryDeenVisible: { type: Boolean, default: false },
  discoveryFamilyVisible: { type: Boolean, default: false }, discoveryGoalsVisible: { type: Boolean, default: false },
  photoConsent: { type: Boolean, default: false }, photoConsentAt: Date, photoConsentRevokedAt: Date,
  verificationStatus: { type: String, enum: ['not_started','pending','verified','rejected'], default: 'not_started' },
  waliStatus: { type: String, enum: ['not_invited','invited','connected'], default: 'not_invited' },
  chapterId: { type: Schema.Types.ObjectId, ref: 'Chapter' },
}, { timestamps: true, versionKey: 'version', optimisticConcurrency: true });
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'] as const) {
  MemberSchema.pre(operation, function () { assertNoMemberLifecycleQueryUpdate(this.getUpdate()); });
}
for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {
  MemberSchema.pre(operation, function () { throw new Error('MEMBER_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE'); });
}
MemberSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('Member'); });
MemberSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('Member'); });
MemberSchema.plugin(tenantIsolationPlugin);
MemberSchema.index({ tenantId: 1, accountId: 1 }, { unique: true });
export default mongoose.models.Member || mongoose.model('Member', MemberSchema);
