const PROHIBITED_AGGREGATION_STAGES = new Set([
  '$lookup', '$unionWith', '$graphLookup', '$out', '$merge',
  '$search', '$searchMeta', '$geoNear', '$vectorSearch', '$changeStream',
  '$collStats', '$indexStats', '$documents',
]);

export function hasUnsafeTenantAggregation(pipeline) {
  const seen = new Set();
  const inspect = (value) => {
    if (!value || typeof value !== 'object') return false;
    if (seen.has(value)) return false;
    seen.add(value);
    if (Array.isArray(value)) return value.some(inspect);
    for (const [key, nested] of Object.entries(value)) {
      if (PROHIBITED_AGGREGATION_STAGES.has(key)) return true;
      if (inspect(nested)) return true;
    }
    return false;
  };
  return !Array.isArray(pipeline) ||
    pipeline.some((stage) => !stage || typeof stage !== 'object' || Array.isArray(stage) || Object.keys(stage).length !== 1 || !Object.keys(stage)[0].startsWith('$')) ||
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
