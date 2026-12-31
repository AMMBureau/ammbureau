/* Read-only preflight and explicitly gated rollout for active-request uniqueness. This dependency-free module accepts a connected MongoDB Db-like object. It is intentionally not wired to application startup because the complete server/bootstrap is not integrated on canonical main. */

export const ACTIVE_REQUEST_INDEX_CONFIRMATION = 'AMMB_ACTIVE_REQUEST_UNIQUE_INDEXES_V1';
const PREFLIGHT_QUERY_MAX_TIME_MS = 10_000;

async function executeBoundedAggregation(collection, pipeline) {
  const cursor = collection.aggregate(pipeline);
  if (!cursor || typeof cursor.maxTimeMS !== 'function' || typeof cursor.toArray !== 'function') {
    throw new TypeError('Active-request preflight requires a bounded aggregation cursor.');
  }
  return cursor.maxTimeMS(PREFLIGHT_QUERY_MAX_TIME_MS).toArray();
}


const ACTIVE_STATUSES = Object.freeze([
  Object.freeze({ status: 'pending' }),
  Object.freeze({ status: 'in_review' }),
]);

// An approved deletion request remains active until a separately authorized erasure workflow completes.
const ACTIVE_DELETION_STATUSES = Object.freeze([
  ...ACTIVE_STATUSES,
  Object.freeze({ status: 'approved' }),
]);

export const ACTIVE_REQUEST_INDEX_SPECS = Object.freeze([
  Object.freeze({
    collection: 'datarightsrequests',
    identityFields: Object.freeze(['tenantId', 'accountId']),
    indexName: 'uniq_active_account_deletion_per_tenant_account',
    key: Object.freeze({ tenantId: 1, accountId: 1, requestType: 1 }),
    partialFilterExpression: Object.freeze({ requestType: 'account_deletion', $or: ACTIVE_DELETION_STATUSES }),
    groupId: Object.freeze({ tenantId: '$tenantId', accountId: '$accountId', requestType: '$requestType' }),
    duplicateMatch: Object.freeze({ requestType: 'account_deletion', $or: ACTIVE_DELETION_STATUSES }),
  }),
  Object.freeze({
    collection: 'verificationcases',
    identityFields: Object.freeze(['tenantId', 'accountId']),
    indexName: 'uniq_active_verification_per_tenant_account_type',
    key: Object.freeze({ tenantId: 1, accountId: 1, type: 1 }),
    partialFilterExpression: Object.freeze({ $or: ACTIVE_STATUSES }),
    groupId: Object.freeze({ tenantId: '$tenantId', accountId: '$accountId', type: '$type' }),
    duplicateMatch: Object.freeze({ $or: ACTIVE_STATUSES }),
  }),
  Object.freeze({
    collection: 'walirelationships',
    identityFields: Object.freeze(['tenantId', 'memberId']),
    indexName: 'uniq_active_wali_per_tenant_member',
    key: Object.freeze({ tenantId: 1, memberId: 1 }),
    partialFilterExpression: Object.freeze({ $or: [Object.freeze({ status: 'invited' }), Object.freeze({ status: 'connected' })] }),
    groupId: Object.freeze({ tenantId: '$tenantId', memberId: '$memberId' }),
    duplicateMatch: Object.freeze({ $or: [Object.freeze({ status: 'invited' }), Object.freeze({ status: 'connected' })] }),
  }),
]);

function duplicatePipeline(spec) {
  return [
    { $match: spec.duplicateMatch },
    { $group: { _id: spec.groupId, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
    // Never return tenant IDs, account IDs, member IDs, or request contents.
    { $project: { _id: 0, duplicateCount: '$count' } },
    { $limit: 50 },
  ];
}

function invalidIdentityPipeline(spec) {
  return [
    { $match: spec.duplicateMatch },
    // Required tenant/owner identifiers must be BSON ObjectIds, not merely non-null.
    // MongoDB unique indexes distinguish strings from ObjectIds, so malformed legacy
    // values must block rollout just like missing/null values.
    { $match: { $expr: { $or: spec.identityFields.map((field) => ({ $ne: [{ $type: `$${field}` }, 'objectId'] })) } } },
    { $count: 'invalidCount' },
  ];
}

export async function preflightActiveRequestIndexes(db) {
  if (!db || typeof db.collection !== 'function') throw new TypeError('A connected MongoDB Db-like object is required.');
  const results = [];
  for (const spec of ACTIVE_REQUEST_INDEX_SPECS) {
    const collection = db.collection(spec.collection);
    if (!collection || typeof collection.aggregate !== 'function') throw new TypeError(`Collection ${spec.collection} does not support aggregate().`);
    const rows = await executeBoundedAggregation(collection, duplicatePipeline(spec));
    const invalidRows = await executeBoundedAggregation(collection, invalidIdentityPipeline(spec));
    const invalidIdentityCount = Number(invalidRows[0]?.invalidCount ?? 0);
    results.push(Object.freeze({
      collection: spec.collection,
      indexName: spec.indexName,
      duplicateGroupsSampled: rows.length,
      sampleDuplicateCounts: rows.map((row) => Number(row.duplicateCount)),
      invalidIdentityCount,
      ready: rows.length === 0 && invalidIdentityCount === 0,
    }));
  }
  return Object.freeze({ ready: results.every((result) => result.ready), readOnly: true, results: Object.freeze(results) });
}

export async function applyActiveRequestIndexes(db, options = {}) {
  if (options.confirmation !== ACTIVE_REQUEST_INDEX_CONFIRMATION) throw new Error('Explicit migration confirmation is required.');
  if (options.writesQuiesced !== true) throw new Error('Writes to the three active-request collections must be quiesced during index creation.');
  const preflight = await preflightActiveRequestIndexes(db);
  if (!preflight.ready) {
    const hasDuplicates = preflight.results.some((result) => result.duplicateGroupsSampled > 0);
    const hasInvalidIdentity = preflight.results.some((result) => result.invalidIdentityCount > 0);
    const reason = hasDuplicates && hasInvalidIdentity
      ? 'duplicate_and_invalid_identity_active_requests'
      : hasDuplicates
        ? 'duplicate_active_requests'
        : 'invalid_identity_active_requests';
    return Object.freeze({
      applied: false,
      reason,
      blockers: Object.freeze({ hasDuplicates, hasInvalidIdentity }),
      preflight,
      created: Object.freeze([]),
    });
  }
  const created = [];
  for (const spec of ACTIVE_REQUEST_INDEX_SPECS) {
    const name = await db.collection(spec.collection).createIndex(spec.key, {
      name: spec.indexName,
      unique: true,
      partialFilterExpression: spec.partialFilterExpression,
    });
    created.push(Object.freeze({ collection: spec.collection, indexName: name }));
  }
  return Object.freeze({ applied: true, preflight, created: Object.freeze(created) });
}
