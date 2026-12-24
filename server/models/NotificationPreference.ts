import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const NotificationPreferenceSchema = new Schema({
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true, immutable: true },
  emailEnabled: { type: Boolean, default: true }, introductionUpdates: { type: Boolean, default: true },
  waliUpdates: { type: Boolean, default: true }, counselingUpdates: { type: Boolean, default: true },
  eventUpdates: { type: Boolean, default: false }, updatedAt: { type: Date, default: Date.now },
}, { timestamps: true });
NotificationPreferenceSchema.plugin(tenantIsolationPlugin);
NotificationPreferenceSchema.index({ tenantId: 1, accountId: 1 }, { unique: true });
export default mongoose.models.NotificationPreference || mongoose.model('NotificationPreference', NotificationPreferenceSchema);
