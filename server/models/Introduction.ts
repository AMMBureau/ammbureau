import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const IntroductionSchema = new Schema({ requesterId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true}, recipientId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true}, status:{type:String,enum:['requested','wali_review','accepted','declined','meeting_scheduled','closed'],default:'requested'}, waliDecision:{type:String,enum:['pending','accepted','declined'],default:'pending'}, waliReviewedAt:Date, message:{type:String,maxlength:1000}, consentedAt:Date, waliId:{type:Schema.Types.ObjectId,ref:'Account'}, meetingAt:Date },{timestamps:true});
IntroductionSchema.index({tenantId:1,requesterId:1,recipientId:1},{unique:true});
IntroductionSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.Introduction || mongoose.model('Introduction',IntroductionSchema);
