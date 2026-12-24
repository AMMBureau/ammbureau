import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertAuditLogMutationForbidden, assertAuditLogSaveAllowed } from '../auditLogIntegrityPolicy.mjs';
const AuditLogSchema = new Schema({ actorId:{type:Schema.Types.ObjectId,ref:'Account'}, action:{type:String,required:true}, targetType:String, targetId:String, metadata:{type:Schema.Types.Mixed}, ip:String },{timestamps:true});
AuditLogSchema.plugin(tenantIsolationPlugin);

// Audit events are append-only. Correcting a mistake requires a compensating
// event, not rewriting or deleting historical evidence.
AuditLogSchema.pre('save', function () {
  assertAuditLogSaveAllowed(this.isNew);
});
for (const operation of ['updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace', 'deleteOne', 'deleteMany', 'findOneAndDelete'] as const) {
  AuditLogSchema.pre(operation, function () {
    assertAuditLogMutationForbidden();
  });
}
AuditLogSchema.pre('deleteOne', { document: true, query: false }, function () {
  assertAuditLogMutationForbidden();
});
export default mongoose.models.AuditLog || mongoose.model('AuditLog',AuditLogSchema);
