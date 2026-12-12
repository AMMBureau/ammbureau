import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const NotificationOutboxSchema = new Schema({
  recipientAccountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true },
  category: { type: String, enum: ['introduction', 'wali', 'counseling', 'event', 'security', 'system'], required: true, index: true },
  title: { type: String, trim: true, maxlength: 140, required: true },
  body: { type: String, trim: true, maxlength: 2000, required: true },
  actionUrl: { type: String, trim: true, maxlength: 300 },
  idempotencyKey: { type: String, trim: true, maxlength: 180, required: true },
  readAt: Date,
  emailStatus: { type: String, enum: ['pending', 'processing', 'sent', 'skipped', 'failed'], default: 'pending', index: true },
  emailAttempts: { type: Number, default: 0 }, emailLastAttemptAt: Date,
  emailLeaseToken: { type: String, maxlength: 64 }, emailSentAt: Date, emailNextAttemptAt: Date,
  emailErrorCode: { type: String, maxlength: 80 },
  isDemoData: { type: Boolean, default: false, index: true }, demoBatchId: { type: String, index: true },
}, { timestamps: true });
NotificationOutboxSchema.plugin(tenantIsolationPlugin);
NotificationOutboxSchema.index({ tenantId: 1, recipientAccountId: 1, createdAt: -1 });
NotificationOutboxSchema.index({ tenantId: 1, idempotencyKey: 1 }, { unique: true });
NotificationOutboxSchema.index({ tenantId: 1, emailStatus: 1, emailNextAttemptAt: 1 });
export default mongoose.models.NotificationOutbox || mongoose.model('NotificationOutbox', NotificationOutboxSchema);
