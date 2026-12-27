import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
const ModerationEvidenceSchema = new Schema({ caseId:{type:Schema.Types.ObjectId,ref:'ModerationCase',required:true}, uploadedBy:{type:Schema.Types.ObjectId,ref:'Account',required:true}, storageKey:{type:String,required:true,maxlength:300}, sha256:{type:String,required:true,match:/^[a-f0-9]{64}$/}, mimeType:{type:String,enum:['image/jpeg','image/png','image/webp','application/pdf','text/plain'],required:true}, sizeBytes:{type:Number,required:true,min:1,max:10*1024*1024}, originalFilename:{type:String,required:true,maxlength:180}, description:{type:String,maxlength:500}, scanStatus:{type:String,enum:['quarantined','clean','infected','scan_error'],default:'quarantined',index:true}, scannedAt:Date, accessClass:{type:String,enum:['restricted','moderator_only'],default:'restricted'} },{timestamps:true});
ModerationEvidenceSchema.index({tenantId:1,caseId:1,createdAt:1});
ModerationEvidenceSchema.plugin(tenantIsolationPlugin);
// Preserve moderation, reporting, verification and evidence records for accountability.
for (const operation of ['deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  ModerationEvidenceSchema.pre(operation, function () {
    throw new Error('MODERATIONEVIDENCE_LIFECYCLE_DELETE_FORBIDDEN');
  });
}
ModerationEvidenceSchema.pre('deleteOne', { document: true, query: false }, function () {
  throw new Error('MODERATIONEVIDENCE_LIFECYCLE_DELETE_FORBIDDEN');
});
ModerationEvidenceSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('ModerationEvidence'); });
ModerationEvidenceSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('ModerationEvidence'); });
export default mongoose.models.ModerationEvidence || mongoose.model('ModerationEvidence',ModerationEvidenceSchema);
