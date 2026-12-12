import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const VerificationCaseSchema = new Schema({ accountId:{type:Schema.Types.ObjectId,ref:'Account',required:true},type:{type:String,enum:['identity','community_reference'],required:true},status:{type:String,enum:['pending','in_review','verified','rejected'],default:'pending'},submittedNote:{type:String,maxlength:1200},reviewerId:{type:Schema.Types.ObjectId,ref:'Account'},reviewNote:{type:String,maxlength:1000},reviewedAt:Date },{timestamps:true});
VerificationCaseSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.VerificationCase || mongoose.model('VerificationCase',VerificationCaseSchema);
