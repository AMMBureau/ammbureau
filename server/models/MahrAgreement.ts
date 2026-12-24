import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const MahrAgreementSchema=new Schema({accountId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true},amountText:{type:String,maxlength:150},currency:{type:String,maxlength:5},conditions:{type:String,maxlength:2000},status:{type:String,enum:['draft','discussed','agreed'],default:'draft'}},{timestamps:true});
MahrAgreementSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.MahrAgreement||mongoose.model('MahrAgreement',MahrAgreementSchema);
