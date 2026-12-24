import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const taskSchema=new Schema({key:{type:String,required:true},label:{type:String,required:true},completed:{type:Boolean,default:false},updatedAt:{type:Date,default:Date.now}},{_id:false});
const ChecklistSchema=new Schema({accountId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true},tasks:[taskSchema]},{timestamps:true});
ChecklistSchema.plugin(tenantIsolationPlugin);
ChecklistSchema.index({ tenantId: 1, accountId: 1 }, { unique: true });
export default mongoose.models.NikahChecklist||mongoose.model('NikahChecklist',ChecklistSchema);
