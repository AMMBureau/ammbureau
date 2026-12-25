import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { projectDiscoverableMember } from '../server/memberPrivacy.mjs';

test('discovery projection exposes only explicitly opted-in fields', () => {
  const result = projectDiscoverableMember({
    _id: 'member-public-id',
    accountId: 'private-account-id',
    displayName: 'Member',
    email: 'private@example.test',
    passwordHash: 'never-return',
    photoUrl: 'https://private.example.test/photo.jpg',
    age: 29,
    gender: 'female',
    country: 'Uganda',
    bio: 'A short biography',
    discoveryFieldVisibility: { age: true, country: true, bio: true, gender: false },
    profileVisibility: 'members',
  });

  assert.deepEqual(result, {
    _id: 'member-public-id',
    displayName: 'Member',
    age: 29,
    country: 'Uganda',
    bio: 'A short biography',
  });
  for (const forbidden of ['accountId', 'email', 'passwordHash', 'photoUrl', 'gender']) {
    assert.equal(Object.hasOwn(result, forbidden), false, forbidden);
  }
});

test('malformed structured visibility never falls back to legacy disclosure flags', () => {
  const malformedValues = [null, 'members', 42, [], new Date()];
  for (const malformed of malformedValues) {
    const result = projectDiscoverableMember({
      _id: 'm1',
      displayName: 'Member',
      profileVisibility: 'members',
      age: 31,
      bio: 'private unless opted in',
      discoveryFieldVisibility: malformed,
      discoveryBioVisible: true,
    });
    assert.deepEqual(result, { _id: 'm1', displayName: 'Member' });
  }
});

test('accessor-backed structured visibility is denied without invoking its getter', () => {
  let calls = 0;
  const member = {
    _id: 'm2',
    displayName: 'Member',
    profileVisibility: 'members',
    age: 31,
    discoveryBioVisible: true,
  };
  Object.defineProperty(member, 'discoveryFieldVisibility', {
    enumerable: true,
    get() { calls += 1; return { age: true, bio: true }; },
  });

  assert.deepEqual(projectDiscoverableMember(member), { _id: 'm2', displayName: 'Member' });
  assert.equal(calls, 0);
});

test('legacy field flags remain supported only when structured visibility is absent', () => {
  const result = projectDiscoverableMember({
    _id: 'm3',
    displayName: 'Member',
    profileVisibility: 'members',
    age: 33,
    bio: 'opted in biography',
    country: 'Kenya',
    discoveryBioVisible: true,
  });
  assert.deepEqual(result, { _id: 'm3', displayName: 'Member', bio: 'opted in biography' });
});

test('private profiles and unapproved fields remain excluded', () => {
  assert.equal(projectDiscoverableMember({
    _id: 'm4',
    displayName: 'Private',
    profileVisibility: 'private',
    age: 25,
    discoveryFieldVisibility: { age: true },
  }), null);
  assert.deepEqual(projectDiscoverableMember({
    _id: 'm5',
    displayName: 'Member',
    profileVisibility: 'members',
    age: 25,
    bio: 'not opted in',
    discoveryFieldVisibility: {},
  }), { _id: 'm5', displayName: 'Member' });
});

test('Mongoose-like inherited toObject conversion is supported without trusting inherited fields', () => {
  const document = Object.assign(Object.create({
    toObject() {
      return {
        _id: 'm6',
        displayName: 'Member',
        profileVisibility: 'members',
        age: 28,
        discoveryFieldVisibility: { age: true },
      };
    },
    accountId: 'inherited-private-account-id',
  }), {});

  assert.deepEqual(projectDiscoverableMember(document), {
    _id: 'm6',
    displayName: 'Member',
    age: 28,
  });
});


test('discovery projection rejects malformed stored values even when field consent is true', () => {
  const result = projectDiscoverableMember({
    _id: 'm7',
    displayName: 'Member',
    profileVisibility: 'members',
    discoveryFieldVisibility: {
      age: true, gender: true, country: true, region: true,
      language: true, bio: true, deenValues: true,
      familyBackground: true, marriageGoals: true,
    },
    age: 17,
    gender: 'unknown',
    country: { name: 'Uganda' },
    region: 'R'.repeat(81),
    language: 'L'.repeat(61),
    bio: 42,
    deenValues: 'D'.repeat(1001),
    familyBackground: null,
    marriageGoals: 'G'.repeat(1001),
  });
  assert.deepEqual(result, { _id: 'm7', displayName: 'Member' });
});

test('discovery projection accepts values within the member schema domain', () => {
  const result = projectDiscoverableMember({
    _id: 'm8',
    displayName: 'Member',
    profileVisibility: 'members',
    discoveryFieldVisibility: { age: true, gender: true, country: true, language: true, bio: true },
    age: 18,
    gender: 'prefer_not_to_say',
    country: 'Kenya',
    language: 'Swahili',
    bio: '',
  });
  assert.deepEqual(result, {
    _id: 'm8', displayName: 'Member', age: 18,
    gender: 'prefer_not_to_say', country: 'Kenya', language: 'Swahili', bio: '',
  });
});


test('Member persistence schema rejects fractional ages to match registration and profile validation', () => {
  const model = fs.readFileSync(new URL('../server/models/Member.ts', import.meta.url), 'utf8');
  assert.match(model, /age:\s*\{[^}]*min:\s*18[^}]*max:\s*100[^}]*validator:\s*Number\.isInteger/);
  const validation = fs.readFileSync(new URL('../server/validation.ts', import.meta.url), 'utf8');
  assert.match(validation, /age:z\.number\(\)\.int\(\)\.min\(18\)\.max\(100\)/);
});
