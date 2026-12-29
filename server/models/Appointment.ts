import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { assertNoAppointmentLifecycleQueryUpdate } from '../lifecycleQueryUpdatePolicy.mjs';
const AppointmentSchema=new Schema({memberId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true},counselorId:{type:Schema.Types.ObjectId,ref:'Account',required:true},preferredAt:{type:Date,required:true},requestNote:{type:String,maxlength:1500},status:{type:String,enum:['requested','confirmed','declined','completed','cancelled'],default:'requested'},counselorNote:{type:String,maxlength:1500}},{timestamps:true,versionKey:'version',optimisticConcurrency:true});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'] as const) {
  AppointmentSchema.pre(operation, function () { assertNoAppointmentLifecycleQueryUpdate(this.getUpdate()); });
}
for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {
  AppointmentSchema.pre(operation, function () { throw new Error('APPOINTMENT_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE'); });
}
AppointmentSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('Appointment'); });
AppointmentSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('Appointment'); });
AppointmentSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.Appointment||mongoose.model('Appointment',AppointmentSchema);
