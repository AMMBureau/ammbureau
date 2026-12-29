import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
const IntroductionSchema = new Schema({ requesterId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true}, recipientId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true}, status:{type:String,enum:['requested','wali_review','accepted','declined','meeting_scheduled','closed'],default:'requested'}, waliDecision:{type:String,enum:['pending','accepted','declined'],default:'pending'}, waliReviewedAt:Date, message:{type:String,maxlength:1000}, consentedAt:Date, waliId:{type:Schema.Types.ObjectId,ref:'Account'}, meetingAt:Date },{timestamps:true,versionKey:'version',optimisticConcurrency:true});
IntroductionSchema.index({tenantId:1,requesterId:1,recipientId:1},{unique:true});
import { assertNoIntroductionLifecycleQueryUpdate } from "../lifecycleQueryUpdatePolicy.mjs";
for (const operation of ["update", "updateOne", "updateMany", "findOneAndUpdate"] as const) {
  IntroductionSchema.pre(operation, function () { assertNoIntroductionLifecycleQueryUpdate(this.getUpdate()); });
}
for (const operation of ["replaceOne", "findOneAndReplace"] as const) {
  IntroductionSchema.pre(operation, function () { throw new Error("INTRODUCTION_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE"); });
}
IntroductionSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('Introduction'); });
IntroductionSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('Introduction'); });
IntroductionSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.Introduction || mongoose.model('Introduction',IntroductionSchema);
