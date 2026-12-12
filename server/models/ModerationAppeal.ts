import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const ModerationAppealSchema = new Schema({ caseId:{type:Schema.Types.ObjectId,ref:'ModerationCase',required:true}, appellantId:{type:Schema.Types.ObjectId,ref:'Account',required:true}, reason:{type:String,required:true,minlength:20,maxlength:2000}, status:{type:String,enum:['submitted','reviewing','upheld','rejected'],default:'submitted'}, reviewerId:{type:Schema.Types.ObjectId,ref:'Account'}, reviewNote:{type:String,maxlength:1500}, reviewedAt:Date },{timestamps:true});
ModerationAppealSchema.index({tenantId:1,caseId:1,appellantId:1,status:1});
ModerationAppealSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.ModerationAppeal || mongoose.model('ModerationAppeal',ModerationAppealSchema);
