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
