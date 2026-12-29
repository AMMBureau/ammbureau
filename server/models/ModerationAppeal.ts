import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { assertNoModerationAppealLifecycleQueryUpdate } from '../lifecycleQueryUpdatePolicy.mjs';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
const ModerationAppealSchema = new Schema({ caseId:{type:Schema.Types.ObjectId,ref:'ModerationCase',required:true,immutable:true}, appellantId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true}, reason:{type:String,required:true,minlength:20,maxlength:2000}, status:{type:String,enum:['submitted','reviewing','upheld','rejected'],default:'submitted'}, reviewerId:{type:Schema.Types.ObjectId,ref:'Account'}, reviewNote:{type:String,maxlength:1500}, reviewedAt:Date },{timestamps:true,versionKey:'version',optimisticConcurrency:true});
ModerationAppealSchema.index({tenantId:1,caseId:1,appellantId:1,status:1});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'] as const) {
  ModerationAppealSchema.pre(operation, function () { assertNoModerationAppealLifecycleQueryUpdate(this.getUpdate()); });
}
for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {
  ModerationAppealSchema.pre(operation, function () { throw new Error('MODERATIONAPPEAL_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE'); });
}
ModerationAppealSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('ModerationAppeal'); });
ModerationAppealSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('ModerationAppeal'); });
ModerationAppealSchema.plugin(tenantIsolationPlugin);
// Preserve moderation, reporting, verification and evidence records for accountability.
for (const operation of ['deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  ModerationAppealSchema.pre(operation, function () {
    throw new Error('MODERATIONAPPEAL_LIFECYCLE_DELETE_FORBIDDEN');
  });
}
ModerationAppealSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('MODERATIONAPPEAL_LIFECYCLE_DELETE_FORBIDDEN');
});
ModerationAppealSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('ModerationAppeal'); });
ModerationAppealSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('ModerationAppeal'); });
export default mongoose.models.ModerationAppeal || mongoose.model('ModerationAppeal',ModerationAppealSchema);
