import test from "node:test";
import assert from "node:assert/strict";
import { projectDiscoverableMember } from "./memberPrivacy.mjs";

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


test("discovery exposes only the explicit allowlist and only opted-in fields", async () => {
  const { projectDiscoverableMember } = await import("./memberPrivacy.mjs");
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

test("discovery denies malformed structured visibility rather than falling back to legacy consent", async () => {
  const { projectDiscoverableMember } = await import("./memberPrivacy.mjs");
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

test("legacy visibility flags apply only when structured visibility is absent", async () => {
  const { projectDiscoverableMember } = await import("./memberPrivacy.mjs");
  const member = { ...eligibleMember(), bio: "Visible by legacy opt-in", discoveryBioVisible: true };
  assert.deepEqual(projectDiscoverableMember(member), {
    _id: "projection-member",
    displayName: "Member",
    age: 30,
    bio: "Visible by legacy opt-in",
  });
});

test("discovery denies accessor-backed and inherited field visibility settings", async () => {
  const { projectDiscoverableMember } = await import("./memberPrivacy.mjs");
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

test("discovery validates opted-in values and omits malformed or oversized fields", async () => {
  const { projectDiscoverableMember } = await import("./memberPrivacy.mjs");
  const projected = projectDiscoverableMember({
    ...eligibleMember(),
    age: 17,
    country: "x".repeat(81),
    bio: 42,
    discoveryFieldVisibility: { age: true, country: true, bio: true },
  });
  assert.deepEqual(projected, { _id: "projection-member", displayName: "Member" });
});

test("discovery filter escaping quotes every regular-expression metacharacter", async () => {
  const { escapeDiscoveryFilter } = await import("./memberPrivacy.mjs");
  const input = ".*+?^${}()|[]\\";
  assert.equal(escapeDiscoveryFilter(input), "\\.\\*\\+\\?\\^\\$\\{\\}\\(\\)\\|\\[\\]\\\\");
  assert.throws(() => escapeDiscoveryFilter(42), /DISCOVERY_FILTER_MUST_BE_STRING/);
});
