import test from "node:test";
import assert from "node:assert/strict";
import { transitionInvoice, invoiceBalance } from "./invoiceReconciliationLifecycle.mjs";
const context = { provider: "test-provider", providerVerified: true, idempotencyKey: "idem-1", auditEventId: "audit-1", actorRole: "billing-admin", now: "2026-12-20T12:00:00.000Z" };
const base = () => ({ id: "invoice-1", tenantId: "tenant-1", memberId: "member-1", currency: "EUR", status: "draft", totalMinor: 10000, paidMinor: 0, refundedMinor: 0 });
const step = (invoice, type, fields = {}, extra = {}) => transitionInvoice(invoice, { id: "event-1", type, ...fields }, { ...context, actorRole: "billing-admin", ...extra });
test("issue, capture, partial refund and full refund reconcile integer minor units", () => {
  const open = step(base(), "issue", { dueAt: "2027-01-01T00:00:00.000Z" });
  const paid = step(open, "payment-captured", { amountMinor: 10000, currency: "EUR", transactionRef: "txn-1" });
  assert.equal(paid.status, "paid");
  assert.deepEqual(invoiceBalance(paid), { outstandingMinor: 0, refundableMinor: 10000 });
  assert.throws(() => invoiceBalance({ totalMinor: "10000", paidMinor: 0, refundedMinor: 0 }), /INVALID_TOTAL_MINOR/);
  assert.throws(() => invoiceBalance({ paidMinor: 0, refundedMinor: 0 }), /INVALID_TOTAL_MINOR/);
  assert.throws(() => invoiceBalance({}), /INVALID_TOTAL_MINOR/);
  assert.throws(() => invoiceBalance({ totalMinor: 10000, paidMinor: 10001, refundedMinor: 0 }), /INVALID_INVOICE_BALANCE/);
  let getterCalls = 0;
  const hostileBalance = Object.defineProperty({ totalMinor: 10000, paidMinor: 0, refundedMinor: 0 }, "totalMinor", { enumerable: true, get() { getterCalls += 1; return 10000; } });
  assert.throws(() => invoiceBalance(hostileBalance), /ACCESSOR_INVOICE_BALANCE_REJECTED/);
  assert.equal(getterCalls, 0);
  const partial = step(paid, "refund-issued", { amountMinor: 2500, refundRef: "refund-1" });
  assert.equal(partial.status, "partially_refunded");
  const full = step(partial, "refund-issued", { amountMinor: 7500, refundRef: "refund-2" });
  assert.equal(full.status, "refunded");
  assert.equal(full.lastAuditEventId, "audit-1");
});
test("provider verification, idempotency, amount and currency guards fail closed", () => {
  const open = step(base(), "issue", { dueAt: "2027-01-01T00:00:00.000Z" });
  assert.throws(() => step(open, "payment-captured", { amountMinor: 10000, currency: "EUR", transactionRef: "txn" }, { providerVerified: false }), /UNVERIFIED_PROVIDER_EVENT/);
  assert.throws(() => step(open, "payment-captured", { amountMinor: 10000, currency: "EUR", transactionRef: "txn" }, { eventPreviouslyProcessed: true }), /DUPLICATE_PROVIDER_EVENT/);
  assert.throws(() => step(open, "payment-captured", { amountMinor: 10001, currency: "EUR", transactionRef: "txn" }), /PAYMENT_EXCEEDS_BALANCE/);
  assert.throws(() => step(open, "payment-captured", { amountMinor: 10000, currency: "USD", transactionRef: "txn" }), /CURRENCY_MISMATCH/);
});
test("dispute and overdue transitions enforce their source states", () => {
  const issued = step(base(), "issue", { dueAt: "2026-12-19T00:00:00.000Z" }, { now: "2026-12-18T12:00:00.000Z" });
  const overdue = step(issued, "mark-overdue", {}, { actorRole: "system" });
  assert.equal(overdue.status, "overdue");
  const paid = step(overdue, "payment-captured", { amountMinor: 10000, currency: "EUR", transactionRef: "txn" });
  const disputed = step(paid, "dispute-opened", { disputeRef: "dispute-1", reasonCode: "PAYMENT_CHALLENGE" });
  assert.equal(disputed.status, "disputed");
  assert.equal(step(disputed, "dispute-resolved", { outcome: "won" }).status, "paid");
});
test("invoice audit references and positive totals are mandatory", () => {
  assert.throws(() => step(base(), "issue", { dueAt: "2027-01-01T00:00:00.000Z" }, { auditEventId: undefined }), /INVALID_AUDIT_EVENT_ID/);
  assert.throws(() => step({ ...base(), totalMinor: 0 }, "issue", { dueAt: "2027-01-01T00:00:00.000Z" }), /INVOICE_TOTAL_MUST_BE_POSITIVE/);
});


test("invoice reconciliation requires explicit canonical caller time and detached inputs", () => {
  const invoice = base();
  const event = { id: "issue-no-clock", type: "issue", dueAt: "2027-01-01T00:00:00.000Z" };
  assert.throws(() => transitionInvoice(invoice, event, { ...context, now: undefined }), /INVOICE_NOW_REQUIRED/);
  assert.throws(() => transitionInvoice(invoice, event, { ...context, now: "2026-12-20T12:00:00Z" }), /INVALID_NOW/);
  for (const dueAt of ["2027-01-01T00:00:00Z", "2027-01-01T01:00:00+01:00", "2027-02-30T00:00:00.000Z", "January 1, 2027"]) {
    assert.throws(
      () => transitionInvoice(invoice, { ...event, dueAt }, context),
      /INVALID_DUE_AT/,
    );
  }
  let calls = 0;
  const hostileEvent = Object.defineProperty({ ...event }, "type", { enumerable: true, get() { calls += 1; return "issue"; } });
  assert.throws(() => transitionInvoice(invoice, hostileEvent, context), /ACCESSOR_INVOICE_EVENT_REJECTED/);
  assert.equal(calls, 0);
});
