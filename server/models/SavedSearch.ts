import mongoose, { Schema } from 'mongoose';
import { tenantIsolationPlugin } from '../tenantContext.js';
const SavedSearchSchema = new Schema({
  accountId: { type: Schema.Types.ObjectId, ref: 'Account', required: true, index: true, immutable: true },
  name: { type: String, trim: true, maxlength: 60, required: true },
  filters: { country: { type: String, maxlength: 80 }, region: { type: String, maxlength: 80 }, minAge: { type: Number, min: 18, max: 100 }, maxAge: { type: Number, min: 18, max: 100 }, gender: { type: String, enum: ['female','male','other','prefer_not_to_say'] } },
}, { timestamps: true });
SavedSearchSchema.plugin(tenantIsolationPlugin);
SavedSearchSchema.index({ tenantId: 1, accountId: 1, name: 1 }, { unique: true });
export default mongoose.models.SavedSearch || mongoose.model('SavedSearch', SavedSearchSchema);
