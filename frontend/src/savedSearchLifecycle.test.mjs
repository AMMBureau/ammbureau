import test from "node:test";
import assert from "node:assert/strict";
import { createSavedSearch, transitionSavedSearch, isSavedSearchRunnable } from "./savedSearchLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1", memberStatus: "active", discoveryConsentActive: true, currentSearchCount: 0, maxSearches: 5 };
const member = { id: "member-1", tenantId: "tenant-1", role: "member" };
const criteria = () => ({ countryCodes: ["UG", "KE"], ageRange: { min: 25, max: 40 }, languages: ["en", "ar"] });
const create = (extra = {}) => createSavedSearch({ id: "search-1", name: "East Africa", criteria: criteria(), idempotencyKey: "idem-1" }, member, { ...context, ...extra });
const step = (record, type, fields = {}, extra = {}) => transitionSavedSearch(record, { type, ...fields }, member, { ...context, ...extra });
test("saved searches are private, versioned and consent-gated", () => {
  const saved = create();
  assert.equal(saved.visibility, "private");
  assert.equal(saved.version, 1);
  assert.equal(isSavedSearchRunnable(saved, context), true);
  const updated = step(saved, "update", { name: "East Africa updated", criteria: { countryCodes: ["UG"], ageRange: { min: 28, max: 42 } } });
  assert.equal(updated.version, 2);
  assert.equal(updated.criteria.ageRange.min, 28);
});
test("sensitive or unapproved search filters and invalid ranges fail closed", () => {
  assert.throws(() => createSavedSearch({ id: "s", name: "x", idempotencyKey: "i", criteria: { religion: ["x"] } }, member, context), /SEARCH_FILTER_NOT_ALLOWED/);
  assert.throws(() => createSavedSearch({ id: "s", name: "x", idempotencyKey: "i", criteria: { ageRange: { min: 16, max: 30 } } }, member, context), /INVALID_AGE_RANGE/);
  assert.throws(() => createSavedSearch({ id: "s", name: "x", idempotencyKey: "i", criteria: { countryCodes: ["USA"] } }, member, context), /INVALID_COUNTRY_CODE/);
  assert.throws(() => create({ discoveryConsentActive: false }), /DISCOVERY_CONSENT_REQUIRED/);
});
test("quota, pause, resume and deletion lifecycle are enforced", () => {
  assert.throws(() => create({ currentSearchCount: 5 }), /SAVED_SEARCH_QUOTA_EXCEEDED/);
  const saved = create();
  const paused = step(saved, "pause");
  assert.equal(isSavedSearchRunnable(paused, context), false);
  assert.throws(() => step(paused, "resume", {}, { discoveryConsentActive: false }), /DISCOVERY_CONSENT_REQUIRED/);
  const resumed = step(paused, "resume");
  assert.equal(resumed.status, "active");
  const deleted = step(resumed, "delete");
  assert.equal(deleted.criteria, null);
  assert.equal(deleted.status, "deleted");
});
test("tenant, ownership and audit boundaries are mandatory", () => {
  const saved = create();
  assert.throws(() => transitionSavedSearch(saved, { type: "pause" }, { ...member, tenantId: "tenant-2" }, context), /TENANT_SCOPE_MISMATCH/);
  assert.throws(() => transitionSavedSearch(saved, { type: "pause" }, { ...member, id: "other" }, context), /SAVED_SEARCH_OWNER_REQUIRED/);
  assert.throws(() => transitionSavedSearch(saved, { type: "pause" }, member, { now: context.now }), /INVALID_AUDIT_EVENT_ID/);
});
test("timestamps reject coercible values without invoking conversion hooks", () => {
  let calls = 0;
  const hostile = Object.defineProperty({}, "toString", { enumerable: true, get() { calls += 1; return () => { calls += 1; return context.now; }; } });
  assert.throws(() => create({ now: hostile }), /INVALID_NOW/);
  assert.throws(() => create({ now: new String(context.now) }), /INVALID_NOW/);
  assert.equal(calls, 0);
});
test("command and search criteria accessors are rejected without invoking getters", () => {
  let calls = 0;
  const command = { id: "s", name: "x", idempotencyKey: "i", criteria: criteria() };
  Object.defineProperty(command, "name", { enumerable: true, get() { calls += 1; return "x"; } });
  assert.throws(() => createSavedSearch(command, member, context), /ACCESSOR_SAVED_SEARCH_COMMAND_REJECTED/);
  const criteriaWithGetter = Object.defineProperty({}, "countryCodes", { enumerable: true, get() { calls += 1; return ["UG"]; } });
  assert.throws(() => createSavedSearch({ id: "s", name: "x", idempotencyKey: "i", criteria: criteriaWithGetter }, member, context), /ACCESSOR_SEARCH_CRITERIA_REJECTED/);
  assert.equal(calls, 0);
});

test("saved-search lifecycle timestamps require canonical UTC ISO representation", () => {
  for (const now of [
    "2026-12-20T12:00:00Z",
    "2026-12-20T13:00:00.000+01:00",
    "2026-02-30T12:00:00.000Z",
    "December 20, 2026 12:00 UTC",
  ]) {
    assert.throws(() => create({ now }), /INVALID_NOW/);
  }
  assert.equal(create({ now: "2026-12-20T12:00:00.000Z" }).createdAt, "2026-12-20T12:00:00.000Z");
});


test("saved-search lifecycle snapshots Proxy records and filter arrays without invoking get traps", () => {
  let reads = 0;
  const hostile = (value) => new Proxy(value, { get() { reads += 1; throw new Error("get trap invoked"); } });
  const command = hostile({
    id: "proxy-search", name: "Proxy-safe search", idempotencyKey: "proxy-idem",
    criteria: hostile({
      countryCodes: hostile(["UG", "KE"]),
      ageRange: hostile({ min: 25, max: 40 }),
    }),
  });
  const actor = hostile(member);
  const ctx = hostile(context);
  const saved = createSavedSearch(command, actor, ctx);
  assert.equal(saved.id, "proxy-search");
  assert.deepEqual(saved.criteria.countryCodes, ["UG", "KE"]);
  assert.equal(reads, 0);
  const paused = transitionSavedSearch(hostile(saved), hostile({ type: "pause" }), actor, ctx);
  assert.equal(paused.status, "paused");
  assert.equal(reads, 0);
});

test("saved-search lifecycle rejects revoked records and sparse or hostile filter arrays", () => {
  const revokedCommand = Proxy.revocable({
    id: "s", name: "x", idempotencyKey: "i", criteria: criteria(),
  }, {});
  revokedCommand.revoke();
  assert.throws(() => createSavedSearch(revokedCommand.proxy, member, context), /INVALID_SAVED_SEARCH_COMMAND_RECORD/);

  const revokedArray = Proxy.revocable(["UG"], {});
  revokedArray.revoke();
  assert.throws(() => createSavedSearch({
    id: "s", name: "x", idempotencyKey: "i", criteria: { countryCodes: revokedArray.proxy },
  }, member, context), /INVALID_SEARCH_FILTER_VALUES/);

  const sparse = [];
  sparse.length = 1;
  assert.throws(() => createSavedSearch({
    id: "s", name: "x", idempotencyKey: "i", criteria: { countryCodes: sparse },
  }, member, context), /INVALID_SEARCH_FILTER_VALUES/);
});

test("saved-search runnable checks fail closed on hostile or revoked Proxy records", () => {
  let reads = 0;
  const record = new Proxy({ status: "active", visibility: "private" }, {
    get() { reads += 1; throw new Error("get trap invoked"); },
  });
  assert.equal(isSavedSearchRunnable(record, context), true);
  const revoked = Proxy.revocable({ status: "active", visibility: "private" }, {});
  revoked.revoke();
  assert.equal(isSavedSearchRunnable(revoked.proxy, context), false);
  assert.equal(reads, 0);
});


test("saved-search create and transition require explicit caller time", () => {
  assert.throws(() => createSavedSearch({ id: "s", name: "x", idempotencyKey: "i", criteria: criteria() }, member, { ...context, now: undefined }), /SAVED_SEARCH_NOW_REQUIRED/);
  const saved = create();
  assert.throws(() => transitionSavedSearch(saved, { type: "pause" }, member, { auditEventId: "audit-1" }), /SAVED_SEARCH_NOW_REQUIRED/);
});
