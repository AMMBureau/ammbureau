import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIVE_REQUEST_INDEX_CONFIRMATION, ACTIVE_REQUEST_INDEX_SPECS, preflightActiveRequestIndexes, applyActiveRequestIndexes } from '../server/activeRequestIndexPreflight.mjs';

function fakeDb(duplicates = {}, invalidIdentities = {}) {
  const calls = { aggregate: [], createIndex: [] };
  return {
    calls,
    db: { collection(name) { return {
      aggregate(pipeline) {
        calls.aggregate.push({ name, pipeline });
        return {
          maxTimeMS(value) { calls.aggregate.at(-1).maxTimeMS = value; return this; },
          async toArray() { return pipeline.some((stage) => stage.$count) ? (invalidIdentities[name] ?? []) : (duplicates[name] ?? []); },
        };
      },
      async createIndex(key, options) { calls.createIndex.push({ name, key, options }); return options.name; },
    }; } },
  };
}

test('preflight checks exactly the three active-request collections and is read-only', async () => {
  const { db, calls } = fakeDb(); const result = await preflightActiveRequestIndexes(db);
  assert.equal(result.ready, true); assert.equal(result.readOnly, true);
  assert.deepEqual(result.results.map((item) => item.collection), ACTIVE_REQUEST_INDEX_SPECS.map((item) => item.collection));
  assert.equal(calls.aggregate.length, 6); assert.deepEqual(calls.aggregate.map((call) => call.maxTimeMS), Array(6).fill(10_000)); assert.equal(calls.createIndex.length, 0);
});

test('preflight fails closed when an aggregation cursor cannot enforce maxTimeMS', async () => {
  const { db } = fakeDb();
  const originalCollection = db.collection;
  db.collection = (name) => {
    const collection = originalCollection(name);
    collection.aggregate = () => ({ toArray: async () => [] });
    return collection;
  };
  await assert.rejects(() => preflightActiveRequestIndexes(db), /bounded aggregation cursor/);
});

test('preflight groups active states and never projects identifying values', async () => {
  const { db, calls } = fakeDb(); await preflightActiveRequestIndexes(db);
  for (const { pipeline } of calls.aggregate) {
    if (pipeline.some((stage) => stage.$group)) {
      assert.deepEqual(pipeline.at(-2), { $project: { _id: 0, duplicateCount: '$count' } });
    } else {
      assert.ok(pipeline.some((stage) => stage.$count === 'invalidCount'));
    }
  }
});
test('approved deletion requests remain covered by active-request uniqueness until erasure completes', () => {
  const deletion = ACTIVE_REQUEST_INDEX_SPECS.find((spec) => spec.collection === 'datarightsrequests');
  const verification = ACTIVE_REQUEST_INDEX_SPECS.find((spec) => spec.collection === 'verificationcases');
  assert.deepEqual(deletion.partialFilterExpression.$or, [
    { status: 'pending' }, { status: 'in_review' }, { status: 'approved' },
  ]);
  assert.deepEqual(deletion.duplicateMatch.$or, deletion.partialFilterExpression.$or);
  assert.deepEqual(verification.partialFilterExpression.$or, [
    { status: 'pending' }, { status: 'in_review' },
  ]);
});

test('invalid-identity aggregation rejects missing, null and non-ObjectId tenant/owner values', async () => {
  const { db, calls } = fakeDb();
  await preflightActiveRequestIndexes(db);
  const identityPipelines = calls.aggregate.filter(({ pipeline }) => pipeline.some((stage) => stage.$count === 'invalidCount'));
  assert.equal(identityPipelines.length, 3);
  for (let i = 0; i < identityPipelines.length; i += 1) {
    const spec = ACTIVE_REQUEST_INDEX_SPECS[i];
    const expression = identityPipelines[i].pipeline.find((stage) => stage.$match?.$expr)?.$match.$expr;
    assert.deepEqual(expression, {
      $or: spec.identityFields.map((field) => ({ $ne: [{ $type: `$${field}` }, 'objectId'] })),
    });
  }
});

test('duplicate active groups block every index creation without exposing identifiers', async () => {
  const { db, calls } = fakeDb({ datarightsrequests: [{ duplicateCount: 2 }] });
  const result = await applyActiveRequestIndexes(db, { confirmation: ACTIVE_REQUEST_INDEX_CONFIRMATION, writesQuiesced: true });
  assert.equal(result.applied, false); assert.equal(result.reason, 'duplicate_active_requests');
  assert.equal(result.preflight.ready, false); assert.equal(calls.createIndex.length, 0);
  assert.equal(JSON.stringify(result).includes('tenantId'), false); assert.equal(JSON.stringify(result).includes('accountId'), false);
});

test('active records with malformed BSON identity types block index creation', async () => {
  const { db, calls } = fakeDb({}, { datarightsrequests: [{ invalidCount: 2 }] });
  const result = await applyActiveRequestIndexes(db, {
    confirmation: ACTIVE_REQUEST_INDEX_CONFIRMATION,
    writesQuiesced: true,
  });
  assert.equal(result.applied, false);
  assert.equal(result.reason, 'invalid_identity_active_requests');
  assert.equal(result.blockers.hasInvalidIdentity, true);
  assert.equal(result.preflight.results[0].invalidIdentityCount, 2);
  assert.equal(calls.createIndex.length, 0);
});
test('active records with missing tenant or owner keys block index creation', async () => {
  const { db, calls } = fakeDb({}, { verificationcases: [{ invalidCount: 1 }] });
  const result = await applyActiveRequestIndexes(db, { confirmation: ACTIVE_REQUEST_INDEX_CONFIRMATION, writesQuiesced: true });
  assert.equal(result.applied, false);
  assert.equal(result.reason, 'invalid_identity_active_requests');
  assert.deepEqual(result.blockers, { hasDuplicates: false, hasInvalidIdentity: true });
  assert.equal(result.preflight.results.find((item) => item.collection === 'verificationcases').invalidIdentityCount, 1);
  assert.equal(calls.createIndex.length, 0);
});

test('mixed duplicate and invalid-identity blockers are classified separately', async () => {
  const { db, calls } = fakeDb(
    { datarightsrequests: [{ duplicateCount: 2 }] },
    { walirelationships: [{ invalidCount: 1 }] },
  );
  const result = await applyActiveRequestIndexes(db, {
    confirmation: ACTIVE_REQUEST_INDEX_CONFIRMATION,
    writesQuiesced: true,
  });
  assert.equal(result.applied, false);
  assert.equal(result.reason, 'duplicate_and_invalid_identity_active_requests');
  assert.deepEqual(result.blockers, { hasDuplicates: true, hasInvalidIdentity: true });
  assert.equal(calls.createIndex.length, 0);
});

test('index application requires explicit confirmation and a write-quiescence declaration', async () => {
  const { db } = fakeDb();
  await assert.rejects(() => applyActiveRequestIndexes(db, { writesQuiesced: true }), /confirmation/);
  await assert.rejects(() => applyActiveRequestIndexes(db, { confirmation: ACTIVE_REQUEST_INDEX_CONFIRMATION }), /quiesced/);
});

test('clean preflight creates all three unique partial indexes with the intended predicates', async () => {
  const { db, calls } = fakeDb();
  const result = await applyActiveRequestIndexes(db, { confirmation: ACTIVE_REQUEST_INDEX_CONFIRMATION, writesQuiesced: true });
  assert.equal(result.applied, true); assert.equal(calls.createIndex.length, 3);
  for (let i = 0; i < ACTIVE_REQUEST_INDEX_SPECS.length; i += 1) {
    const expected = ACTIVE_REQUEST_INDEX_SPECS[i], actual = calls.createIndex[i];
    assert.equal(actual.name, expected.collection); assert.deepEqual(actual.key, expected.key);
    assert.equal(actual.options.name, expected.indexName); assert.equal(actual.options.unique, true);
    assert.deepEqual(actual.options.partialFilterExpression, expected.partialFilterExpression);
  }
});

test('index creation errors propagate rather than being reported as success', async () => {
  const { db } = fakeDb(), original = db.collection;
  db.collection = (name) => { const collection = original(name); if (name === 'verificationcases') collection.createIndex = async () => { throw new Error('index build failed'); }; return collection; };
  await assert.rejects(() => applyActiveRequestIndexes(db, { confirmation: ACTIVE_REQUEST_INDEX_CONFIRMATION, writesQuiesced: true }), /index build failed/);
});
