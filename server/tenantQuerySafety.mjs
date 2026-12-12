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
  return !Array.isArray(pipeline) || pipeline.some((stage) => !stage || typeof stage !== 'object' || Array.isArray(stage)) || inspect(pipeline);
}
export function hasUnsafeTenantUpdate(update) {
  if (Array.isArray(update)) return true;
  if (!update || typeof update !== 'object') return false;
  const entries = Object.entries(update);
  const operatorEntries = entries.filter(([key]) => key.startsWith('$'));
  if (operatorEntries.length === 0) return false;
  if (operatorEntries.length !== entries.length) return true;
  const mutatesTenantOwnership = (paths) => {
    if (!paths || typeof paths !== 'object' || Array.isArray(paths)) return false;
    return Object.keys(paths).some((path) => path === 'tenantId' || path.startsWith('tenantId.'));
  };
  for (const [operator, values] of operatorEntries) {
    if (operator === '$rename') return true;
    if (operator === '$setOnInsert') {
      if (values && typeof values === 'object' && !Array.isArray(values) && Object.keys(values).some((path) => path.startsWith('tenantId.'))) return true;
      continue;
    }
    if (mutatesTenantOwnership(values)) return true;
  }
  return false;
}
