import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
export type AMMBRole = 'master_admin' | 'admin' | 'chapter_admin' | 'candidate' | 'wali' | 'matchmaker' | 'counselor' | 'event_organizer';
const AccountSchema = new Schema({
  email: { type: String, required: true, lowercase: true, trim: true },
  tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true, immutable: true },
  demoBatchId: { type: String, index: true },
  isDemoData: { type: Boolean, default: false, index: true },
  platformRole: { type: String, enum: ['none','platform_admin'], default: 'none', index: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['master_admin','admin','chapter_admin','candidate','wali','matchmaker','counselor','event_organizer'], default: 'candidate', index: true },
  active: { type: Boolean, default: true }, emailVerifiedAt: Date,
  chapterId: { type: Schema.Types.ObjectId, ref: 'Chapter' },
  blockCount: { type: Number, min: 0 }, lastLoginAt: Date,
  sessionVersion: { type: Number, default: 0 },
  moderationSuspensionCaseId: { type: Schema.Types.ObjectId, ref: 'ModerationCase', default: undefined },
  mfaEnabled: { type: Boolean, default: false, index: true },
  mfaSecretEncrypted: { type: String, select: false },
  mfaPendingSecretEncrypted: { type: String, select: false },
  mfaPendingSecretExpiresAt: { type: Date, select: false },
  mfaRecoveryCodeHashes: { type: [String], default: [], select: false },
}, { timestamps: true });
AccountSchema.index({ tenantId: 1, email: 1 }, { unique: true });
AccountSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.Account || mongoose.model('Account', AccountSchema);
