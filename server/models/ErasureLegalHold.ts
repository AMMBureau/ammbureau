import mongoose, { Schema } from 'mongoose';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertErasureLegalHoldLifecycle } from '../erasureLegalHoldLifecyclePolicy.mjs';
import { assertNoLegalHoldLifecycleQueryUpdate } from '../lifecycleQueryUpdatePolicy.mjs';
const ErasureLegalHoldSchema = new Schema({
  targetType: { type: String, enum: ['account', 'moderation_case', 'tenant'], required: true, immutable: true },
  targetId: { type: String, required: true, maxlength: 80, immutable: true },
  reason: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  authorityReference: { type: String, trim: true, maxlength: 300 },
  createdBy: { type: Schema.Types.ObjectId, ref: 'Account', required: true, immutable: true },
  createdAt: { type: Date, default: Date.now }, expiresAt: Date,
  active: { type: Boolean, default: true, index: true },
  releasedBy: { type: Schema.Types.ObjectId, ref: 'Account' }, releasedAt: Date,
  releaseReason: { type: String, trim: true, maxlength: 1000 },
}, { timestamps: true });
ErasureLegalHoldSchema.plugin(tenantIsolationPlugin);
ErasureLegalHoldSchema.pre('validate', function (this: any) {
  try {
    assertErasureLegalHoldLifecycle({
      active: this.active,
      createdAt: this.createdAt,
      expiresAt: this.expiresAt,
      releasedBy: this.releasedBy ? String(this.releasedBy) : undefined,
      releasedAt: this.releasedAt,
      releaseReason: this.releaseReason,
    });
  } catch {
    // Do not inspect thrown values: hostile Proxy errors can execute secondary traps.
    this.invalidate('active', 'Legal-hold lifecycle evidence is invalid.');
  }
});
ErasureLegalHoldSchema.index({ tenantId: 1, targetType: 1, targetId: 1, active: 1 });

for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'] as const) {
  ErasureLegalHoldSchema.pre(operation, function (this: any) {
    try { assertNoLegalHoldLifecycleQueryUpdate(this.getUpdate()); }
    catch {
      // Normalize without reading attacker-controlled error prototypes or properties.
      throw new Error('LEGAL_HOLD_QUERY_UPDATE_FORBIDDEN');
    }
  });
}
for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {
  ErasureLegalHoldSchema.pre(operation, function () {
    throw new Error('LEGAL_HOLD_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE');
  });
}

ErasureLegalHoldSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('ErasureLegalHold'); });
ErasureLegalHoldSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('ErasureLegalHold'); });
for (const operation of ['deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  ErasureLegalHoldSchema.pre(operation, function () {
    throw new Error('ERASURELEGALHOLD_LIFECYCLE_DELETE_FORBIDDEN');
  });
}
ErasureLegalHoldSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('ERASURELEGALHOLD_LIFECYCLE_DELETE_FORBIDDEN');
});
export default mongoose.models.ErasureLegalHold || mongoose.model('ErasureLegalHold', ErasureLegalHoldSchema);
