import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { assertNoModerationCaseLifecycleQueryUpdate } from '../lifecycleQueryUpdatePolicy.mjs';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
const ActionSchema = new Schema({ actorId:{type:Schema.Types.ObjectId,ref:'Account'}, systemActor:{type:Boolean,default:false}, action:{type:String,enum:['created','assigned','status_changed','priority_changed','note_added','escalated','enforcement_recorded','appeal_reviewed','sla_breached'],required:true}, fromValue:{type:String}, toValue:{type:String}, note:{type:String,maxlength:1500}, createdAt:{type:Date,default:Date.now} },{_id:false});
const ModerationCaseSchema = new Schema({ caseNumber:{type:String,required:true,immutable:true}, sourceReportId:{type:Schema.Types.ObjectId,ref:'Report',immutable:true}, reporterId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true}, subjectAccountId:{type:Schema.Types.ObjectId,ref:'Account',immutable:true}, category:{type:String,enum:['safety','harassment','fraud','profile_content','identity','other'],required:true}, description:{type:String,required:true,maxlength:2000}, status:{type:String,enum:['new','triage','investigating','action_pending','appealed','closed','dismissed'],default:'new'}, priority:{type:String,enum:['low','normal','high','urgent'],default:'normal'}, assignedTo:{type:Schema.Types.ObjectId,ref:'Account'}, escalationLevel:{type:Number,min:0,max:4,default:0}, escalatedAt:Date, slaDueAt:Date, slaBreachedAt:Date, appealTokenHash:{type:String,select:false}, appealTokenExpiresAt:Date, appealTokenUsedAt:Date, resolution:{type:String,enum:['no_action','warning','content_removed','temporary_suspension','permanent_suspension','referral'],default:undefined}, resolutionNote:{type:String,maxlength:1500}, resolvedBy:{type:Schema.Types.ObjectId,ref:'Account'}, resolvedAt:Date, accountWasActiveBeforeEnforcement:{type:Boolean,default:undefined}, suspensionExpiresAt:Date, suspensionExpiredAt:Date, suspensionExpiryClaimedAt:Date, suspensionExpiryError:{type:String,maxlength:500}, actions:{type:[ActionSchema],default:[]} },{timestamps:true,versionKey:'version',optimisticConcurrency:true});
ModerationCaseSchema.index({tenantId:1,caseNumber:1},{unique:true});
ModerationCaseSchema.index({tenantId:1,sourceReportId:1},{unique:true,partialFilterExpression:{sourceReportId:{$exists:true}}});
ModerationCaseSchema.index({tenantId:1,resolution:1,suspensionExpiresAt:1,suspensionExpiredAt:1});
ModerationCaseSchema.index({tenantId:1,suspensionExpiryClaimedAt:1,suspensionExpiredAt:1});
ModerationCaseSchema.index({tenantId:1,status:1,priority:1,createdAt:-1});
ModerationCaseSchema.index({tenantId:1,status:1,slaDueAt:1,slaBreachedAt:1});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'] as const) {
  ModerationCaseSchema.pre(operation, function () { assertNoModerationCaseLifecycleQueryUpdate(this.getUpdate()); });
}
for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {
  ModerationCaseSchema.pre(operation, function () { throw new Error('MODERATIONCASE_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE'); });
}
ModerationCaseSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('ModerationCase'); });
ModerationCaseSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('ModerationCase'); });
ModerationCaseSchema.plugin(tenantIsolationPlugin);
// Preserve moderation, reporting, verification and evidence records for accountability.
for (const operation of ['deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  ModerationCaseSchema.pre(operation, function () {
    throw new Error('MODERATIONCASE_LIFECYCLE_DELETE_FORBIDDEN');
  });
}
ModerationCaseSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('MODERATIONCASE_LIFECYCLE_DELETE_FORBIDDEN');
});
ModerationCaseSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('ModerationCase'); });
ModerationCaseSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('ModerationCase'); });
export default mongoose.models.ModerationCase || mongoose.model('ModerationCase',ModerationCaseSchema);
