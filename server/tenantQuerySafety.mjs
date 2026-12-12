const PROHIBITED_AGGREGATION_STAGES = new Set([
  '$lookup', '$unionWith', '$graphLookup', '$out', '$merge',
  // These stages can source data outside the tenant-prefiltered collection or
  // operate outside the ordinary collection pipeline contract.
  '$search', '$searchMeta', '$geoNear', '$vectorSearch', '$changeStream',
  '$collStats', '$indexStats', '$documents',
]);

/** Recursively inspect aggregation pipelines, including nested $facet pipelines. */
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

/** Reject query updates that can rename fields into or out of tenant ownership. */
export function hasUnsafeTenantUpdate(update) {
  if (Array.isArray(update)) return true; // Update pipelines are unsupported.
  if (!update || typeof update !== 'object') return false;

  const entries = Object.entries(update);
  const operatorEntries = entries.filter(([key]) => key.startsWith('$'));
  // A pure replacement document is checked and tenant-stamped by the caller.
  if (operatorEntries.length === 0) return false;
  // Mixing replacement fields and update operators is malformed; fail closed.
  if (operatorEntries.length !== entries.length) return true;

  const mutatesTenantOwnership = (paths) => {
    if (!paths || typeof paths !== 'object' || Array.isArray(paths)) return false;
    return Object.keys(paths).some((path) => path === 'tenantId' || path.startsWith('tenantId.'));
  };

  for (const [operator, values] of operatorEntries) {
    if (operator === '$rename') return true;
    if (operator === '$setOnInsert') {
      // Direct tenantId is validated and overwritten by tenant middleware;
      // dotted paths are not covered by that check and must be rejected here.
      if (values && typeof values === 'object' && !Array.isArray(values) && Object.keys(values).some((path) => path.startsWith('tenantId.'))) return true;
      continue;
    }
    if (mutatesTenantOwnership(values)) return true;
  }
  return false;
}
