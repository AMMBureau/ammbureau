import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertAppendOnlyRecordMutationAllowed, assertAppendOnlyRecordMutationForbidden } from '../appendOnlyRecordPolicy.mjs';
const ErasureReceiptSchema=new Schema({requestId:{type:Schema.Types.ObjectId,ref:'DataRightsRequest',required:true,index:true,immutable:true},planId:{type:Schema.Types.ObjectId,ref:'ErasurePlan',required:true,index:true,immutable:true},subjectPseudonym:{type:String,required:true,trim:true,maxlength:128,immutable:true},policyVersion:{type:String,required:true,trim:true,maxlength:80},verificationStatus:{type:String,enum:['blocked','in_progress','verified'],required:true,index:true},categoryEvidence:[{category:{type:String,required:true},action:{type:String,enum:['erased','anonymized','retained_by_policy','manual_review'],required:true},verified:{type:Boolean,required:true},evidenceReference:{type:String,required:true,maxlength:500},verifiedAt:{type:Date,required:true}}],backupPropagation:{catalogComplete:{type:Boolean,required:true},deletionExpiryVerified:{type:Boolean,required:true},restoreReconciled:{type:Boolean,required:true},evidenceReference:{type:String,required:true,maxlength:500}},digestAlgorithm:{type:String,enum:['SHA-256'],required:true},digest:{type:String,required:true,match:/^[a-f0-9]{64}$/,immutable:true},issuedAt:{type:Date,required:true,immutable:true},issuedBy:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true},notes:{type:String,maxlength:1000}},{timestamps:true});
ErasureReceiptSchema.plugin(tenantIsolationPlugin);
ErasureReceiptSchema.index({tenantId:1,requestId:1},{unique:true});

ErasureReceiptSchema.pre('save', function () {
  assertAppendOnlyRecordMutationAllowed(this.isNew);
});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace', 'deleteOne', 'deleteMany', 'findOneAndDelete', 'findOneAndRemove'] as const) {
  ErasureReceiptSchema.pre(operation, function () {
    assertAppendOnlyRecordMutationForbidden();
  });
}
ErasureReceiptSchema.pre('deleteOne', { document: true, query: false }, function () {
  assertAppendOnlyRecordMutationForbidden();
});
ErasureReceiptSchema.static('bulkWrite', function () {
  assertAppendOnlyRecordMutationForbidden();
});
ErasureReceiptSchema.static('bulkSave', function () {
  assertAppendOnlyRecordMutationForbidden();
});
export default mongoose.models.ErasureReceipt||mongoose.model('ErasureReceipt',ErasureReceiptSchema);
