import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const AppointmentSchema=new Schema({memberId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true},counselorId:{type:Schema.Types.ObjectId,ref:'Account',required:true},preferredAt:{type:Date,required:true},requestNote:{type:String,maxlength:1500},status:{type:String,enum:['requested','confirmed','declined','completed','cancelled'],default:'requested'},counselorNote:{type:String,maxlength:1500}},{timestamps:true});
AppointmentSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.Appointment||mongoose.model('Appointment',AppointmentSchema);
