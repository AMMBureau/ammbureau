import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const AuditLogSchema = new Schema({ actorId:{type:Schema.Types.ObjectId,ref:'Account'}, action:{type:String,required:true}, targetType:String, targetId:String, metadata:{type:Schema.Types.Mixed}, ip:String },{timestamps:true});
AuditLogSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.AuditLog || mongoose.model('AuditLog',AuditLogSchema);
