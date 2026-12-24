import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const EventSchema = new Schema({ title:{type:String,required:true,maxlength:160}, description:{type:String,maxlength:3000}, location:{type:String,maxlength:200}, country:{type:String}, startsAt:{type:Date,required:true}, endsAt:{type:Date}, eventType:{type:String,enum:['in_person','online','hybrid'],default:'in_person'}, capacity:{type:Number,min:1}, chapterId:{type:Schema.Types.ObjectId,ref:'Chapter'}, organizerId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true}, registrations:[{accountId:{type:Schema.Types.ObjectId,ref:'Account',immutable:true},registeredAt:{type:Date,default:Date.now}}], active:{type:Boolean,default:true} },{timestamps:true});
EventSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.Event || mongoose.model('Event',EventSchema);
