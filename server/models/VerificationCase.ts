import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
const VerificationCaseSchema = new Schema({ accountId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true},type:{type:String,enum:['identity','community_reference'],required:true},status:{type:String,enum:['pending','in_review','verified','rejected'],default:'pending'},submittedNote:{type:String,maxlength:1200},reviewerId:{type:Schema.Types.ObjectId,ref:'Account'},reviewNote:{type:String,maxlength:1000},reviewedAt:Date },{timestamps:true,versionKey:'version',optimisticConcurrency:true});
import { assertNoVerificationLifecycleQueryUpdate } from "../lifecycleQueryUpdatePolicy.mjs";
for (const operation of ["update", "updateOne", "updateMany", "findOneAndUpdate"] as const) {
  VerificationCaseSchema.pre(operation, function () { assertNoVerificationLifecycleQueryUpdate(this.getUpdate()); });
}
for (const operation of ["replaceOne", "findOneAndReplace"] as const) {
  VerificationCaseSchema.pre(operation, function () { throw new Error("VERIFICATIONCASE_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE"); });
}
VerificationCaseSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('VerificationCase'); });
VerificationCaseSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('VerificationCase'); });
VerificationCaseSchema.plugin(tenantIsolationPlugin);
// Preserve moderation, reporting, verification and evidence records for accountability.
for (const operation of ['deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  VerificationCaseSchema.pre(operation, function () {
    throw new Error('VERIFICATIONCASE_LIFECYCLE_DELETE_FORBIDDEN');
  });
}
VerificationCaseSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('VERIFICATIONCASE_LIFECYCLE_DELETE_FORBIDDEN');
});
VerificationCaseSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('VerificationCase'); });
VerificationCaseSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('VerificationCase'); });
export default mongoose.models.VerificationCase || mongoose.model('VerificationCase',VerificationCaseSchema);
