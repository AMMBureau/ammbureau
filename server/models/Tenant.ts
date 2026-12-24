import mongoose, { Schema } from 'mongoose';
const TenantSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  slug: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true, match: /^[a-z0-9-]{2,48}$/ },
  tenantType: { type: String, enum: ['bureau','organization','community','chapter_network','partner'], default: 'bureau' },
  status: { type: String, enum: ['active','suspended','pending','archived'], default: 'active', index: true },
  primaryCountry: String, region: String, languages: [String], defaultCurrency: String,
  timezone: { type: String, default: 'UTC' },
  branding: { logoUrl: String, primaryColor: String, accentColor: String, displayName: String },
  featureFlags: { type: Map, of: Boolean, default: {} },
  subscriptionPlan: { type: String, enum: ['free','community','growth','enterprise'], default: 'free' },
  dataRegion: { type: String, default: 'global' },
  createdByPlatformAccountId: { type: Schema.Types.ObjectId, ref: 'Account', immutable: true },
}, { timestamps: true });
export default mongoose.models.Tenant || mongoose.model('Tenant', TenantSchema);
