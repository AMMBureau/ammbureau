import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';

const WooCommerceWebhookReceiptSchema = new Schema({
  storeId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  deliveryId: { type: String, required: true, immutable: true, trim: true, maxlength: 128 },
  topic: { type: String, required: true, immutable: true, enum: [
    'order.created', 'order.updated', 'order.deleted',
    'product.created', 'product.updated', 'product.deleted',
  ] },
  sourceOrigin: { type: String, required: true, immutable: true, maxlength: 512 },
  dedupeKey: { type: String, required: true, immutable: true, match: /^woocommerce:[a-f0-9]{64}$/ },
  bodySha256: { type: String, required: true, immutable: true, match: /^[a-f0-9]{64}$/ },
  encryptedPayloadRef: { type: String, required: true, immutable: true, maxlength: 500 },
  receivedAt: { type: Date, required: true, immutable: true },
}, { timestamps: true, versionKey: false, strict: 'throw' });

WooCommerceWebhookReceiptSchema.plugin(tenantIsolationPlugin);
WooCommerceWebhookReceiptSchema.index({ tenantId: 1, dedupeKey: 1 }, { unique: true });
WooCommerceWebhookReceiptSchema.index({ tenantId: 1, storeId: 1, deliveryId: 1 }, { unique: true });
WooCommerceWebhookReceiptSchema.index({ tenantId: 1, topic: 1, receivedAt: -1 });

WooCommerceWebhookReceiptSchema.pre('save', function () {
  if (!this.isNew) throw new Error('WOOCOMMERCE_WEBHOOK_RECEIPT_APPEND_ONLY');
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace', 'deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove', 'insertMany'] as const) {
  WooCommerceWebhookReceiptSchema.pre(operation as any, function () {
    throw new Error('WOOCOMMERCE_WEBHOOK_RECEIPT_APPEND_ONLY');
  });
}
WooCommerceWebhookReceiptSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('WOOCOMMERCE_WEBHOOK_RECEIPT_APPEND_ONLY');
});
WooCommerceWebhookReceiptSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('WooCommerceWebhookReceipt'); });
WooCommerceWebhookReceiptSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('WooCommerceWebhookReceipt'); });

export default mongoose.models.WooCommerceWebhookReceipt ||
  mongoose.model('WooCommerceWebhookReceipt', WooCommerceWebhookReceiptSchema);
