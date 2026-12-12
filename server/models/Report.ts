import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const ReportSchema = new Schema({ reporterId:{type:Schema.Types.ObjectId,ref:'Account',required:true},reportedAccountId:{type:Schema.Types.ObjectId,ref:'Account'},caseId:{type:Schema.Types.ObjectId,ref:'ModerationCase'},category:{type:String,enum:['safety','harassment','fraud','profile_content','other'],required:true},description:{type:String,required:true,maxlength:2000},status:{type:String,enum:['open','reviewing','resolved','dismissed'],default:'open'},assignedTo:{type:Schema.Types.ObjectId,ref:'Account'},resolutionNote:{type:String,maxlength:1000} },{timestamps:true});
ReportSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.Report || mongoose.model('Report',ReportSchema);
