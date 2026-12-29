import test from "node:test";
import assert from "node:assert/strict";
import { assertNoDataRightsLifecycleQueryUpdate, assertNoLegalHoldLifecycleQueryUpdate, assertNoMemberLifecycleQueryUpdate, assertNoNotificationPreferenceQueryUpdate, assertNoReportLifecycleQueryUpdate } from "./lifecycleQueryUpdatePolicy.mjs";

test("allows unrelated data-rights metadata updates", () => {
  assert.equal(assertNoDataRightsLifecycleQueryUpdate({ $set: { reason: "member request" } }), true);
});

test("blocks direct and dotted data-rights lifecycle mutations across operators", () => {
  for (const update of [
    { $set: { accountId: "subject" } },
    { $set: { requestType: "account_deletion" } },
    { $set: { resolutionNote: "review complete" } },
    { $set: { status: "approved" } },
    { $unset: { reviewedBy: 1 } },
    { $inc: { completedAt: 1 } },
    { $set: { "approval.approvedBy": "staff" } },
    { $rename: { note: "approvedAt" } },
  ]) {
    assert.throws(() => assertNoDataRightsLifecycleQueryUpdate(update), /LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/);
  }
});

test("allows unrelated legal-hold metadata updates", () => {
  assert.equal(assertNoLegalHoldLifecycleQueryUpdate({ $set: { authorityReference: "court-order-123" } }), true);
});

test("blocks legal-hold activation and release mutations", () => {
  for (const update of [
    { $set: { active: false } },
    { $set: { releasedBy: "staff" } },
    { $unset: { releasedAt: 1 } },
    { $set: { "releaseReason.text": "approved" } },
  ]) {
    assert.throws(() => assertNoLegalHoldLifecycleQueryUpdate(update), /LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/);
  }
});

test("rejects malformed, inherited, accessor-backed and cyclic updates", () => {
  assert.throws(() => assertNoDataRightsLifecycleQueryUpdate([]), /DATA_RIGHTS_QUERY_UPDATE_INVALID/);
  const inherited = Object.assign(Object.create({ $set: { status: "approved" } }), { $set: { reason: "x" } });
  assert.throws(() => assertNoDataRightsLifecycleQueryUpdate(inherited), /DATA_RIGHTS_QUERY_UPDATE_INVALID/);
  const accessor = {};
  Object.defineProperty(accessor, "$set", { enumerable: true, get() { throw new Error("getter executed"); } });
  assert.throws(() => assertNoDataRightsLifecycleQueryUpdate(accessor), /LIFECYCLE_UPDATE_ACCESSOR_INVALID/);
  const cyclic = {};
  cyclic.self = cyclic;
  assert.throws(() => assertNoDataRightsLifecycleQueryUpdate(cyclic), /LIFECYCLE_UPDATE_CYCLE_INVALID/);
});

test("rejects sparse, accessor-backed, custom-property and symbol-keyed nested arrays", () => {
  const sparse = [];
  sparse.length = 1;
  assert.throws(() => assertNoDataRightsLifecycleQueryUpdate({ $set: { tags: sparse } }), /LIFECYCLE_UPDATE_ACCESSOR_INVALID/);

  let getterCalls = 0;
  const accessor = ["safe"];
  Object.defineProperty(accessor, "0", { enumerable: true, get() { getterCalls += 1; return "safe"; } });
  assert.throws(() => assertNoDataRightsLifecycleQueryUpdate({ $set: { tags: accessor } }), /LIFECYCLE_UPDATE_ACCESSOR_INVALID/);
  assert.equal(getterCalls, 0);

  const custom = ["safe"];
  custom.hidden = { status: "approved" };
  assert.throws(() => assertNoDataRightsLifecycleQueryUpdate({ $set: { tags: custom } }), /LIFECYCLE_UPDATE_ARRAY_FIELDS_INVALID/);

  const symbolKeyed = ["safe"];
  symbolKeyed[Symbol("hidden")] = { status: "approved" };
  assert.throws(() => assertNoDataRightsLifecycleQueryUpdate({ $set: { tags: symbolKeyed } }), /LIFECYCLE_UPDATE_ARRAY_FIELDS_INVALID/);

  const customPrototype = ["safe"];
  Object.setPrototypeOf(customPrototype, { inherited: { status: "approved" } });
  assert.throws(() => assertNoDataRightsLifecycleQueryUpdate({ $set: { tags: customPrototype } }), /LIFECYCLE_UPDATE_ARRAY_PROTOTYPE_INVALID/);
});

test("rejects protected lifecycle fields hidden in nested array elements", () => {
  assert.throws(
    () => assertNoLegalHoldLifecycleQueryUpdate({ $set: { metadata: [{ nested: { active: false } }] } }),
    /LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/,
  );
});


test("allows dense multi-element arrays in unrelated lifecycle metadata updates", () => {
  assert.equal(
    assertNoDataRightsLifecycleQueryUpdate({
      $set: { tags: ["member-request", "privacy-review", "export"] },
    }),
    true,
  );
  assert.equal(
    assertNoLegalHoldLifecycleQueryUpdate({
      $set: { evidenceReferences: ["case-1", "case-2", "case-3"] },
    }),
    true,
  );
});


// Malformed rename maps must fail before query middleware or MongoDB can interpret them.
test("rejects malformed lifecycle $rename maps and invalid destinations", () => {
  const customPrototypeMap = Object.assign(Object.create({ inherited: "approvedAt" }), { note: "safe" });
  assert.throws(
    () => assertNoDataRightsLifecycleQueryUpdate({ $rename: customPrototypeMap }),
    /LIFECYCLE_UPDATE_RENAME_MAP_INVALID/,
  );

  const nonStringDestination = { note: 42 };
  assert.throws(
    () => assertNoDataRightsLifecycleQueryUpdate({ $rename: nonStringDestination }),
    /LIFECYCLE_UPDATE_RENAME_DESTINATION_INVALID/,
  );

  const symbolDestination = { note: "safe" };
  symbolDestination[Symbol("hidden")] = "approvedAt";
  assert.throws(
    () => assertNoLegalHoldLifecycleQueryUpdate({ $rename: symbolDestination }),
    /LIFECYCLE_UPDATE_RENAME_MAP_INVALID/,
  );

  let getterCalls = 0;
  const accessorDestination = {};
  Object.defineProperty(accessorDestination, "note", {
    enumerable: true,
    get() { getterCalls += 1; return "active"; },
  });
  assert.throws(
    () => assertNoLegalHoldLifecycleQueryUpdate({ $rename: accessorDestination }),
    /LIFECYCLE_UPDATE_ACCESSOR_INVALID/,
  );
  assert.equal(getterCalls, 0);

  assert.throws(
    () => assertNoLegalHoldLifecycleQueryUpdate({ $rename: { note: "nested.releasedAt" } }),
    /LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/,
  );
});


test("member profile, privacy and verification mutations require document saves", () => {
  for (const field of ["bio", "profileVisibility", "discoveryFieldVisibility", "photoConsent", "photoConsentRevokedAt", "verificationStatus", "waliStatus", "chapterId"]) {
    assert.throws(() => assertNoMemberLifecycleQueryUpdate({ $set: { [field]: "changed" } }), /LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/);
  }
  assert.equal(assertNoMemberLifecycleQueryUpdate({ $set: { updatedAt: new Date() } }), true);
});

test("notification preference mutations reject stale-query bypass fields", () => {
  for (const field of ["emailEnabled", "introductionUpdates", "waliUpdates", "counselingUpdates", "eventUpdates"]) {
    assert.throws(() => assertNoNotificationPreferenceQueryUpdate({ $set: { [field]: false } }), /LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/);
  }
  assert.equal(assertNoNotificationPreferenceQueryUpdate({ $set: { lastViewedAt: new Date() } }), true);
});

test("moderation report state transitions require document saves", () => {
  for (const field of ["status", "assignedTo", "resolutionNote"]) {
    assert.throws(() => assertNoReportLifecycleQueryUpdate({ $set: { [field]: "changed" } }), /LIFECYCLE_QUERY_UPDATE_FORBIDDEN_USE_DOCUMENT_SAVE/);
  }
  assert.equal(assertNoReportLifecycleQueryUpdate({ $set: { internalTag: "triage" } }), true);
});
