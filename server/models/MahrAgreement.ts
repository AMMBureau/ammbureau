import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { assertNoMahrAgreementLifecycleQueryUpdate } from '../lifecycleQueryUpdatePolicy.mjs';
const MahrAgreementSchema=new Schema({accountId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true},amountText:{type:String,maxlength:150},currency:{type:String,maxlength:5},conditions:{type:String,maxlength:2000},status:{type:String,enum:['draft','discussed','agreed'],default:'draft'}},{timestamps:true,versionKey:'version',optimisticConcurrency:true});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'] as const) {
  MahrAgreementSchema.pre(operation, function () { assertNoMahrAgreementLifecycleQueryUpdate(this.getUpdate()); });
}
for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {
  MahrAgreementSchema.pre(operation, function () { throw new Error('MAHRAGREEMENT_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE'); });
}
MahrAgreementSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('MahrAgreement'); });
MahrAgreementSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('MahrAgreement'); });
MahrAgreementSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.MahrAgreement||mongoose.model('MahrAgreement',MahrAgreementSchema);
