import test from "node:test";
import assert from "node:assert/strict";
import { projectDiscoverableMember, projectDiscoverableMemberForViewer, escapeDiscoveryFilter } from "./memberPrivacy.mjs";

function eligibleMember() {
  return {
    _id: "projection-member",
    displayName: "Member",
    profileVisibility: "members",
    age: 30,
    discoveryFieldVisibility: { age: true },
  };
}

test("discovery projection fails closed for a revoked member proxy", () => {
  const revocable = Proxy.revocable(eligibleMember(), {});
  revocable.revoke();
  assert.doesNotThrow(() => {
    assert.equal(projectDiscoverableMember(revocable.proxy), null);
  });
});

test("discovery projection fails closed when member prototype inspection throws", () => {
  const member = new Proxy(eligibleMember(), {
    getPrototypeOf() {
      throw new Error("hostile prototype trap");
    },
  });
  assert.equal(projectDiscoverableMember(member), null);
});

test("discovery projection fails closed when member descriptor inspection throws", () => {
  const member = new Proxy(eligibleMember(), {
    getOwnPropertyDescriptor(target, key) {
      if (key === "profileVisibility") throw new Error("hostile descriptor trap");
      return Reflect.getOwnPropertyDescriptor(target, key);
    },
  });
  assert.equal(projectDiscoverableMember(member), null);
});

test("discovery projection does not invoke member property get traps", () => {
  let reads = 0;
  const member = new Proxy(eligibleMember(), {
    get(target, key, receiver) {
      reads += 1;
      return Reflect.get(target, key, receiver);
    },
  });

  assert.deepEqual(projectDiscoverableMember(member), {
    _id: "projection-member",
    displayName: "Member",
    age: 30,
  });
  assert.equal(reads, 0);
});

test("discovery projection denies accessor-backed toObject methods", () => {
  let calls = 0;
  const member = eligibleMember();
  Object.defineProperty(member, "toObject", {
    configurable: true,
    get() {
      calls += 1;
      return () => eligibleMember();
    },
  });

  assert.equal(projectDiscoverableMember(member), null);
  assert.equal(calls, 0);
});

test("structured visibility settings do not inherit missing-field consent from legacy flags", () => {
  const member = {
    ...eligibleMember(),
    bio: "Visible only under legacy consent",
    discoveryBioVisible: true,
    discoveryFieldVisibility: { age: true },
  };
  const projected = projectDiscoverableMember(member);
  assert.equal(projected.age, 30);
  assert.equal(Object.hasOwn(projected, "bio"), false);
});

test("legacy visibility flags remain a fallback when structured visibility is absent or empty", () => {
  const absent = {
    ...eligibleMember(),
    bio: "Legacy opt-in",
    discoveryBioVisible: true,
  };
  delete absent.discoveryFieldVisibility;
  assert.equal(projectDiscoverableMember(absent).bio, "Legacy opt-in");

  const empty = {
    ...eligibleMember(),
    bio: "Legacy opt-in",
    discoveryBioVisible: true,
    discoveryFieldVisibility: {},
  };
  assert.equal(projectDiscoverableMember(empty).bio, "Legacy opt-in");
});

test("hostile structured visibility key inspection denies legacy fallback", () => {
  const visibility = new Proxy({}, { ownKeys() { throw new Error("hostile keys trap"); } });
  const member = {
    ...eligibleMember(),
    bio: "Must remain private",
    discoveryBioVisible: true,
    discoveryFieldVisibility: visibility,
  };
  assert.equal(Object.hasOwn(projectDiscoverableMember(member), "bio"), false);
});


test("discovery exposes only the explicit allowlist and only opted-in fields", () => {
  const member = {
    ...eligibleMember(),
    email: "private@example.test",
    phone: "+0000000000",
    accountId: "internal-account",
    passwordHash: "never-expose",
    country: "Spain",
    region: "Madrid",
    language: "English",
    bio: "A short introduction",
    discoveryFieldVisibility: { age: true, country: true, bio: true },
  };
  assert.deepEqual(projectDiscoverableMember(member), {
    _id: "projection-member",
    displayName: "Member",
    age: 30,
    country: "Spain",
    bio: "A short introduction",
  });
});

test("discovery denies malformed structured visibility rather than falling back to legacy consent", () => {
  const member = {
    ...eligibleMember(),
    bio: "Private unless explicitly opted in",
    discoveryBioVisible: true,
    discoveryFieldVisibility: null,
  };
  assert.deepEqual(projectDiscoverableMember(member), {
    _id: "projection-member",
    displayName: "Member",
  });
});

test("legacy visibility flags apply only when structured visibility is absent", () => {
  const member = { ...eligibleMember(), bio: "Visible by legacy opt-in", discoveryBioVisible: true };
  delete member.discoveryFieldVisibility;
  assert.deepEqual(projectDiscoverableMember(member), {
    _id: "projection-member",
    displayName: "Member",
    bio: "Visible by legacy opt-in",
  });
});

test("discovery denies accessor-backed and inherited field visibility settings", () => {
  let getterCalls = 0;
  const accessorVisibility = {};
  Object.defineProperty(accessorVisibility, "age", {
    enumerable: true,
    get() { getterCalls += 1; return true; },
  });
  assert.deepEqual(projectDiscoverableMember({
    ...eligibleMember(), discoveryFieldVisibility: accessorVisibility,
  }), { _id: "projection-member", displayName: "Member" });
  assert.equal(getterCalls, 0);

  const inheritedVisibility = Object.create({ age: true });
  assert.deepEqual(projectDiscoverableMember({
    ...eligibleMember(), discoveryFieldVisibility: inheritedVisibility,
  }), { _id: "projection-member", displayName: "Member" });
});

test("discovery validates opted-in values and omits malformed or oversized fields", () => {
  const projected = projectDiscoverableMember({
    ...eligibleMember(),
    age: 17,
    country: "x".repeat(81),
    bio: 42,
    discoveryFieldVisibility: { age: true, country: true, bio: true },
  });
  assert.deepEqual(projected, { _id: "projection-member", displayName: "Member" });
});

test("discovery filter escaping quotes every regular-expression metacharacter", () => {
  const input = ".*+?^${}()|[]\\";
  assert.equal(escapeDiscoveryFilter(input), "\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\");
  assert.throws(() => escapeDiscoveryFilter(42), /DISCOVERY_FILTER_MUST_BE_STRING/);
});


test("viewer-aware discovery projection denies bilateral blocks before projecting consented fields", () => {
  const member = {
    _id: "member-1", displayName: "Amina", profileVisibility: "members",
    discoveryFieldVisibility: { country: true }, country: "Uganda",
  };
  const context = {
    tenantId: "tenant-1", viewerAccountId: "account-a", targetAccountId: "account-b",
    blockRecords: [],
  };
  assert.deepEqual(projectDiscoverableMemberForViewer(member, context), {
    _id: "member-1", displayName: "Amina", country: "Uganda",
  });
  assert.equal(projectDiscoverableMemberForViewer(member, {
    ...context, blockRecords: [{
      tenantId: "tenant-1", blockerId: "account-b", blockedAccountId: "account-a",
    }],
  }), null);
  assert.equal(projectDiscoverableMemberForViewer(member, {
    ...context, blockRecords: [{
      tenantId: "tenant-2", blockerId: "account-c", blockedAccountId: "account-d",
    }],
  }), null);
  assert.equal(projectDiscoverableMemberForViewer(member, {
    ...context, blockRecords: null,
  }), null);
});

test("viewer-aware discovery projection denies self, missing context and malformed records", () => {
  const member = { displayName: "Amina", profileVisibility: "members" };
  assert.equal(projectDiscoverableMemberForViewer(member, null), null);
  assert.equal(projectDiscoverableMemberForViewer(member, {
    tenantId: "tenant-1", viewerAccountId: "account-a", targetAccountId: "account-a", blockRecords: [],
  }), null);
  assert.equal(projectDiscoverableMemberForViewer(member, {
    tenantId: "tenant-1", viewerAccountId: "account-a", targetAccountId: "account-b", blockRecords: [null],
  }), null);
});
