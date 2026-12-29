import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { assertNoNotificationPreferenceQueryUpdate } from '../lifecycleQueryUpdatePolicy.mjs';
const NotificationPreferenceSchema = new Schema({
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true, immutable: true },
  emailEnabled: { type: Boolean, default: true }, introductionUpdates: { type: Boolean, default: true },
  waliUpdates: { type: Boolean, default: true }, counselingUpdates: { type: Boolean, default: true },
  eventUpdates: { type: Boolean, default: false }, updatedAt: { type: Date, default: Date.now },
}, { timestamps: true, versionKey: 'version', optimisticConcurrency: true });
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'] as const) {
  NotificationPreferenceSchema.pre(operation, function () { assertNoNotificationPreferenceQueryUpdate(this.getUpdate()); });
}
for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {
  NotificationPreferenceSchema.pre(operation, function () { throw new Error('NOTIFICATIONPREFERENCE_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE'); });
}
NotificationPreferenceSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('NotificationPreference'); });
NotificationPreferenceSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('NotificationPreference'); });
NotificationPreferenceSchema.plugin(tenantIsolationPlugin);
NotificationPreferenceSchema.index({ tenantId: 1, accountId: 1 }, { unique: true });
export default mongoose.models.NotificationPreference || mongoose.model('NotificationPreference', NotificationPreferenceSchema);
