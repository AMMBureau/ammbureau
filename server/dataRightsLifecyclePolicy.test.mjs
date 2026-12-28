import test from "node:test";
import assert from "node:assert/strict";
import { assertDataRightsLifecycle } from "./dataRightsLifecyclePolicy.mjs";

const base = () => ({ status: "pending", accountId: "subject-1" });
const review = () => ({ reviewedBy: "reviewer-1", reviewedAt: new Date("2026-12-20T10:00:00.000Z") });
const approval = () => ({ approvedBy: "approver-1", approvedAt: new Date("2026-12-20T11:00:00.000Z") });

test("accepts a pending request without decision evidence", () => {
  assert.equal(assertDataRightsLifecycle(base()), true);
});

test("requires reviewer identity and timestamp as a pair", () => {
  assert.throws(() => assertDataRightsLifecycle({ ...base(), reviewedBy: "reviewer-1" }), /DATA_RIGHTS_REVIEWER_TIMESTAMP_PAIR_REQUIRED/);
  assert.throws(() => assertDataRightsLifecycle({ ...base(), reviewedAt: new Date() }), /DATA_RIGHTS_REVIEWER_TIMESTAMP_PAIR_REQUIRED/);
});

test("requires independent review and approval evidence for approved requests", () => {
  assert.throws(() => assertDataRightsLifecycle({ ...base(), status: "approved", ...approval() }), /DATA_RIGHTS_APPROVAL_REQUIRES_INDEPENDENT_REVIEW/);
  assert.equal(assertDataRightsLifecycle({ ...base(), status: "approved", ...review(), ...approval() }), true);
});

test("prevents subject self-review, self-approval and reviewer self-approval", () => {
  assert.throws(() => assertDataRightsLifecycle({ ...base(), ...review(), reviewedBy: "subject-1" }), /DATA_RIGHTS_SELF_REVIEW_FORBIDDEN/);
  assert.throws(() => assertDataRightsLifecycle({ ...base(), ...review(), ...approval(), approvedBy: "subject-1" }), /DATA_RIGHTS_SELF_APPROVAL_FORBIDDEN/);
  assert.throws(() => assertDataRightsLifecycle({ ...base(), ...review(), ...approval(), approvedBy: "reviewer-1" }), /DATA_RIGHTS_REVIEWER_APPROVER_MUST_DIFFER/);
});

test("requires review evidence for in-review and rejected states", () => {
  assert.throws(() => assertDataRightsLifecycle({ ...base(), status: "in_review" }), /DATA_RIGHTS_STATUS_REQUIRES_REVIEW_EVIDENCE/);
  assert.throws(() => assertDataRightsLifecycle({ ...base(), status: "rejected" }), /DATA_RIGHTS_STATUS_REQUIRES_REVIEW_EVIDENCE/);
  assert.equal(assertDataRightsLifecycle({ ...base(), status: "rejected", ...review() }), true);
});

test("requires approval evidence and completion timestamp for completed state", () => {
  assert.throws(() => assertDataRightsLifecycle({ ...base(), status: "completed", ...review(), completedAt: new Date() }), /DATA_RIGHTS_STATUS_REQUIRES_APPROVAL_EVIDENCE/);
  assert.throws(() => assertDataRightsLifecycle({ ...base(), status: "completed", ...review(), ...approval() }), /DATA_RIGHTS_COMPLETION_TIMESTAMP_REQUIRED/);
  assert.equal(assertDataRightsLifecycle({ ...base(), status: "completed", ...review(), ...approval(), completedAt: new Date("2026-12-21T12:00:00.000Z") }), true);
});

test("rejects completion evidence on non-completed states and approval on rejected state", () => {
  assert.throws(() => assertDataRightsLifecycle({ ...base(), completedAt: new Date() }), /DATA_RIGHTS_COMPLETION_TIMESTAMP_STATUS_MISMATCH/);
  assert.throws(() => assertDataRightsLifecycle({ ...base(), status: "rejected", ...review(), ...approval() }), /DATA_RIGHTS_REJECTED_REQUEST_CANNOT_HAVE_APPROVAL/);
});

test("rejects malformed, inherited and accessor-backed lifecycle records", () => {
  assert.throws(() => assertDataRightsLifecycle({ ...base(), status: "unknown" }), /DATA_RIGHTS_LIFECYCLE_STATUS_INVALID/);
  const inherited = Object.assign(Object.create({ status: "pending" }), { accountId: "subject-1" });
  assert.throws(() => assertDataRightsLifecycle(inherited), /DATA_RIGHTS_LIFECYCLE_RECORD_MUST_BE_PLAIN/);
  const hostile = base();
  Object.defineProperty(hostile, "status", { enumerable: true, get() { throw new Error("getter executed"); } });
  assert.throws(() => assertDataRightsLifecycle(hostile), /DATA_RIGHTS_LIFECYCLE_FIELD_INVALID:status/);
});

test("requires review, approval and completion evidence to be chronological", () => {
  const validReview = { reviewedBy: "reviewer-1", reviewedAt: new Date("2026-12-20T10:00:00.000Z") };
  const validApproval = { approvedBy: "approver-1", approvedAt: new Date("2026-12-20T11:00:00.000Z") };
  assert.throws(
    () => assertDataRightsLifecycle({ ...base(), status: "approved", ...validReview, ...validApproval, approvedAt: new Date("2026-12-20T09:00:00.000Z") }),
    /DATA_RIGHTS_APPROVAL_PRECEDES_REVIEW/
  );
  assert.throws(
    () => assertDataRightsLifecycle({ ...base(), status: "completed", ...validReview, ...validApproval, completedAt: new Date("2026-12-20T10:30:00.000Z") }),
    /DATA_RIGHTS_COMPLETION_PRECEDES_APPROVAL/
  );
  assert.equal(
    assertDataRightsLifecycle({ ...base(), status: "completed", ...validReview, ...validApproval, completedAt: new Date("2026-12-20T12:00:00.000Z") }),
    true
  );
});

test("rejects object-coerced reviewer and approver identities without invoking conversion hooks", () => {
  for (const field of ["reviewedBy", "approvedBy"]) {
    let conversionInvoked = false;
    const hostileIdentity = {
      toString() {
        conversionInvoked = true;
        return "subject-1";
      },
    };
    const record = {
      ...base(),
      status: "approved",
      ...review(),
      ...approval(),
      [field]: hostileIdentity,
    };
    assert.throws(
      () => assertDataRightsLifecycle(record),
      new RegExp(`DATA_RIGHTS_IDENTITY_INVALID:${field}`),
    );
    assert.equal(conversionInvoked, false);
  }
});

test("rejects malformed subject identity values before lifecycle comparison", () => {
  for (const accountId of [null, 42, "", " subject-1", "subject-1 "]) {
    assert.throws(
      () => assertDataRightsLifecycle({ ...base(), accountId }),
      /DATA_RIGHTS_IDENTITY_INVALID:accountId/,
    );
  }
});

test("uses intrinsic Date validation and chronology without invoking instance overrides", () => {
  let overrideInvoked = false;
  const hostileDate = (value) => {
    const date = new Date(value);
    for (const key of ["getTime", "valueOf", Symbol.toPrimitive]) {
      Object.defineProperty(date, key, {
        configurable: true,
        value() {
          overrideInvoked = true;
          throw new Error("hostile Date override executed");
        },
      });
    }
    return date;
  };
  const record = {
    ...base(),
    status: "approved",
    reviewedBy: "reviewer-1",
    reviewedAt: hostileDate("2026-12-20T10:00:00.000Z"),
    approvedBy: "approver-1",
    approvedAt: hostileDate("2026-12-20T11:00:00.000Z"),
  };
  assert.equal(assertDataRightsLifecycle(record), true);
  assert.equal(overrideInvoked, false);
});

test("rejects invalid Date instances even when conversion overrides claim validity", () => {
  const invalid = new Date(Number.NaN);
  for (const key of ["getTime", "valueOf", Symbol.toPrimitive]) {
    Object.defineProperty(invalid, key, {
      configurable: true,
      value() { return 0; },
    });
  }
  assert.throws(
    () => assertDataRightsLifecycle({ ...base(), ...review(), reviewedAt: invalid }),
    /DATA_RIGHTS_REVIEWER_TIMESTAMP_PAIR_REQUIRED/,
  );
});


test("server data-rights lifecycle snapshots Proxy records without invoking property getters", () => {
  let reads = 0;
  const hostile = new Proxy(base(), {
    get() { reads += 1; throw new Error("get trap invoked"); },
  });
  assert.equal(assertDataRightsLifecycle(hostile), true);
  assert.equal(reads, 0);
});

test("server data-rights lifecycle normalizes hostile and revoked Proxy reflection failures", () => {
  const getPrototype = new Proxy(base(), {
    getPrototypeOf() { throw new Error("prototype trap"); },
  });
  assert.throws(() => assertDataRightsLifecycle(getPrototype), /DATA_RIGHTS_LIFECYCLE_RECORD_INVALID/);

  const ownKeys = new Proxy(base(), {
    ownKeys() { throw new Error("keys trap"); },
  });
  assert.throws(() => assertDataRightsLifecycle(ownKeys), /DATA_RIGHTS_LIFECYCLE_RECORD_INVALID/);

  const descriptor = new Proxy(base(), {
    getOwnPropertyDescriptor() { throw new Error("descriptor trap"); },
  });
  assert.throws(() => assertDataRightsLifecycle(descriptor), /DATA_RIGHTS_LIFECYCLE_RECORD_INVALID/);

  const revoked = Proxy.revocable(base(), {});
  revoked.revoke();
  assert.throws(() => assertDataRightsLifecycle(revoked.proxy), /DATA_RIGHTS_LIFECYCLE_RECORD_INVALID/);
});


test("data-rights request model guards legacy update query middleware", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("./models/DataRightsRequest.ts", import.meta.url), "utf8");
  assert.match(source, /for \(const operation of \['update', 'updateOne', 'updateMany', 'findOneAndUpdate'\] as const\)/);
  assert.match(source, /assertNoDataRightsLifecycleQueryUpdate\(this\.getUpdate\(\)\)/);
});


test("rejects C0 control characters and DEL in subject, reviewer and approver identities", () => {
  const fields = ["accountId", "reviewedBy", "approvedBy"];
  const values = [
    "identity" + String.fromCharCode(0) + "-1",
    "identity" + String.fromCharCode(10) + "-1",
    "identity" + String.fromCharCode(13) + "-1",
    "identity" + String.fromCharCode(127) + "-1",
  ];
  for (const field of fields) {
    for (const value of values) {
      const record = {
        ...base(),
        status: "approved",
        ...review(),
        ...approval(),
        [field]: value,
      };
      assert.throws(
        () => assertDataRightsLifecycle(record),
        new RegExp("DATA_RIGHTS_IDENTITY_INVALID:" + field),
      );
    }
  }
});

test("rejects revoked Proxy Date evidence without leaking reflection exceptions", () => {
  const revoked = Proxy.revocable(new Date("2026-12-20T10:00:00.000Z"), {});
  revoked.revoke();
  assert.throws(
    () => assertDataRightsLifecycle({
      ...base(),
      ...review(),
      reviewedAt: revoked.proxy,
    }),
    /DATA_RIGHTS_REVIEWER_TIMESTAMP_PAIR_REQUIRED/,
  );
});


test("rejects C1 controls, bidi format controls and Unicode line separators in lifecycle identities", () => {
  const values = [
    "identity" + String.fromCharCode(0x0085) + "-1",
    "identity" + String.fromCharCode(0x009f) + "-1",
    "identity" + String.fromCharCode(0x200e) + "-1",
    "identity" + String.fromCharCode(0x202e) + "-1",
    "identity" + String.fromCharCode(0x2066) + "-1",
    "identity" + String.fromCharCode(0x2069) + "-1",
    "identity" + String.fromCharCode(0x2028) + "-1",
    "identity" + String.fromCharCode(0x2029) + "-1",
  ];
  for (const field of ["accountId", "reviewedBy", "approvedBy"]) {
    for (const value of values) {
      const record = {
        ...base(),
        status: "approved",
        ...review(),
        ...approval(),
        [field]: value,
      };
      assert.throws(
        () => assertDataRightsLifecycle(record),
        new RegExp(`DATA_RIGHTS_IDENTITY_INVALID:${field}`),
      );
    }
  }
});


test("preserves legitimate zero-width joiners in lifecycle identities", () => {
  const identity = "reviewer" + String.fromCharCode(0x200d) + "-1";
  assert.equal(assertDataRightsLifecycle({
    ...base(), status: "in_review",
    reviewedBy: identity, reviewedAt: new Date("2026-12-20T10:00:00.000Z"),
  }), true);
});

test("data-rights model middleware never inspects thrown error objects", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("./models/DataRightsRequest.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /error\s+instanceof\s+Error/);
  assert.doesNotMatch(source, /error\.message/);
  assert.match(source, /catch\s*\{[\s\S]*?Data-rights lifecycle evidence is invalid\./);
  assert.match(source, /catch\s*\{\s*throw new Error\('DATA_RIGHTS_QUERY_UPDATE_FORBIDDEN'\)/);
});
