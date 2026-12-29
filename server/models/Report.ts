import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertNoReportLifecycleQueryUpdate } from '../lifecycleQueryUpdatePolicy.mjs';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
const ReportSchema = new Schema({ reporterId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true},reportedAccountId:{type:Schema.Types.ObjectId,ref:'Account',immutable:true},caseId:{type:Schema.Types.ObjectId,ref:'ModerationCase',immutable:true},category:{type:String,enum:['safety','harassment','fraud','profile_content','other'],required:true},description:{type:String,required:true,maxlength:2000},status:{type:String,enum:['open','reviewing','resolved','dismissed'],default:'open'},assignedTo:{type:Schema.Types.ObjectId,ref:'Account'},resolutionNote:{type:String,maxlength:1000} },{timestamps:true,versionKey:'version',optimisticConcurrency:true});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'] as const) {
  ReportSchema.pre(operation, function () { assertNoReportLifecycleQueryUpdate(this.getUpdate()); });
}
for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {
  ReportSchema.pre(operation, function () { throw new Error('REPORT_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE'); });
}
ReportSchema.plugin(tenantIsolationPlugin);
// Preserve moderation, reporting, verification and evidence records for accountability.
for (const operation of ['deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  ReportSchema.pre(operation, function () {
    throw new Error('REPORT_LIFECYCLE_DELETE_FORBIDDEN');
  });
}
ReportSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('REPORT_LIFECYCLE_DELETE_FORBIDDEN');
});
ReportSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('Report'); });
ReportSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('Report'); });
export default mongoose.models.Report || mongoose.model('Report',ReportSchema);
