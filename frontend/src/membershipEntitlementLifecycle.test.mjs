import test from "node:test";
import assert from "node:assert/strict";
import { transitionMembership, hasMembershipEntitlement } from "./membershipEntitlementLifecycle.mjs";
const context = { provider: "test-provider", providerVerified: true, idempotencyKey: "idem-1", auditEventId: "audit-1", now: "2026-12-20T12:00:00.000Z" };
const base = () => ({ id: "membership-1", tenantId: "tenant-1", memberId: "member-1", planId: "standard", status: "active" });
const step = (record, type, fields = {}, extra = {}) => transitionMembership(record, { id: "provider-event-1", type, ...fields }, { ...context, ...extra });
test("payment failure and recovery update entitlement state with audit lineage", () => {
  const late = step(base(), "payment-failed", { invoiceId: "invoice-1" });
  assert.equal(late.status, "past_due");
  const paid = step(late, "payment-succeeded", { invoiceId: "invoice-2" });
  assert.equal(paid.status, "active");
  assert.equal(paid.lastAuditEventId, "audit-1");
  assert.equal(hasMembershipEntitlement(paid.status), true);
});
test("unverified and duplicate provider events fail closed", () => {
  assert.throws(() => step(base(), "payment-succeeded", { invoiceId: "invoice-1" }, { providerVerified: false }), /UNVERIFIED_PROVIDER_EVENT/);
  assert.throws(() => step(base(), "payment-succeeded", { invoiceId: "invoice-1" }, { eventPreviouslyProcessed: true }), /DUPLICATE_PROVIDER_EVENT/);
});
test("pause, resume, cancel and verified expiry transitions", () => {
  const paused = step(base(), "pause", { reasonCode: "MEMBER_REQUEST" });
  assert.equal(paused.status, "paused");
  const resumed = step(paused, "resume");
  assert.equal(resumed.status, "active");
  const canceled = step(resumed, "cancel", { reasonCode: "MEMBER_REQUEST" });
  assert.equal(canceled.status, "canceled");
  assert.throws(() => step(canceled, "expire"), /EXPIRY_NOT_VERIFIED/);
  assert.equal(step(canceled, "expire", { expiryVerified: true }).status, "expired");
});


test("membership lifecycle rejects inherited and accessor-backed inputs without invoking getters", () => {
  let calls = 0;
  const inherited = Object.assign(Object.create({ tenantId: "tenant-1" }), base());
  assert.throws(() => transitionMembership(inherited, { id: "evt-1", type: "payment-succeeded", invoiceId: "inv-1" }, context), /INVALID_MEMBERSHIP_RECORD/);
  const hostile = Object.defineProperty(base(), "status", { enumerable: true, get() { calls += 1; return "active"; } });
  assert.throws(() => transitionMembership(hostile, { id: "evt-1", type: "payment-succeeded", invoiceId: "inv-1" }, context), /ACCESSOR_MEMBERSHIP_REJECTED/);
  assert.equal(calls, 0);
  const hostileEvent = Object.defineProperty({ id: "evt-1", type: "payment-succeeded", invoiceId: "inv-1" }, "type", { enumerable: true, get() { calls += 1; return "payment-succeeded"; } });
  assert.throws(() => transitionMembership(base(), hostileEvent, context), /ACCESSOR_MEMBERSHIP_EVENT_REJECTED/);
  assert.equal(calls, 0);
});

test("membership lifecycle rejects hostile context and noncanonical UTC timestamps", () => {
  let calls = 0;
  const hostileContext = Object.defineProperty({ ...context }, "providerVerified", { enumerable: true, get() { calls += 1; return true; } });
  assert.throws(() => transitionMembership(base(), { id: "evt-1", type: "payment-succeeded", invoiceId: "inv-1" }, hostileContext), /ACCESSOR_MEMBERSHIP_CONTEXT_REJECTED/);
  assert.equal(calls, 0);
  for (const now of ["2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "December 20, 2026"]) {
    assert.throws(() => transitionMembership(base(), { id: "evt-1", type: "payment-succeeded", invoiceId: "inv-1" }, { ...context, now }), /INVALID_NOW/);
  }
});


test("membership transitions require explicit canonical caller time and detached inputs", () => {
  const event = { id: "provider-event-1", type: "payment-succeeded", invoiceId: "invoice-1" };
  assert.throws(() => transitionMembership(base(), event, { ...context, now: undefined }), /MEMBERSHIP_NOW_REQUIRED/);
  assert.throws(() => transitionMembership(base(), event, { ...context, now: "2026-12-20T12:00:00Z" }), /INVALID_NOW/);
  let calls = 0;
  const hostileContext = Object.defineProperty({ ...context }, "now", { enumerable: true, get() { calls += 1; return context.now; } });
  assert.throws(() => transitionMembership(base(), event, hostileContext), /ACCESSOR_MEMBERSHIP_CONTEXT_REJECTED/);
  assert.equal(calls, 0);
});
