import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const ChapterSchema = new Schema({ name:{type:String,required:true,trim:true}, country:{type:String,required:true}, region:{type:String,required:true}, languages:[String], currency:{type:String}, description:{type:String,maxlength:1000}, active:{type:Boolean,default:true} },{timestamps:true});
ChapterSchema.index({tenantId:1,name:1,country:1},{unique:true});
ChapterSchema.plugin(tenantIsolationPlugin);
export default mongoose.models.Chapter || mongoose.model('Chapter',ChapterSchema);
