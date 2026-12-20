const PROHIBITED_AGGREGATION_STAGES = new Set([
  '$lookup', '$unionWith', '$graphLookup', '$out', '$merge',
  '$search', '$searchMeta', '$geoNear', '$vectorSearch', '$changeStream',
  '$collStats', '$indexStats', '$documents',
  // Global/server introspection stages cannot be made tenant-safe by a prepended $match.
  '$currentOp', '$planCacheStats', '$listLocalSessions', '$listSessions',
]);

export function hasUnsafeTenantAggregation(pipeline) {
  // Track only the active recursion path: shared acyclic references are valid,
  // but a cycle is malformed input and must fail closed.
  const active = new Set();
  const inspect = (value) => {
    if (!value || typeof value !== 'object') return false;
    if (active.has(value)) return true;
    active.add(value);
    let unsafe = false;
    if (Array.isArray(value)) {
      unsafe = value.some(inspect);
    } else {
      for (const [key, nested] of Object.entries(value)) {
        if (PROHIBITED_AGGREGATION_STAGES.has(key) || inspect(nested)) {
          unsafe = true;
          break;
        }
      }
    }
    active.delete(value);
    return unsafe;
  };
  return !Array.isArray(pipeline) ||
    pipeline.some((stage) => !stage || typeof stage !== 'object' || Array.isArray(stage)) ||
    inspect(pipeline);
}

const PROTECTED_TENANT_FIELDS = new Set(['tenantId', 'demoBatchId', 'isDemoData']);

function hasNestedProtectedField(value, allowRootProtectedFields = false, seen = new Set()) {
  if (!value || typeof value !== 'object') return false;
  if (seen.has(value)) return true;
  seen.add(value);
  for (const [field, nested] of Object.entries(value)) {
    const pathParts = String(field).split('.');
    const isAllowedRootField = allowRootProtectedFields && pathParts.length === 1 && PROTECTED_TENANT_FIELDS.has(field);
    if (pathParts.some((part) => PROTECTED_TENANT_FIELDS.has(part)) && !isAllowedRootField) return true;
    if (nested && typeof nested === 'object' && hasNestedProtectedField(nested, false, seen)) return true;
  }
  seen.delete(value);
  return false;
}

/** Reject mutations of tenant/demo ownership metadata; root $setOnInsert keys are accepted only for middleware stamping. */
export function hasUnsafeTenantUpdate(update) {
  if (Array.isArray(update)) return true;
  if (!update || typeof update !== 'object') return false;
  const entries = Object.entries(update);
  const operatorEntries = entries.filter(([key]) => key.startsWith('$'));
  if (operatorEntries.length === 0) return false; // Replacement docs are stamped by tenant middleware.
  if (operatorEntries.length !== entries.length) return true;
  for (const [operator, values] of operatorEntries) {
    if (operator === '$rename') return true;
    if (!values || typeof values !== 'object' || Array.isArray(values)) return true;
    if (operator === '$setOnInsert') {
      if (hasNestedProtectedField(values, true)) return true;
      continue;
    }
    if (hasNestedProtectedField(values, false)) return true;
  }
  return false;
}
