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
test('tenant aggregation scanner rejects cyclic input but permits shared acyclic references', () => {
  const cyclic = { $match: { active: true } }; cyclic.self = cyclic;
  assert.equal(hasUnsafeTenantAggregation([cyclic]), true);
  const shared = { $match: { active: true } };
  assert.equal(hasUnsafeTenantAggregation([{ $facet: { first: [shared], second: [shared] } }]), false);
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


import { projectDiscoverableMember, escapeDiscoveryFilter } from '../server/memberPrivacy.mjs';

const discoveryProfile = { _id:'profile', accountId:'internal-account-id', displayName:'Member', profileVisibility:'members', age:30, gender:'female', country:'Uganda', region:'Kampala', language:'English', bio:'Bio', deenValues:'Values', familyBackground:'Private', marriageGoals:'Goals', preferences:{secret:true}, verificationStatus:'verified', waliStatus:'connected', chapterId:'chapter', discoveryFieldVisibility:{} };

test('discovery defaults to identity only and excludes internal account identifiers', () => {
  const result = projectDiscoverableMember(discoveryProfile);
  assert.deepEqual(Object.keys(result).sort(), ['_id','displayName'].sort());
  assert.equal(result.accountId, undefined);
});

test('private profiles are excluded regardless of individual field consent', () => {
  const result = projectDiscoverableMember({...discoveryProfile,profileVisibility:'private',discoveryFieldVisibility:{age:true,bio:true},discoveryBioVisible:true});
  assert.equal(result, null);
});

test('only individually opted-in fields are exposed', () => {
  const result = projectDiscoverableMember({...discoveryProfile,profileVisibility:'members',discoveryFieldVisibility:{age:true,country:true,bio:true}});
  assert.equal(result.age, 30);
  assert.equal(result.country, 'Uganda');
  assert.equal(result.bio, 'Bio');
  for (const field of ['accountId','gender','region','language','deenValues','marriageGoals','familyBackground','preferences','chapterId','verificationStatus','waliStatus']) assert.equal(result[field], undefined);
});

test('legacy consent is limited to bio, deen and marriage goals', () => {
  const result = projectDiscoverableMember({...discoveryProfile,discoveryBioVisible:true,discoveryDeenVisible:true,discoveryGoalsVisible:true});
  assert.equal(result.bio, 'Bio');
  assert.equal(result.deenValues, 'Values');
  assert.equal(result.marriageGoals, 'Goals');
  assert.equal(result.age, undefined);
});

test('discovery projection accepts Mongoose-like documents and escapes filter text', () => {
  const result = projectDiscoverableMember({toObject:()=>({...discoveryProfile,discoveryFieldVisibility:{gender:true}})});
  assert.equal(result.gender, 'female');
  assert.equal(result.familyBackground, undefined);
  const value = 'Kampala.*[test]\\\\';
  const escaped = escapeDiscoveryFilter(value);
  assert.ok(new RegExp(`^${escaped}import test from 'node:test';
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
test('tenant aggregation scanner rejects cyclic input but permits shared acyclic references', () => {
  const cyclic = { $match: { active: true } }; cyclic.self = cyclic;
  assert.equal(hasUnsafeTenantAggregation([cyclic]), true);
  const shared = { $match: { active: true } };
  assert.equal(hasUnsafeTenantAggregation([{ $facet: { first: [shared], second: [shared] } }]), false);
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


import { projectDiscoverableMember, escapeDiscoveryFilter } from '../server/memberPrivacy.mjs';

const discoveryProfile = { _id:'profile', accountId:'internal-account-id', displayName:'Member', profileVisibility:'members', age:30, gender:'female', country:'Uganda', region:'Kampala', language:'English', bio:'Bio', deenValues:'Values', familyBackground:'Private', marriageGoals:'Goals', preferences:{secret:true}, verificationStatus:'verified', waliStatus:'connected', chapterId:'chapter', discoveryFieldVisibility:{} };

test('discovery defaults to identity only and excludes internal account identifiers', () => {
  const result = projectDiscoverableMember(discoveryProfile);
  assert.deepEqual(Object.keys(result).sort(), ['_id','displayName'].sort());
  assert.equal(result.accountId, undefined);
});

test('private profiles are excluded regardless of individual field consent', () => {
  const result = projectDiscoverableMember({...discoveryProfile,profileVisibility:'private',discoveryFieldVisibility:{age:true,bio:true},discoveryBioVisible:true});
  assert.equal(result, null);
});

test('only individually opted-in fields are exposed', () => {
  const result = projectDiscoverableMember({...discoveryProfile,profileVisibility:'members',discoveryFieldVisibility:{age:true,country:true,bio:true}});
  assert.equal(result.age, 30);
  assert.equal(result.country, 'Uganda');
  assert.equal(result.bio, 'Bio');
  for (const field of ['accountId','gender','region','language','deenValues','marriageGoals','familyBackground','preferences','chapterId','verificationStatus','waliStatus']) assert.equal(result[field], undefined);
});

test('legacy consent is limited to bio, deen and marriage goals', () => {
  const result = projectDiscoverableMember({...discoveryProfile,discoveryBioVisible:true,discoveryDeenVisible:true,discoveryGoalsVisible:true});
  assert.equal(result.bio, 'Bio');
  assert.equal(result.deenValues, 'Values');
  assert.equal(result.marriageGoals, 'Goals');
  assert.equal(result.age, undefined);
});

test('discovery projection accepts Mongoose-like documents and escapes filter text', () => {
  const result = projectDiscoverableMember({toObject:()=>({...discoveryProfile,discoveryFieldVisibility:{gender:true}})});
  assert.equal(result.gender, 'female');
  assert.equal(result.familyBackground, undefined);
  const value = 'Kampala.*[test]\\\\';
  const escaped = escapeDiscoveryFilter(value);
).test(value));
  assert.equal(new RegExp(`^${escaped}import test from 'node:test';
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
test('tenant aggregation scanner rejects cyclic input but permits shared acyclic references', () => {
  const cyclic = { $match: { active: true } }; cyclic.self = cyclic;
  assert.equal(hasUnsafeTenantAggregation([cyclic]), true);
  const shared = { $match: { active: true } };
  assert.equal(hasUnsafeTenantAggregation([{ $facet: { first: [shared], second: [shared] } }]), false);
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


import { projectDiscoverableMember, escapeDiscoveryFilter } from '../server/memberPrivacy.mjs';

const discoveryProfile = { _id:'profile', accountId:'internal-account-id', displayName:'Member', profileVisibility:'members', age:30, gender:'female', country:'Uganda', region:'Kampala', language:'English', bio:'Bio', deenValues:'Values', familyBackground:'Private', marriageGoals:'Goals', preferences:{secret:true}, verificationStatus:'verified', waliStatus:'connected', chapterId:'chapter', discoveryFieldVisibility:{} };

test('discovery defaults to identity only and excludes internal account identifiers', () => {
  const result = projectDiscoverableMember(discoveryProfile);
  assert.deepEqual(Object.keys(result).sort(), ['_id','displayName'].sort());
  assert.equal(result.accountId, undefined);
});

test('private profiles are excluded regardless of individual field consent', () => {
  const result = projectDiscoverableMember({...discoveryProfile,profileVisibility:'private',discoveryFieldVisibility:{age:true,bio:true},discoveryBioVisible:true});
  assert.equal(result, null);
});

test('only individually opted-in fields are exposed', () => {
  const result = projectDiscoverableMember({...discoveryProfile,profileVisibility:'members',discoveryFieldVisibility:{age:true,country:true,bio:true}});
  assert.equal(result.age, 30);
  assert.equal(result.country, 'Uganda');
  assert.equal(result.bio, 'Bio');
  for (const field of ['accountId','gender','region','language','deenValues','marriageGoals','familyBackground','preferences','chapterId','verificationStatus','waliStatus']) assert.equal(result[field], undefined);
});

test('legacy consent is limited to bio, deen and marriage goals', () => {
  const result = projectDiscoverableMember({...discoveryProfile,discoveryBioVisible:true,discoveryDeenVisible:true,discoveryGoalsVisible:true});
  assert.equal(result.bio, 'Bio');
  assert.equal(result.deenValues, 'Values');
  assert.equal(result.marriageGoals, 'Goals');
  assert.equal(result.age, undefined);
});

test('discovery projection accepts Mongoose-like documents and escapes filter text', () => {
  const result = projectDiscoverableMember({toObject:()=>({...discoveryProfile,discoveryFieldVisibility:{gender:true}})});
  assert.equal(result.gender, 'female');
  assert.equal(result.familyBackground, undefined);
  const value = 'Kampala.*[test]\\\\';
  const escaped = escapeDiscoveryFilter(value);
).test('KampalaXYZt'), false, 'regex metacharacters must remain literal rather than broaden discovery filters');
  assert.notEqual(escaped, value);
});

test('member visibility schema is default-deny and profile updates remain partial', () => {
  const model = fs.readFileSync(new URL('../server/models/Member.ts', import.meta.url), 'utf8');
  const validation = fs.readFileSync(new URL('../server/validation.ts', import.meta.url), 'utf8');
  for (const field of ['age','gender','country','region','language','bio','deenValues','marriageGoals']) {
    assert.ok(model.includes(field + ': { type: Boolean, default: false }'), 'default-deny model field missing: ' + field);
    assert.ok(validation.includes(field + ':z.boolean().optional()'), 'validation field missing: ' + field);
  }
  assert.ok(validation.includes('export const profileUpdateSchema = profileSchema.partial()'));
});

test('unknown or missing profile visibility fails closed', () => {
  assert.equal(projectDiscoverableMember({...discoveryProfile, profileVisibility: undefined}), null);
  assert.equal(projectDiscoverableMember({...discoveryProfile, profileVisibility: 'unknown'}), null);
});

test('tenant middleware explicitly rejects overwrite query options', () => {
  const source = fs.readFileSync(new URL('../server/tenantContext.ts', import.meta.url), 'utf8');
  assert.match(source, /getOptions\(\)\.overwrite === true/);
  assert.match(source, /Overwrite updates are disabled for tenant-owned collections/);
});

test('tenant middleware disables replacement writes and scopes legacy count operations', () => {
  const source = fs.readFileSync(new URL('../server/tenantContext.ts', import.meta.url), 'utf8');
  assert.match(source, /'findOneAndRemove'/);
  assert.match(source, /'count', 'countDocuments'/);
  assert.match(source, /Replacement updates are disabled for tenant-owned collections/);
  assert.match(source, /pre\('replaceOne',[\s\S]*?replaceOne is disabled for tenant-owned collections/);
  assert.match(source, /pre\('findOneAndReplace',[\s\S]*?findOneAndReplace is disabled for tenant-owned collections/);
  assert.doesNotMatch(source, /'findOneAndReplace'.*'replaceOne'/);
});
