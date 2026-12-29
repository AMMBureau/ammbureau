import mongoose, { Schema } from 'mongoose';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertNotificationOutboxLifecycle, assertNoNotificationOutboxLifecycleQueryUpdate } from '../notificationOutboxLifecyclePolicy.mjs';
const NotificationOutboxSchema = new Schema({
  recipientAccountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true, immutable: true },
  category: { type: String, enum: ['introduction', 'wali', 'counseling', 'event', 'security', 'system'], required: true, index: true },
  title: { type: String, trim: true, maxlength: 140, required: true },
  body: { type: String, trim: true, maxlength: 2000, required: true },
  actionUrl: { type: String, trim: true, maxlength: 300 },
  idempotencyKey: { type: String, trim: true, maxlength: 180, required: true, immutable: true },
  readAt: Date,
  emailStatus: { type: String, enum: ['pending', 'processing', 'sent', 'skipped', 'failed'], default: 'pending', index: true },
  emailAttempts: { type: Number, default: 0, min: 0, max: 100 }, emailLastAttemptAt: Date,
  emailLeaseToken: { type: String, maxlength: 64 }, emailLeaseExpiresAt: Date, emailSentAt: Date, emailNextAttemptAt: Date,
  emailErrorCode: { type: String, maxlength: 80 },
  isDemoData: { type: Boolean, default: false, index: true }, demoBatchId: { type: String, index: true },
}, { timestamps: true, versionKey: 'version', optimisticConcurrency: true });
NotificationOutboxSchema.plugin(tenantIsolationPlugin);
NotificationOutboxSchema.pre('validate', function (this: any) {
  try {
    assertNotificationOutboxLifecycle({
      emailStatus: this.emailStatus,
      emailAttempts: this.emailAttempts,
      emailLastAttemptAt: this.emailLastAttemptAt,
      emailNextAttemptAt: this.emailNextAttemptAt,
      emailLeaseToken: this.emailLeaseToken,
      emailLeaseExpiresAt: this.emailLeaseExpiresAt,
      emailSentAt: this.emailSentAt,
      emailErrorCode: this.emailErrorCode,
    });
  } catch {
    // Never inspect thrown values: a hostile Proxy can make prototype/property reads execute code.
    this.invalidate('emailStatus', 'Notification outbox lifecycle evidence is invalid.');
  }
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'] as const) {
  NotificationOutboxSchema.pre(operation, function (this: any) {
    try { assertNoNotificationOutboxLifecycleQueryUpdate(this.getUpdate()); }
    catch {
      // Normalize without reading attacker-controlled error prototypes or properties.
      throw new Error('NOTIFICATION_OUTBOX_LIFECYCLE_QUERY_UPDATE_FORBIDDEN');
    }
  });
}
for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {
  NotificationOutboxSchema.pre(operation, function () {
    throw new Error('NOTIFICATION_OUTBOX_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE');
  });
}
NotificationOutboxSchema.index({ tenantId: 1, recipientAccountId: 1, createdAt: -1 });
NotificationOutboxSchema.index({ tenantId: 1, idempotencyKey: 1 }, { unique: true });
NotificationOutboxSchema.index({ tenantId: 1, emailStatus: 1, emailNextAttemptAt: 1 });
// Supports tenant-scoped reclamation of expired processing leases without scanning pending/retry rows.
NotificationOutboxSchema.index(
  { tenantId: 1, emailLeaseExpiresAt: 1, createdAt: 1 },
  { partialFilterExpression: { emailStatus: 'processing' }, name: 'tenant_expired_email_lease_claim' }
);
NotificationOutboxSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('NotificationOutbox'); });
NotificationOutboxSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('NotificationOutbox'); });
for (const operation of ['deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  NotificationOutboxSchema.pre(operation, function () {
    throw new Error('NOTIFICATIONOUTBOX_LIFECYCLE_DELETE_FORBIDDEN');
  });
}
NotificationOutboxSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('NOTIFICATIONOUTBOX_LIFECYCLE_DELETE_FORBIDDEN');
});
export default mongoose.models.NotificationOutbox || mongoose.model('NotificationOutbox', NotificationOutboxSchema);
