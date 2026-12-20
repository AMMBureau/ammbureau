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
