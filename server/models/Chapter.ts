import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const ChapterSchema = new Schema({ name:{type:String,required:true,trim:true}, country:{type:String,required:true}, region:{type:String,required:true}, languages:[String], currency:{type:String}, description:{type:String,maxlength:1000}, active:{type:Boolean,default:true} },{timestamps:true,versionKey:'version',optimisticConcurrency:true});
ChapterSchema.index({tenantId:1,name:1,country:1},{unique:true});
import { assertNoChapterLifecycleQueryUpdate } from "../lifecycleQueryUpdatePolicy.mjs";
ChapterSchema.set("versionKey", "version");
ChapterSchema.set("optimisticConcurrency", true);
for (const operation of ["update", "updateOne", "updateMany", "findOneAndUpdate"] as const) {
  ChapterSchema.pre(operation, function () { assertNoChapterLifecycleQueryUpdate(this.getUpdate()); });
}
for (const operation of ["replaceOne", "findOneAndReplace"] as const) {
  ChapterSchema.pre(operation, function () { throw new Error("CHAPTER_REPLACEMENT_FORBIDDEN_USE_DOCUMENT_SAVE"); });
}
ChapterSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.Chapter || mongoose.model('Chapter',ChapterSchema);
