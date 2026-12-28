import test from "node:test";
import assert from "node:assert/strict";
import { assertIndependentDataRightsReviewer } from "./dataRightsReviewPolicy.mjs";

const valid = () => ({
  actorAccountId: "reviewer-1",
  subjectAccountId: "subject-1",
  actorTenantId: "tenant-1",
  requestTenantId: "tenant-1",
});

test("accepts a distinct reviewer in the same tenant and returns a frozen identity snapshot", () => {
  const result = assertIndependentDataRightsReviewer(valid());
  assert.deepEqual(result, { reviewerAccountId: "reviewer-1", tenantId: "tenant-1" });
  assert.equal(Object.isFrozen(result), true);
});

test("rejects self-review and cross-tenant review", () => {
  assert.throws(() => assertIndependentDataRightsReviewer({
    ...valid(), actorAccountId: "subject-1",
  }), /DATA_RIGHTS_REVIEW_SELF_REVIEW_FORBIDDEN/);
  assert.throws(() => assertIndependentDataRightsReviewer({
    ...valid(), actorTenantId: "tenant-2",
  }), /DATA_RIGHTS_REVIEW_TENANT_MISMATCH/);
});

test("requires every identity field and rejects unknown fields", () => {
  const missing = valid();
  delete missing.requestTenantId;
  assert.throws(() => assertIndependentDataRightsReviewer(missing), /DATA_RIGHTS_REVIEW_CONTEXT_FIELDS_INVALID/);
  assert.throws(() => assertIndependentDataRightsReviewer({
    ...valid(), isAdmin: true,
  }), /DATA_RIGHTS_REVIEW_CONTEXT_FIELDS_INVALID/);
});

test("rejects inherited and non-plain identity records", () => {
  const inherited = Object.assign(Object.create({ actorAccountId: "reviewer-1" }), {
    subjectAccountId: "subject-1",
    actorTenantId: "tenant-1",
    requestTenantId: "tenant-1",
  });
  assert.throws(() => assertIndependentDataRightsReviewer(inherited), /DATA_RIGHTS_REVIEW_CONTEXT_MUST_BE_PLAIN/);
  class Context {
    constructor() { Object.assign(this, valid()); }
  }
  assert.throws(() => assertIndependentDataRightsReviewer(new Context()), /DATA_RIGHTS_REVIEW_CONTEXT_MUST_BE_PLAIN/);
  assert.throws(() => assertIndependentDataRightsReviewer([]), /DATA_RIGHTS_REVIEW_CONTEXT_REQUIRED/);
});

test("rejects accessor-backed identity fields without invoking hostile getters", () => {
  let getterCalls = 0;
  const context = valid();
  Object.defineProperty(context, "actorAccountId", {
    enumerable: true,
    get() { getterCalls += 1; return "attacker"; },
  });
  assert.throws(() => assertIndependentDataRightsReviewer(context), /DATA_RIGHTS_REVIEW_CONTEXT_INVALID:actorAccountId/);
  assert.equal(getterCalls, 0);
});

test("rejects malformed, empty, padded and overlong identifiers", () => {
  for (const actorAccountId of ["", " reviewer-1", "reviewer-1 ", 42, null, "x".repeat(129)]) {
    assert.throws(() => assertIndependentDataRightsReviewer({
      ...valid(), actorAccountId,
    }));
  }
});

test("rejects non-enumerable identity fields rather than accepting hidden authority", () => {
  const hidden = valid();
  Object.defineProperty(hidden, "actorAccountId", {
    value: "reviewer-1",
    enumerable: false,
    configurable: true,
  });
  assert.throws(
    () => assertIndependentDataRightsReviewer(hidden),
    /DATA_RIGHTS_REVIEW_CONTEXT_INVALID:actorAccountId/,
  );
});

test("snapshots Proxy reviewer contexts without invoking property getters", () => {
  let getterCalls = 0;
  const hostile = new Proxy(valid(), {
    get() { getterCalls += 1; throw new Error("get trap invoked"); },
  });
  assert.deepEqual(assertIndependentDataRightsReviewer(hostile), {
    reviewerAccountId: "reviewer-1", tenantId: "tenant-1",
  });
  assert.equal(getterCalls, 0);
});

test("normalizes hostile and revoked reviewer-context reflection failures", () => {
  const hostileOwnKeys = new Proxy(valid(), {
    ownKeys() { throw new Error("ownKeys trap"); },
  });
  assert.throws(
    () => assertIndependentDataRightsReviewer(hostileOwnKeys),
    /DATA_RIGHTS_REVIEW_CONTEXT_INVALID/,
  );
  const hostilePrototype = new Proxy(valid(), {
    getPrototypeOf() { throw new Error("getPrototypeOf trap"); },
  });
  assert.throws(
    () => assertIndependentDataRightsReviewer(hostilePrototype),
    /DATA_RIGHTS_REVIEW_CONTEXT_INVALID/,
  );
  const revoked = Proxy.revocable(valid(), {});
  revoked.revoke();
  assert.throws(
    () => assertIndependentDataRightsReviewer(revoked.proxy),
    /DATA_RIGHTS_REVIEW_CONTEXT_INVALID/,
  );
});

test("rejects symbols and non-enumerable extra reviewer-context properties", () => {
  const symbolContext = valid();
  symbolContext[Symbol("unexpected")] = true;
  assert.throws(
    () => assertIndependentDataRightsReviewer(symbolContext),
    /DATA_RIGHTS_REVIEW_CONTEXT_FIELDS_INVALID/,
  );
  const hiddenExtra = valid();
  Object.defineProperty(hiddenExtra, "hidden", { value: true, enumerable: false });
  assert.throws(
    () => assertIndependentDataRightsReviewer(hiddenExtra),
    /DATA_RIGHTS_REVIEW_CONTEXT_FIELDS_INVALID/,
  );
});

test("rejects C0 control characters and DEL in every reviewer identity field", () => {
  const fields = ["actorAccountId", "subjectAccountId", "actorTenantId", "requestTenantId"];
  const invalidValues = [
    "reviewer" + String.fromCharCode(0) + "-1",
    "reviewer" + String.fromCharCode(10) + "-1",
    "reviewer" + String.fromCharCode(13) + "-1",
    "reviewer" + String.fromCharCode(127) + "-1",
  ];
  for (const field of fields) {
    for (const value of invalidValues) {
      assert.throws(
        () => assertIndependentDataRightsReviewer({ ...valid(), [field]: value }),
        new RegExp(`DATA_RIGHTS_REVIEW_ID_INVALID:${field}`),
      );
    }
  }
});


test("normalizes hostile reviewer-context descriptor traps without invoking getters", () => {
  const hostileDescriptor = new Proxy(valid(), {
    getOwnPropertyDescriptor() { throw new Error("descriptor trap"); },
  });
  assert.throws(
    () => assertIndependentDataRightsReviewer(hostileDescriptor),
    /DATA_RIGHTS_REVIEW_CONTEXT_INVALID/,
  );

  const revokedArray = Proxy.revocable([], {});
  revokedArray.revoke();
  assert.throws(
    () => assertIndependentDataRightsReviewer(revokedArray.proxy),
    /DATA_RIGHTS_REVIEW_CONTEXT_INVALID/,
  );
});


test("normalizes revoked Proxy objects thrown by hostile reflection traps", () => {
  const revoked = Proxy.revocable({}, {});
  revoked.revoke();

  for (const trap of ["ownKeys", "getPrototypeOf", "getOwnPropertyDescriptor"]) {
    const hostile = new Proxy(valid(), {
      [trap]() { throw revoked.proxy; },
    });
    assert.throws(
      () => assertIndependentDataRightsReviewer(hostile),
      (error) => error instanceof TypeError &&
        error.message === "DATA_RIGHTS_REVIEW_CONTEXT_INVALID",
      `expected ${trap} failures to normalize safely`,
    );
  }
});


test("rejects C1 controls, bidi format controls and Unicode line separators in reviewer identities", () => {
  const values = [
    "reviewer" + String.fromCharCode(0x0085) + "-1",
    "reviewer" + String.fromCharCode(0x009f) + "-1",
    "reviewer" + String.fromCharCode(0x200e) + "-1",
    "reviewer" + String.fromCharCode(0x202e) + "-1",
    "reviewer" + String.fromCharCode(0x2066) + "-1",
    "reviewer" + String.fromCharCode(0x2069) + "-1",
    "reviewer" + String.fromCharCode(0x2028) + "-1",
    "reviewer" + String.fromCharCode(0x2029) + "-1",
  ];
  for (const field of ["actorAccountId", "subjectAccountId", "actorTenantId", "requestTenantId"]) {
    for (const value of values) {
      assert.throws(
        () => assertIndependentDataRightsReviewer({ ...valid(), [field]: value }),
        new RegExp(`DATA_RIGHTS_REVIEW_ID_INVALID:${field}`),
      );
    }
  }
});


test("preserves legitimate zero-width joiners in reviewer identities", () => {
  const identity = "reviewer" + String.fromCharCode(0x200d) + "-1";
  assert.deepEqual(assertIndependentDataRightsReviewer({
    ...valid(), actorAccountId: identity,
  }), { reviewerAccountId: identity, tenantId: "tenant-1" });
});

test("classifies only policy-branded context errors without inspecting hostile thrown objects", () => {
  let prototypeReads = 0;
  let propertyReads = 0;
  const hostileThrown = new Proxy(new TypeError("attacker-controlled"), {
    getPrototypeOf() {
      prototypeReads += 1;
      throw new Error("hostile thrown-object prototype trap");
    },
    get() {
      propertyReads += 1;
      throw new Error("hostile thrown-object property trap");
    },
  });

  for (const trap of ["ownKeys", "getOwnPropertyDescriptor"]) {
    const context = new Proxy(valid(), {
      [trap]() { throw hostileThrown; },
    });
    assert.throws(
      () => assertIndependentDataRightsReviewer(context),
      (error) => error instanceof TypeError &&
        error.message === "DATA_RIGHTS_REVIEW_CONTEXT_INVALID",
    );
  }

  assert.equal(prototypeReads, 0);
  assert.equal(propertyReads, 0);
});

test("preserves policy-owned context validation errors using private branding", () => {
  assert.throws(
    () => assertIndependentDataRightsReviewer({ ...valid(), unexpected: true }),
    (error) => error instanceof TypeError &&
      error.message === "DATA_RIGHTS_REVIEW_CONTEXT_FIELDS_INVALID",
  );
});
