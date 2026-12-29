import mongoose, { Schema } from 'mongoose';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertAuditLogMutationForbidden, assertAuditLogSaveAllowed } from '../auditLogIntegrityPolicy.mjs';
const AuditLogSchema = new Schema({ actorType:{type:String,enum:['user','application','system'],default:'user',required:true,immutable:true}, actorId:{type:Schema.Types.ObjectId,ref:'Account',immutable:true}, action:{type:String,required:true,immutable:true}, targetType:{type:String,immutable:true}, targetId:{type:String,immutable:true}, metadata:{type:Schema.Types.Mixed,immutable:true}, ip:{type:String,immutable:true} },{timestamps:true});
AuditLogSchema.plugin(tenantIsolationPlugin);

// Audit events are append-only. Correcting a mistake requires a compensating
// event, not rewriting or deleting historical evidence.
AuditLogSchema.pre('save', function () {
  assertAuditLogSaveAllowed(this.isNew);
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace', 'deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  AuditLogSchema.pre(operation, function () {
    assertAuditLogMutationForbidden();
  });
}
AuditLogSchema.pre('deleteOne', { document: true, query: false }, function () {
  assertAuditLogMutationForbidden();
});
AuditLogSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('AuditLog'); });
AuditLogSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('AuditLog'); });
export default mongoose.models.AuditLog || mongoose.model('AuditLog',AuditLogSchema);
