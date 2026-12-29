import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
import { assertLifecycleBulkWriteForbidden } from '../lifecycleBulkWritePolicy.mjs';
import { assertNoNikahChecklistLifecycleQueryUpdate } from '../lifecycleQueryUpdatePolicy.mjs';
const taskSchema=new Schema({key:{type:String,required:true},label:{type:String,required:true},completed:{type:Boolean,default:false},updatedAt:{type:Date,default:Date.now}},{_id:false});
const ChecklistSchema=new Schema({accountId:{type:Schema.Types.ObjectId,ref:'Account',required:true,immutable:true},tasks:[taskSchema]},{timestamps:true,versionKey:'version',optimisticConcurrency:true});
for (const operation of ['update', 'updateOne', 'updateMany', 'findOneAndUpdate'] as const) {
  ChecklistSchema.pre(operation, function () { assertNoNikahChecklistLifecycleQueryUpdate(this.getUpdate()); });
}
for (const operation of ['replaceOne', 'findOneAndReplace'] as const) {
  ChecklistSchema.pre(operation, function () { throw new Error('NIKAHCHECKLIST_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE'); });
}
ChecklistSchema.static('bulkWrite', function () { assertLifecycleBulkWriteForbidden('NikahChecklist'); });
ChecklistSchema.static('bulkSave', function () { assertLifecycleBulkWriteForbidden('NikahChecklist'); });
ChecklistSchema.plugin(tenantIsolationPlugin);
ChecklistSchema.index({ tenantId: 1, accountId: 1 }, { unique: true });
export default mongoose.models.NikahChecklist||mongoose.model('NikahChecklist',ChecklistSchema);
