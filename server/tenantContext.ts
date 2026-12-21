import mongoose, { Schema } from 'mongoose';
import { AsyncLocalStorage } from 'node:async_hooks';
import { hasUnsafeTenantAggregation, hasUnsafeTenantFilter, hasUnsafeTenantUpdate } from './tenantQuerySafety.mjs';
import { normalizeTenantScope } from './tenantScope.mjs';
export type TenantScope = Readonly<{ tenantId: string; tenantSlug: string; demoBatchId?: string }>;
const tenantStorage = new AsyncLocalStorage<TenantScope>();
export const currentTenant = () => tenantStorage.getStore();
export const runWithTenant = <T>(scope: TenantScope, fn: () => T): T => {
  if (typeof fn !== 'function') throw new TypeError('INVALID_TENANT_CONTEXT_CALLBACK');
  return tenantStorage.run(normalizeTenantScope(scope), fn);
};

/** Apply to tenant-owned collections only. Tenant registry remains global. */
export const tenantIsolationPlugin = (schema: Schema) => {
  if (!schema.path('tenantId')) schema.add({ tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true } });
  if (!schema.path('demoBatchId')) schema.add({ demoBatchId: { type: String, index: true } });
  if (!schema.path('isDemoData')) schema.add({ isDemoData: { type: Boolean, default: false, index: true } });
  schema.pre('save', function (next) {
    const scope = currentTenant();
    if (!scope) return next(new Error('Tenant context is required for tenant-owned writes.'));
    if (!this.get('tenantId')) this.set('tenantId', scope.tenantId);
    if (String(this.get('tenantId')) !== scope.tenantId) return next(new Error('Cross-tenant write denied.'));
    if (this.isNew) {
      // Demo provenance is server-owned; never trust caller-supplied tags.
      this.set('demoBatchId', scope.demoBatchId || undefined);
      this.set('isDemoData', Boolean(scope.demoBatchId));
    } else if (this.isModified('demoBatchId') || this.isModified('isDemoData')) {
      // Existing records cannot have provenance changed through ordinary document saves.
      return next(new Error('Demo-data provenance is server-managed and cannot be changed through document saves.'));
    }
    next();
  });
  schema.pre('aggregate', function (next) {
    const scope = currentTenant();
    if (!scope) return next(new Error('Tenant context is required for aggregation.'));
    const pipeline = this.pipeline();
    if (hasUnsafeTenantAggregation(pipeline)) return next(new Error('Aggregation contains a prohibited cross-tenant or unscoped stage; tenant-owned aggregation denied.'));
    pipeline.unshift({ $match: { tenantId: new mongoose.Types.ObjectId(scope.tenantId) } });
    next();
  });
  schema.pre('insertMany', function (next, docs: any[]) {
    const scope = currentTenant();
    if (!scope) return next(new Error('Tenant context is required for tenant-owned writes.'));
    for (const doc of docs || []) {
      if (doc.tenantId && String(doc.tenantId) !== scope.tenantId) return next(new Error('Cross-tenant insert denied.'));
      doc.tenantId = scope.tenantId;
      // Overwrite caller-supplied demo tags for every inserted document.
      doc.demoBatchId = scope.demoBatchId || undefined;
      doc.isDemoData = Boolean(scope.demoBatchId);
    }
    next();
  });
  schema.pre('bulkWrite' as any, async function () { throw new Error('bulkWrite is disabled for tenant-owned collections. Use tenant-scoped query operations.'); });
  schema.pre('estimatedDocumentCount', function (next) {
    return next(new Error('estimatedDocumentCount is not allowed for tenant-owned collections; use countDocuments with tenant context.'));
  });
  const queryOps = ['find', 'findOne', 'findOneAndUpdate', 'findOneAndDelete', 'findOneAndRemove', 'updateOne', 'updateMany', 'deleteOne', 'deleteMany', 'count', 'countDocuments', 'distinct'];
  for (const operation of queryOps) schema.pre(operation, function (next) {
    const scope = currentTenant();
    if (!scope) return next(new Error('Tenant context is required for tenant-owned queries.'));
    if (this.getOptions().overwrite === true) return next(new Error('Overwrite updates are disabled for tenant-owned collections.'));
    const current = this.getFilter();
    if (hasUnsafeTenantFilter(current)) return next(new Error('Malformed or unsafe tenant query filter is disabled.'));
    if (current.tenantId && String(current.tenantId) !== scope.tenantId) return next(new Error('Cross-tenant query denied.'));
    const update: any = this.getUpdate();
    if (hasUnsafeTenantUpdate(update)) return next(new Error('Unsafe tenant ownership mutation or update pipeline is disabled for tenant-owned collections.'));
    if (update && typeof update === 'object') {
      const isReplacement = !Object.keys(update).some((key) => key.startsWith('$'));
      if (isReplacement) return next(new Error('Replacement updates are disabled for tenant-owned collections. Use validated operator updates.'));
      for (const [operator, values] of Object.entries(update)) {
        if (operator === '$setOnInsert') {
          const setOnInsert = values as any;
          if (setOnInsert?.tenantId && String(setOnInsert.tenantId) !== scope.tenantId) return next(new Error('Cross-tenant upsert denied.'));
          if (setOnInsert) {
            setOnInsert.tenantId = scope.tenantId;
            setOnInsert.demoBatchId = scope.demoBatchId || undefined;
            setOnInsert.isDemoData = Boolean(scope.demoBatchId);
          }
          continue;
        }
        if (values && typeof values === 'object' && Object.prototype.hasOwnProperty.call(values, 'tenantId')) return next(new Error('Tenant ownership cannot be changed through tenant-scoped updates.'));
      }
      if (this.getOptions().upsert) {
        update.$setOnInsert = { ...(update.$setOnInsert || {}), demoBatchId: scope.demoBatchId || undefined, isDemoData: Boolean(scope.demoBatchId) };
      }
    }
    this.where({ tenantId: scope.tenantId });
    next();
  });
  // Replacement operations can erase or rewrite tenant/demo ownership metadata.
  // They are not used by application services; fail closed rather than attempting to sanitize arbitrary documents.
  schema.pre('replaceOne', async function () { throw new Error('replaceOne is disabled for tenant-owned collections.'); });
  schema.pre('findOneAndReplace', async function () { throw new Error('findOneAndReplace is disabled for tenant-owned collections.'); });

  schema.pre('deleteOne', { document: true, query: false }, function (next) {
    const scope = currentTenant();
    if (!scope) return next(new Error('Tenant context is required for tenant-owned deletes.'));
    if (String((this as any).tenantId) !== scope.tenantId) return next(new Error('Cross-tenant document delete denied.'));
    next();
  });
};
/** Apply to tenant-owned collections only. Tenant registry remains global. */
export const tenantIsolationPlugin = (schema: Schema) => {
  if (!schema.path('tenantId')) schema.add({ tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true } });
  if (!schema.path('demoBatchId')) schema.add({ demoBatchId: { type: String, index: true } });
  if (!schema.path('isDemoData')) schema.add({ isDemoData: { type: Boolean, default: false, index: true } });
  schema.pre('save', function (next) {
    const scope = currentTenant();
    if (!scope) return next(new Error('Tenant context is required for tenant-owned writes.'));
    if (!this.get('tenantId')) this.set('tenantId', scope.tenantId);
    if (String(this.get('tenantId')) !== scope.tenantId) return next(new Error('Cross-tenant write denied.'));
    if (this.isNew) {
      // Demo provenance is server-owned; never trust caller-supplied tags.
      this.set('demoBatchId', scope.demoBatchId || undefined);
      this.set('isDemoData', Boolean(scope.demoBatchId));
    } else if (this.isModified('demoBatchId') || this.isModified('isDemoData')) {
      // Existing records cannot have provenance changed through ordinary document saves.
      return next(new Error('Demo-data provenance is server-managed and cannot be changed through document saves.'));
    }
    next();
  });
  schema.pre('aggregate', function (next) {
    const scope = currentTenant();
    if (!scope) return next(new Error('Tenant context is required for aggregation.'));
    const pipeline = this.pipeline();
    if (hasUnsafeTenantAggregation(pipeline)) return next(new Error('Aggregation contains a prohibited cross-tenant or unscoped stage; tenant-owned aggregation denied.'));
    pipeline.unshift({ $match: { tenantId: new mongoose.Types.ObjectId(scope.tenantId) } });
    next();
  });
  schema.pre('insertMany', function (next, docs: any[]) {
    const scope = currentTenant();
    if (!scope) return next(new Error('Tenant context is required for tenant-owned writes.'));
    for (const doc of docs || []) {
      if (doc.tenantId && String(doc.tenantId) !== scope.tenantId) return next(new Error('Cross-tenant insert denied.'));
      doc.tenantId = scope.tenantId;
      // Overwrite caller-supplied demo tags for every inserted document.
      doc.demoBatchId = scope.demoBatchId || undefined;
      doc.isDemoData = Boolean(scope.demoBatchId);
    }
    next();
  });
  schema.pre('bulkWrite' as any, async function () { throw new Error('bulkWrite is disabled for tenant-owned collections. Use tenant-scoped query operations.'); });
  schema.pre('estimatedDocumentCount', function (next) {
    return next(new Error('estimatedDocumentCount is not allowed for tenant-owned collections; use countDocuments with tenant context.'));
  });
  const queryOps = ['find', 'findOne', 'findOneAndUpdate', 'findOneAndDelete', 'findOneAndRemove', 'updateOne', 'updateMany', 'deleteOne', 'deleteMany', 'count', 'countDocuments', 'distinct'];
  for (const operation of queryOps) schema.pre(operation, function (next) {
    const scope = currentTenant();
    if (!scope) return next(new Error('Tenant context is required for tenant-owned queries.'));
    if (this.getOptions().overwrite === true) return next(new Error('Overwrite updates are disabled for tenant-owned collections.'));
    const current = this.getFilter() || {};
    if (current.tenantId && String(current.tenantId) !== scope.tenantId) return next(new Error('Cross-tenant query denied.'));
    const update: any = this.getUpdate();
    if (hasUnsafeTenantUpdate(update)) return next(new Error('Unsafe tenant ownership mutation or update pipeline is disabled for tenant-owned collections.'));
    if (update && typeof update === 'object') {
      const isReplacement = !Object.keys(update).some((key) => key.startsWith('$'));
      if (isReplacement) return next(new Error('Replacement updates are disabled for tenant-owned collections. Use validated operator updates.'));
      for (const [operator, values] of Object.entries(update)) {
        if (operator === '$setOnInsert') {
          const setOnInsert = values as any;
          if (setOnInsert?.tenantId && String(setOnInsert.tenantId) !== scope.tenantId) return next(new Error('Cross-tenant upsert denied.'));
          if (setOnInsert) {
            setOnInsert.tenantId = scope.tenantId;
            setOnInsert.demoBatchId = scope.demoBatchId || undefined;
            setOnInsert.isDemoData = Boolean(scope.demoBatchId);
          }
          continue;
        }
        if (values && typeof values === 'object' && Object.prototype.hasOwnProperty.call(values, 'tenantId')) return next(new Error('Tenant ownership cannot be changed through tenant-scoped updates.'));
      }
      if (this.getOptions().upsert) {
        update.$setOnInsert = { ...(update.$setOnInsert || {}), demoBatchId: scope.demoBatchId || undefined, isDemoData: Boolean(scope.demoBatchId) };
      }
    }
    this.where({ tenantId: scope.tenantId });
    next();
  });
  // Replacement operations can erase or rewrite tenant/demo ownership metadata.
  // They are not used by application services; fail closed rather than attempting to sanitize arbitrary documents.
  schema.pre('replaceOne', async function () { throw new Error('replaceOne is disabled for tenant-owned collections.'); });
  schema.pre('findOneAndReplace', async function () { throw new Error('findOneAndReplace is disabled for tenant-owned collections.'); });

  schema.pre('deleteOne', { document: true, query: false }, function (next) {
    const scope = currentTenant();
    if (!scope) return next(new Error('Tenant context is required for tenant-owned deletes.'));
    if (String((this as any).tenantId) !== scope.tenantId) return next(new Error('Cross-tenant document delete denied.'));
    next();
  });
};
