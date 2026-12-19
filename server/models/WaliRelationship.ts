import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const WaliRelationshipSchema = new Schema({ memberId:{type:Schema.Types.ObjectId,ref:'Account',required:true}, waliAccountId:{type:Schema.Types.ObjectId,ref:'Account'}, waliEmail:{type:String,lowercase:true,trim:true}, waliName:{type:String,trim:true}, relationship:{type:String,trim:true}, status:{type:String,enum:['invited','connected','revoked'],default:'invited'}, consentAt:Date },{timestamps:true});
WaliRelationshipSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.WaliRelationship || mongoose.model('WaliRelationship',WaliRelationshipSchema);
