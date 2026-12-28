import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { hasUnsafeTenantAggregation, hasUnsafeTenantFilter, hasUnsafeTenantUpdate } from '../server/tenantQuerySafety.mjs';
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

test('tenant updates reject custom nested objects while preserving recognized scalar values', () => {
  class CustomPayload {
    constructor() { this.tenantId = 'attacker-controlled'; }
  }
  class CustomValue {
    constructor() { this.value = 'untrusted'; }
  }
  assert.equal(hasUnsafeTenantUpdate({ $set: { profile: new CustomPayload() } }), true);
  assert.equal(hasUnsafeTenantUpdate({ $set: { profile: new CustomValue() } }), true);
  assert.equal(hasUnsafeTenantUpdate({ $set: { createdAt: new Date('2026-01-01T00:00:00.000Z'), pattern: /member/i } }), false);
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
  const result = projectDiscoverableMember({...discoveryProfile,discoveryBioVisible:true,discoveryDeenVisible:true,discoveryFamilyVisible:true,discoveryGoalsVisible:true});
  assert.equal(result.bio, 'Bio');
  assert.equal(result.deenValues, 'Values');
  assert.equal(result.familyBackground, 'Private');
  assert.equal(result.marriageGoals, 'Goals');
  assert.equal(result.age, undefined);
});

test('discovery projection accepts Mongoose-like documents and escapes filter text', () => {
  const result = projectDiscoverableMember({toObject:()=>({...discoveryProfile,discoveryFieldVisibility:{gender:true}})});
  assert.equal(result.gender, 'female');
  assert.equal(result.familyBackground, undefined);
  const value = 'Kampala.*[test]\\\\';
  const escaped = escapeDiscoveryFilter(value);
  assert.ok(new RegExp(`^${escaped}$`).test(value));
  assert.equal(new RegExp(`^${escaped}$`).test('KampalaXYZt'), false, 'regex metacharacters must remain literal rather than broaden discovery filters');
  assert.notEqual(escaped, value);
});

test('discovery filter escaping rejects coercion and never executes caller-controlled conversion', () => {
  let calls = 0;
  const hostile = {};
  Object.defineProperty(hostile, 'toString', {
    enumerable: true,
    get() { calls += 1; return () => '.*'; },
  });
  assert.throws(() => escapeDiscoveryFilter(hostile), /DISCOVERY_FILTER_MUST_BE_STRING/);
  assert.throws(() => escapeDiscoveryFilter(new String('Kampala')), /DISCOVERY_FILTER_MUST_BE_STRING/);
  assert.throws(() => escapeDiscoveryFilter(null), /DISCOVERY_FILTER_MUST_BE_STRING/);
  assert.equal(calls, 0, 'untrusted conversion hooks must never execute');
  assert.equal(escapeDiscoveryFilter('Kampala.*'), 'Kampala\\.\\*');
});

test('member visibility schema is default-deny and profile updates remain partial', () => {
  const model = fs.readFileSync(new URL('../server/models/Member.ts', import.meta.url), 'utf8');
  const validation = fs.readFileSync(new URL('../server/validation.ts', import.meta.url), 'utf8');
  for (const field of ['age','gender','country','region','language','bio','deenValues','familyBackground','marriageGoals']) {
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

test('member visibility and consent schema defaults preserve fail-closed discovery', () => {
  const model = fs.readFileSync(new URL('../server/models/Member.ts', import.meta.url), 'utf8');
  assert.match(model, /profileVisibility:\s*\{\s*type:\s*String,\s*enum:\s*\['members',\s*'private'\],\s*default:\s*'members'\s*\}/);
  for (const field of ['discoveryBioVisible', 'discoveryDeenVisible', 'discoveryFamilyVisible', 'discoveryGoalsVisible', 'photoConsent']) {
    assert.match(model, new RegExp(field + ':\\s*\\{\\s*type:\\s*Boolean,\\s*default:\\s*false\\s*\\}'), field + ' must default to no consent');
  }
  assert.match(model, /discoveryFieldVisibility:\s*\{\s*type:\s*DiscoveryFieldVisibilitySchema,\s*default:\s*\(\)\s*=>\s*\(\{\}\)\s*\}/);
});


test('family background is discoverable only with explicit field-level or legacy consent', () => {
  const denied = projectDiscoverableMember({...discoveryProfile, discoveryFieldVisibility: { familyBackground: false }, discoveryFamilyVisible: true });
  assert.equal(denied.familyBackground, undefined, 'explicit field-level denial overrides legacy consent');
  const fieldConsent = projectDiscoverableMember({...discoveryProfile, discoveryFieldVisibility: { familyBackground: true }});
  assert.equal(fieldConsent.familyBackground, 'Private');
  const legacyConsent = projectDiscoverableMember({...discoveryProfile, discoveryFamilyVisible: true});
  assert.equal(legacyConsent.familyBackground, 'Private');
  const noConsent = projectDiscoverableMember({...discoveryProfile});
  assert.equal(noConsent.familyBackground, undefined);
});


test('tenant aggregation rejects server-global introspection stages at every pipeline depth', () => {
  const stages = ['$currentOp', '$planCacheStats', '$listLocalSessions', '$listSessions'];
  for (const stage of stages) {
    assert.equal(hasUnsafeTenantAggregation([{ [stage]: {} }]), true, `${stage} is not tenant-scopable`);
    assert.equal(hasUnsafeTenantAggregation([{ $facet: { nested: [{ [stage]: {} }] } }]), true, `${stage} is rejected inside $facet`);
    assert.equal(hasUnsafeTenantAggregation([{ $facet: { nested: [{ $facet: { deep: [{ [stage]: {} }] } }] } }]), true, `${stage} is rejected at arbitrary nesting depth`);
  }
});

test('discovery field consent ignores inherited prototype properties', () => {
  const inherited = Object.create({ age: true, bio: true, familyBackground: true });
  const inheritedOnly = projectDiscoverableMember({
    ...discoveryProfile,
    discoveryFieldVisibility: inherited,
    discoveryBioVisible: false,
    discoveryFamilyVisible: false,
  });
  assert.deepEqual(Object.keys(inheritedOnly).sort(), ['_id', 'displayName'].sort());

  const explicitAndInherited = Object.create({ bio: true, gender: true });
  explicitAndInherited.age = true;
  const mixed = projectDiscoverableMember({
    ...discoveryProfile,
    discoveryFieldVisibility: explicitAndInherited,
  });
  assert.equal(mixed.age, 30);
  assert.equal(mixed.bio, undefined);
  assert.equal(mixed.gender, undefined);
});


test('discovery projection rejects inherited visibility, legacy consent, identity and profile values', () => {
  const inheritedSource = Object.assign(Object.create({
    profileVisibility: 'members',
    discoveryBioVisible: true,
    discoveryFamilyVisible: true,
    _id: 'inherited-id',
    displayName: 'Inherited member',
    bio: 'Inherited bio',
    familyBackground: 'Inherited family data',
  }), {
    discoveryFieldVisibility: { bio: true, familyBackground: true },
  });
  const denied = projectDiscoverableMember(inheritedSource);
  assert.equal(denied, null, 'inherited profile visibility must not make a profile discoverable');

  const visibleButInherited = Object.assign(Object.create({
    discoveryBioVisible: true,
    discoveryFamilyVisible: true,
    bio: 'Inherited bio',
    familyBackground: 'Inherited family data',
    age: 42,
  }), {
    profileVisibility: 'members',
    _id: 'member-own-id',
    displayName: 'Member',
    discoveryFieldVisibility: { bio: true, familyBackground: true, age: true },
  });
  const projected = projectDiscoverableMember(visibleButInherited);
  assert.deepEqual(projected, { _id: 'member-own-id', displayName: 'Member' },
    'inherited legacy consent and inherited member values must not enter discovery output');
});

test('discovery projection accepts own visibility and consent while ignoring inherited profile fields', () => {
  const source = Object.assign(Object.create({
    discoveryBioVisible: true,
    bio: 'Inherited bio',
    age: 99,
  }), {
    ...discoveryProfile,
    profileVisibility: 'members',
    discoveryFieldVisibility: { age: true, bio: true },
    age: 31,
    bio: 'Own bio',
  });
  const projected = projectDiscoverableMember(source);
  assert.equal(projected.age, 31);
  assert.equal(projected.bio, 'Own bio');
});

test('tenant aggregation rejects accessor-backed pipeline data without invoking getters', () => {
  let calls = 0;
  const match = {};
  Object.defineProperty(match, 'filter', { enumerable: true, get() { calls += 1; return true; } });
  assert.equal(hasUnsafeTenantAggregation([{ $match: match }]), true);
  assert.equal(calls, 0, 'tenant policy inspection must never execute caller getters');
  const stage = {};
  Object.defineProperty(stage, '$lookup', { enumerable: false, value: { from: 'members' } });
  assert.equal(hasUnsafeTenantAggregation([stage]), true, 'non-enumerable prohibited stages fail closed');
});

test('tenant aggregation rejects symbol keys, sparse arrays and non-plain stage objects', () => {
  const symbolStage = { $match: {} };
  symbolStage[Symbol('hidden')] = true;
  assert.equal(hasUnsafeTenantAggregation([symbolStage]), true);
  const sparse = [];
  sparse.length = 1;
  assert.equal(hasUnsafeTenantAggregation(sparse), true);
  const inheritedStage = Object.assign(Object.create({ $lookup: { from: 'members' } }), { $match: {} });
  assert.equal(hasUnsafeTenantAggregation([inheritedStage]), true);
});

test('tenant update policy rejects accessors and symbol keys without invoking getters', () => {
  let calls = 0;
  const values = {};
  Object.defineProperty(values, 'tenantId', { enumerable: true, get() { calls += 1; return 'foreign'; } });
  assert.equal(hasUnsafeTenantUpdate({ $set: values }), true);
  assert.equal(calls, 0);
  const update = { $set: { displayName: 'Safe' } };
  update[Symbol('hidden')] = true;
  assert.equal(hasUnsafeTenantUpdate(update), true);
});

test('tenant update policy rejects nested array accessors and sparse arrays without invoking getters', () => {
  let calls = 0;
  const nested = [];
  Object.defineProperty(nested, '0', { enumerable: true, configurable: true, get() { calls += 1; return { tenantId: 'foreign' }; } });
  nested.length = 1;
  assert.equal(hasUnsafeTenantUpdate({ $set: { members: nested } }), true);
  assert.equal(calls, 0, 'nested array inspection must never execute getters');
  const sparse = [];
  sparse.length = 1;
  assert.equal(hasUnsafeTenantUpdate({ $set: { members: sparse } }), true);
  const customArray = [];
  Object.setPrototypeOf(customArray, Object.create(Array.prototype));
  customArray.push({ displayName: 'member' });
  assert.equal(hasUnsafeTenantUpdate({ $set: { members: customArray } }), true);
});


test('discovery projection rejects accessor-backed visibility and toObject without invoking getters', () => {
  let calls = 0;
  const visibility = { displayName: 'Member' };
  Object.defineProperty(visibility, 'profileVisibility', {
    enumerable: true,
    get() { calls += 1; return 'members'; },
  });
  assert.equal(projectDiscoverableMember(visibility), null);

  const accessorDocument = {};
  Object.defineProperty(accessorDocument, 'toObject', {
    get() { calls += 1; return () => discoveryProfile; },
  });
  assert.equal(projectDiscoverableMember(accessorDocument), null);
  assert.equal(calls, 0, 'visibility and document conversion accessors must never execute');
});

test('discovery projection rejects accessor-backed consent and profile values without invoking getters', () => {
  let calls = 0;
  const fieldVisibility = {};
  Object.defineProperty(fieldVisibility, 'age', {
    enumerable: true,
    get() { calls += 1; return true; },
  });
  const source = {
    ...discoveryProfile,
    discoveryFieldVisibility: fieldVisibility,
  };
  Object.defineProperty(source, 'discoveryBioVisible', {
    enumerable: true,
    get() { calls += 1; return true; },
  });
  Object.defineProperty(source, 'age', {
    enumerable: true,
    get() { calls += 1; return 99; },
  });
  Object.defineProperty(source, 'bio', {
    enumerable: true,
    get() { calls += 1; return 'secret'; },
  });

  const projected = projectDiscoverableMember(source);
  assert.deepEqual(projected, { _id: 'profile', displayName: 'Member' });
  assert.equal(calls, 0, 'consent and profile accessors must never execute');
});

test('discovery projection preserves inherited Mongoose-like toObject methods', () => {
  class MongooseLikeDocument {
    toObject() {
      return { ...discoveryProfile, discoveryFieldVisibility: { country: true } };
    }
  }
  const projected = projectDiscoverableMember(new MongooseLikeDocument());
  assert.equal(projected.country, 'Uganda');
});


test('tenant query filters reject accessor-backed, inherited, cyclic and custom-class data without invoking getters', () => {
  let calls = 0;
  const accessor = {};
  Object.defineProperty(accessor, 'displayName', { enumerable: true, get() { calls += 1; return 'unsafe'; } });
  assert.equal(hasUnsafeTenantFilter({ profile: accessor }), true);
  const inherited = Object.create({ displayName: 'inherited' });
  assert.equal(hasUnsafeTenantFilter(inherited), true);
  const cyclic = {}; cyclic.self = cyclic;
  assert.equal(hasUnsafeTenantFilter({ profile: cyclic }), true);
  class CustomFilter { toString() { calls += 1; return 'unsafe'; } }
  assert.equal(hasUnsafeTenantFilter({ profile: new (class CustomFilter {})() }), true);
  assert.equal(calls, 0);
});

test('tenant query filters accept ordinary nested filters and supported scalar values', () => {
  assert.equal(hasUnsafeTenantFilter({ active: true, age: { $gte: 18 }, tags: { $in: ['member', 'verified'] } }), false);
  assert.equal(hasUnsafeTenantFilter({ createdAt: { $gte: new Date('2026-01-01T00:00:00Z') } }), false);
  assert.equal(hasUnsafeTenantFilter({ displayName: /^AMMB/i }), false);
  assert.equal(hasUnsafeTenantFilter({ _id: new (class CustomFilter {})() }), true);
});

test('tenant query filters reject JavaScript execution and malformed arrays', () => {
  assert.equal(hasUnsafeTenantFilter({ $where: 'this.tenantId == tenantId' }), true);
  assert.equal(hasUnsafeTenantFilter({ $expr: { $function: { body: 'function() { return true; }', args: [], lang: 'js' } } }), true);
  assert.equal(hasUnsafeTenantFilter({ $expr: { $accumulator: { init: 'function() {}', accumulate: 'function() {}', lang: 'js', args: [] } } }), true);
  assert.equal(hasUnsafeTenantFilter({ $expr: { $eq: ['$tenantId', 'tenant-a'] } }), false);
  const sparse = []; sparse.length = 1;
  assert.equal(hasUnsafeTenantFilter({ age: { $in: sparse } }), true);
  const accessorArray = [];
  Object.defineProperty(accessorArray, '0', { enumerable: true, get() { throw new Error('must not execute'); } });
  accessorArray.length = 1;
  assert.equal(hasUnsafeTenantFilter({ age: { $in: accessorArray } }), true);
});

test('tenant aggregation rejects arrays with custom own properties', () => {
  const pipeline = [{ $match: { tenantId: 'tenant-a' } }];
  pipeline.extra = true;
  assert.equal(hasUnsafeTenantAggregation(pipeline), true);
});

test('tenant update array scanners fail closed on custom, symbol and non-enumerable array properties', () => {
  const custom = [{ displayName: 'safe' }];
  Object.defineProperty(custom, 'unexpected', { value: true, enumerable: true });
  assert.equal(hasUnsafeTenantUpdate({ $set: { list: custom } }), true);

  const symbolKeyed = [{ displayName: 'safe' }];
  symbolKeyed[Symbol('hidden')] = true;
  assert.equal(hasUnsafeTenantUpdate({ $set: { list: symbolKeyed } }), true);

  const hiddenIndex = [];
  Object.defineProperty(hiddenIndex, '0', { value: { displayName: 'safe' }, enumerable: false });
  hiddenIndex.length = 1;
  assert.equal(hasUnsafeTenantUpdate({ $set: { list: hiddenIndex } }), true);
});


test('tenant aggregation rejects non-enumerable numeric array elements at every pipeline depth', () => {
  const outer = [];
  Object.defineProperty(outer, '0', { value: { $match: { active: true } }, enumerable: false });
  outer.length = 1;
  assert.equal(hasUnsafeTenantAggregation(outer), true, 'top-level non-enumerable stage must fail closed');

  const nestedStages = [];
  Object.defineProperty(nestedStages, '0', { value: { $lookup: { from: 'members' } }, enumerable: false });
  nestedStages.length = 1;
  assert.equal(hasUnsafeTenantAggregation([{ $facet: { nested: nestedStages } }]), true,
    'nested non-enumerable pipeline stage must fail closed');

  const nestedData = [];
  Object.defineProperty(nestedData, '0', { value: { $match: { active: true } }, enumerable: false });
  nestedData.length = 1;
  assert.equal(hasUnsafeTenantAggregation([{ $facet: { nested: nestedData } }]), true,
    'non-enumerable nested array values must fail closed even when the stage is otherwise safe');
});


test("tenant middleware has one authoritative plugin and enforces query-filter validation", () => {
  const source = fs.readFileSync(new URL('../server/tenantContext.ts', import.meta.url), 'utf8');
  assert.equal((source.match(/export const tenantIsolationPlugin/g) || []).length, 1,
    'tenant middleware must have exactly one plugin declaration');
  assert.match(source, /if \(hasUnsafeTenantFilter\(current\)\) return next\(new Error\('Malformed or unsafe tenant query filter is disabled\.'\)\)/);
  assert.match(source, /const current = this\.getFilter\(\);/);
});

test('tenant query validation rejects non-enumerable hidden properties without invoking accessors', () => {
  const hiddenFilter = { status: 'active' };
  Object.defineProperty(hiddenFilter, 'tenantId', { value: 'tenant-other', enumerable: false });
  assert.equal(hasUnsafeTenantFilter(hiddenFilter), true);

  const accessorFilter = { status: 'active' };
  let getterCalls = 0;
  Object.defineProperty(accessorFilter, 'hidden', {
    enumerable: false,
    get() { getterCalls += 1; throw new Error('must not execute'); },
  });
  assert.equal(hasUnsafeTenantFilter(accessorFilter), true);
  assert.equal(getterCalls, 0);

  const hiddenUpdate = {};
  Object.defineProperty(hiddenUpdate, '$set', {
    value: { displayName: 'Updated' },
    enumerable: false,
  });
  assert.equal(hasUnsafeTenantUpdate(hiddenUpdate), true);

  const hiddenStage = {};
  Object.defineProperty(hiddenStage, '$match', {
    value: { active: true },
    enumerable: false,
  });
  assert.equal(hasUnsafeTenantAggregation([hiddenStage]), true);
});

test('tenant aggregation and filters reject functions and custom class instances but permit BSON/date scalars', () => {
  class CallerValue { constructor() { this.value = 'untrusted'; } }
  assert.equal(hasUnsafeTenantAggregation([{ $match: { value: new CallerValue() } }]), true);
  assert.equal(hasUnsafeTenantAggregation([{ $match: { value: () => true } }]), true);
  assert.equal(hasUnsafeTenantAggregation([{ $match: { createdAt: new Date('2026-12-01T00:00:00.000Z') } }]), false);
  assert.equal(hasUnsafeTenantFilter({ value: new CallerValue() }), true);
  assert.equal(hasUnsafeTenantFilter({ value: () => true }), true);
  assert.equal(hasUnsafeTenantFilter({ createdAt: new Date('2026-12-01T00:00:00.000Z') }), false);
});


test('tenant query safety accepts valid Date scalars using intrinsic brand validation only', () => {
  let overrideInvoked = false;
  const hostile = new Date('2026-12-01T00:00:00.000Z');
  for (const key of ['getTime', 'valueOf', Symbol.toPrimitive]) {
    Object.defineProperty(hostile, key, {
      configurable: true,
      value() {
        overrideInvoked = true;
        throw new Error('hostile Date conversion executed');
      },
    });
  }

  assert.equal(hasUnsafeTenantFilter({ createdAt: hostile }), false);
  assert.equal(hasUnsafeTenantAggregation([{ $match: { createdAt: hostile } }]), false);
  assert.equal(hasUnsafeTenantUpdate({ $set: { createdAt: hostile } }), false);
  assert.equal(overrideInvoked, false);
});

test('tenant query safety rejects invalid Date scalars and Date proxies', () => {
  const invalid = new Date(Number.NaN);
  for (const key of ['getTime', 'valueOf', Symbol.toPrimitive]) {
    Object.defineProperty(invalid, key, {
      configurable: true,
      value() { return 0; },
    });
  }
  const proxy = new Proxy(new Date('2026-12-01T00:00:00.000Z'), {});

  assert.equal(hasUnsafeTenantFilter({ createdAt: invalid }), true);
  assert.equal(hasUnsafeTenantAggregation([{ $match: { createdAt: invalid } }]), true);
  assert.equal(hasUnsafeTenantUpdate({ $set: { createdAt: invalid } }), true);
  assert.equal(hasUnsafeTenantFilter({ createdAt: proxy }), true);
  assert.equal(hasUnsafeTenantAggregation([{ $match: { createdAt: proxy } }]), true);
  assert.equal(hasUnsafeTenantUpdate({ $set: { createdAt: proxy } }), true);
});


test('tenant query filters and updates reject RegExp proxies without invoking instance overrides', () => {
  const valid = /member/i;
  Object.defineProperty(valid, 'source', { configurable: true, get() { throw new Error('hostile source getter must not run'); } });
  assert.equal(hasUnsafeTenantFilter({ displayName: valid }), false);
  assert.equal(hasUnsafeTenantUpdate({ $set: { pattern: valid } }), false);
  assert.equal(hasUnsafeTenantAggregation([{ $match: { displayName: valid } }]), false);

  const proxied = new Proxy(/member/i, {});
  assert.equal(hasUnsafeTenantFilter({ displayName: proxied }), true);
  assert.equal(hasUnsafeTenantUpdate({ $set: { pattern: proxied } }), true);
  assert.equal(hasUnsafeTenantAggregation([{ $match: { displayName: proxied } }]), true);
});

test('tenant query safety converts hostile and revoked Proxy reflection traps into deny results', () => {
  const validFilter = { displayName: 'Member' };
  const validUpdate = { $set: { displayName: 'Member' } };
  const validPipeline = [{ $match: { displayName: 'Member' } }];
  const hostileHandlers = [
    { getPrototypeOf() { throw new Error('hostile prototype trap'); } },
    { ownKeys() { throw new Error('hostile ownKeys trap'); } },
    { getOwnPropertyDescriptor() { throw new Error('hostile descriptor trap'); } },
  ];

  for (const handler of hostileHandlers) {
    assert.equal(hasUnsafeTenantFilter(new Proxy(validFilter, handler)), true);
    assert.equal(hasUnsafeTenantUpdate(new Proxy(validUpdate, handler)), true);
    assert.equal(hasUnsafeTenantAggregation(new Proxy(validPipeline, handler)), true);

    assert.equal(hasUnsafeTenantFilter({ nested: new Proxy(validFilter, handler) }), true);
    assert.equal(hasUnsafeTenantUpdate({ $set: new Proxy({ displayName: 'Member' }, handler) }), true);
    assert.equal(hasUnsafeTenantAggregation([{ $match: new Proxy(validFilter, handler) }]), true);
  }

  for (const value of [validFilter, validUpdate, validPipeline]) {
    const revoked = Proxy.revocable(value, {});
    revoked.revoke();
    if (Array.isArray(value)) {
      assert.equal(hasUnsafeTenantAggregation(revoked.proxy), true);
    } else {
      assert.equal(hasUnsafeTenantFilter(revoked.proxy), true);
      assert.equal(hasUnsafeTenantUpdate(revoked.proxy), true);
    }
  }
});


test('tenant update policy rejects nullish and primitive update payloads', () => {
  for (const update of [null, undefined, false, true, 0, 1, '', 'displayName=Member', Symbol('update'), 1n]) {
    assert.equal(hasUnsafeTenantUpdate(update), true, String(update));
  }
  assert.equal(hasUnsafeTenantUpdate({}), false, 'an ordinary empty update record remains a valid no-op shape');
});
