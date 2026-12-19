import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { hasUnsafeTenantAggregation, hasUnsafeTenantUpdate } from '../server/tenantQuerySafety.mjs';
test('tenant aggregation blocks direct cross-collection and write stages', () => {
  for (const stage of ['$lookup', '$unionWith', '$graphLookup', '$out', '$merge']) assert.equal(hasUnsafeTenantAggregation([{ [stage]: {} }]), true, `${stage} blocked`);
  assert.equal(hasUnsafeTenantAggregation([{ $match: { active: true } }, { $sort: { createdAt: -1 } }]), false);
});
test('tenant aggregation blocks unscoped/search/positional stages', () => {
  for (const stage of ['$search', '$searchMeta', '$geoNear', '$vectorSearch', '$changeStream', '$collStats', '$indexStats', '$documents']) assert.equal(hasUnsafeTenantAggregation([{ [stage]: {} }]), true, `${stage} blocked`);
});
test('tenant aggregation rejects malformed pipelines and stages', () => {
  assert.equal(hasUnsafeTenantAggregation(null), true); assert.equal(hasUnsafeTenantAggregation({ $match: {} }), true);
  assert.equal(hasUnsafeTenantAggregation([null]), true); assert.equal(hasUnsafeTenantAggregation([[{ $match: {} }]]), true);
});
test('tenant aggregation recursively blocks cross-tenant stages nested in $facet', () => {
  const nested = [{ $facet: { safe: [{ $match: { active: true } }], unsafe: [{ $lookup: { from: 'members', pipeline: [{ $match: {} }], as: 'joined' } }] } }];
  assert.equal(hasUnsafeTenantAggregation(nested), true);
  assert.equal(hasUnsafeTenantAggregation([{ $facet: { branches: [{ $unionWith: { coll: 'accounts' } }] } }]), true);
  assert.equal(hasUnsafeTenantAggregation([{ $facet: { branches: [{ $facet: { deep: [{ $graphLookup: {} }] } }] } }]), true);
});
test('tenant aggregation scanner handles nested arrays and objects without cycles', () => {
  const cyclic = { $match: { active: true } }; cyclic.self = cyclic;
  assert.equal(hasUnsafeTenantAggregation([cyclic]), false);
  assert.equal(hasUnsafeTenantAggregation([{ $facet: { nested: [{ $merge: 'unsafe' }] } }]), true);
});
test('tenant query updates reject $rename and direct tenant ownership mutations', () => {
  assert.equal(hasUnsafeTenantUpdate({ $rename: { tenantId: 'oldTenantId' } }), true);
  assert.equal(hasUnsafeTenantUpdate({ $rename: { oldField: 'tenantId' } }), true);
  for (const operator of ['$set', '$unset', '$inc', '$mul', '$min', '$max', '$currentDate']) assert.equal(hasUnsafeTenantUpdate({ [operator]: { tenantId: 'other' } }), true);
  assert.equal(hasUnsafeTenantUpdate({ $set: { name: 'member' } }), false);
});
test('tenant update pipeline remains rejected; $setOnInsert is handled by scoped middleware', () => {
  assert.equal(hasUnsafeTenantUpdate([{ $set: { tenantId: 'other' } }]), true);
  assert.equal(hasUnsafeTenantUpdate({ $setOnInsert: { tenantId: 'expected' } }), false);
});
test('tenant updates block direct and dotted tenant ownership mutations', () => {
  for (const update of [
    { $set: { tenantId: 'other-tenant' } }, { $set: { 'tenantId.owner': 'other-tenant' } },
    { $unset: { 'tenantId.slug': 1 } }, { $inc: { 'tenantId.version': 1 } },
    { $setOnInsert: { 'tenantId.owner': 'other-tenant' } }, { $min: { tenantId: 'other-tenant' } },
  ]) assert.equal(hasUnsafeTenantUpdate(update), true, JSON.stringify(update));
  assert.equal(hasUnsafeTenantUpdate({ $set: { displayName: 'Updated' } }), false);
  assert.equal(hasUnsafeTenantUpdate({ $setOnInsert: { displayName: 'New member' } }), false);
});
test('tenant updates fail closed for mixed operator and replacement documents but allow caller-checked replacements', () => {
  assert.equal(hasUnsafeTenantUpdate({ $set: { displayName: 'Updated' }, tenantId: 'other-tenant' }), true);
  assert.equal(hasUnsafeTenantUpdate([{ $set: { tenantId: 'other-tenant' } }]), true);
  assert.equal(hasUnsafeTenantUpdate({ displayName: 'Updated' }), false);
  assert.equal(hasUnsafeTenantUpdate({ tenantId: 'same-tenant', displayName: 'Updated' }), false);
});

test('tenant updates protect tenant and demo metadata through direct, dotted and nested paths', () => {
  for (const field of ['tenantId', 'demoBatchId', 'isDemoData']) {
    assert.equal(hasUnsafeTenantUpdate({ $set: { [field]: 'caller-value' } }), true, field);
    assert.equal(hasUnsafeTenantUpdate({ $unset: { [`profile.${field}`]: 1 } }), true, field);
    assert.equal(hasUnsafeTenantUpdate({ $inc: { [`metadata.${field}`]: 1 } }), true, field);
    assert.equal(hasUnsafeTenantUpdate({ $set: { profile: { [field]: 'caller-value' } } }), true, field);
  }
  assert.equal(hasUnsafeTenantUpdate({ $set: { displayName: 'Safe update' } }), false);
});

test('$setOnInsert allows only root protected keys for server middleware stamping', () => {
  assert.equal(hasUnsafeTenantUpdate({ $setOnInsert: { tenantId: 'caller', demoBatchId: 'caller', isDemoData: true } }), false);
  assert.equal(hasUnsafeTenantUpdate({ $setOnInsert: { 'profile.tenantId': 'other' } }), true);
  assert.equal(hasUnsafeTenantUpdate({ $setOnInsert: { profile: { tenantId: 'other' } } }), true);
  assert.equal(hasUnsafeTenantUpdate({ $setOnInsert: { flags: { isDemoData: true } } }), true);
  assert.equal(hasUnsafeTenantUpdate({ $setOnInsert: { profile: { nested: { demoBatchId: 'caller' } } } }), true);
});

test('tenant update validation fails closed on malformed operator payloads and cycles', () => {
  assert.equal(hasUnsafeTenantUpdate({ $set: null }), true);
  assert.equal(hasUnsafeTenantUpdate({ $set: [] }), true);
  const cyclic = {}; cyclic.nested = cyclic;
  assert.equal(hasUnsafeTenantUpdate({ $set: cyclic }), true);
});

test('tenant middleware overwrites all root upsert provenance fields from authenticated scope', () => {
  const source = fs.readFileSync(new URL('../server/tenantContext.ts', import.meta.url), 'utf8');
  assert.match(source, /setOnInsert\.tenantId = scope\.tenantId/);
  assert.match(source, /setOnInsert\.demoBatchId = scope\.demoBatchId \|\| undefined/);
  assert.match(source, /setOnInsert\.isDemoData = Boolean\(scope\.demoBatchId\)/);
});
