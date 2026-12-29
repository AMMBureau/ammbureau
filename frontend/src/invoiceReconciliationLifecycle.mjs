import { snapshotPlainDataRecord } from "./plainDataContract.mjs";
const STATUSES = new Set(["draft", "open", "paid", "partially_refunded", "refunded", "disputed", "void", "overdue"]);
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }
function money(value, field) { if (!Number.isSafeInteger(value) || value < 0) throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function timestamp(value, field) {
  if (typeof value !== "string") throw new TypeError(`INVALID_${field.toUpperCase()}`);
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) throw new TypeError(`INVALID_${field.toUpperCase()}`);
  return value;
}

/**
 * Pure invoice reconciliation contract. It never accepts card/bank credentials.
 * Provider webhook signature verification, deduplication, tax calculation,
 * accounting journal posting, tenant authorization and persistence transactions
 * belong to trusted server services. Amounts are integer minor units.
 */
export function transitionInvoice(invoice, event, context = {}) {
  invoice = snapshotPlainDataRecord(invoice, "invoice");
  event = snapshotPlainDataRecord(event, "invoice_event");
  context = snapshotPlainDataRecord(context, "invoice_context");
  for (const key of ["id", "tenantId", "memberId", "currency", "status"]) text(invoice[key], key);
  if (!/^[A-Z]{3}$/.test(invoice.currency)) throw new Error("INVALID_CURRENCY");
  if (!STATUSES.has(invoice.status)) throw new Error("INVALID_INVOICE_STATUS");
  money(invoice.totalMinor, "total_minor");
  money(invoice.paidMinor ?? 0, "paid_minor");
  money(invoice.refundedMinor ?? 0, "refunded_minor");
  if ((invoice.paidMinor ?? 0) > invoice.totalMinor || (invoice.refundedMinor ?? 0) > (invoice.paidMinor ?? 0)) throw new Error("INVALID_INVOICE_BALANCE");
  text(event?.id, "event_id"); text(event?.type, "event_type");
  audit(context);
  const providerEvents = new Set(["payment-captured", "refund-issued", "dispute-opened", "dispute-resolved"]);
  if (providerEvents.has(event.type)) {
    text(context.provider, "payment_provider"); text(context.idempotencyKey, "idempotency_key");
    if (context.providerVerified !== true) throw new Error("UNVERIFIED_PROVIDER_EVENT");
    if (context.eventPreviouslyProcessed === true) throw new Error("DUPLICATE_PROVIDER_EVENT");
  } else if (event.type === "issue" || event.type === "void") {
    if (!["billing-admin", "finance-admin"].includes(context.actorRole)) throw new Error("BILLING_STAFF_REQUIRED");
  } else if (event.type === "mark-overdue") {
    if (context.actorRole !== "system") throw new Error("SYSTEM_ACTOR_REQUIRED");
  }
  if (context.now === undefined) throw new TypeError("INVOICE_NOW_REQUIRED");
  const now = context.now;
  const parsedNow = Date.parse(now);
  if (typeof now !== "string" || !Number.isFinite(parsedNow) || new Date(parsedNow).toISOString() !== now) throw new TypeError("INVALID_NOW");
  const next = { ...invoice, updatedAt: now, lastProviderEventId: event.id, lastAuditEventId: context.auditEventId };
  switch (event.type) {
    case "issue":
      if (invoice.status !== "draft") throw new Error("INVOICE_ISSUE_NOT_ALLOWED");
      if (invoice.totalMinor <= 0) throw new Error("INVOICE_TOTAL_MUST_BE_POSITIVE");
      timestamp(event.dueAt, "due_at");
      if (Date.parse(event.dueAt) <= Date.parse(now)) throw new Error("INVALID_INVOICE_DUE_DATE");
      next.status = "open"; next.issuedAt = now; next.dueAt = event.dueAt; break;
    case "payment-captured":
      if (!["open", "overdue", "paid", "partially_refunded"].includes(invoice.status)) throw new Error("PAYMENT_CAPTURE_NOT_ALLOWED");
      money(event.amountMinor, "payment_amount");
      if (event.amountMinor <= 0 || (invoice.paidMinor ?? 0) + event.amountMinor > invoice.totalMinor) throw new Error("PAYMENT_EXCEEDS_BALANCE");
      text(event.transactionRef, "transaction_ref");
      if (event.currency !== invoice.currency) throw new Error("CURRENCY_MISMATCH");
      next.paidMinor = (invoice.paidMinor ?? 0) + event.amountMinor;
      next.status = next.paidMinor === invoice.totalMinor ? "paid" : "open";
      next.lastPaymentRef = event.transactionRef; break;
    case "refund-issued":
      if (!["paid", "partially_refunded"].includes(invoice.status)) throw new Error("REFUND_NOT_ALLOWED");
      money(event.amountMinor, "refund_amount");
      if (event.amountMinor <= 0 || (invoice.refundedMinor ?? 0) + event.amountMinor > (invoice.paidMinor ?? 0)) throw new Error("REFUND_EXCEEDS_PAID_AMOUNT");
      text(event.refundRef, "refund_ref");
      next.refundedMinor = (invoice.refundedMinor ?? 0) + event.amountMinor;
      next.status = next.refundedMinor === next.paidMinor ? "refunded" : "partially_refunded";
      next.lastRefundRef = event.refundRef; break;
    case "dispute-opened":
      if (!["paid", "partially_refunded"].includes(invoice.status)) throw new Error("DISPUTE_NOT_ALLOWED");
      text(event.disputeRef, "dispute_ref"); text(event.reasonCode, "reason_code");
      next.status = "disputed"; next.dispute = { ref: event.disputeRef, reasonCode: event.reasonCode, openedAt: now }; break;
    case "dispute-resolved":
      if (invoice.status !== "disputed") throw new Error("NO_OPEN_DISPUTE");
      if (!["won", "lost"].includes(event.outcome)) throw new Error("INVALID_DISPUTE_OUTCOME");
      next.status = event.outcome === "won" ? ((invoice.refundedMinor ?? 0) === (invoice.paidMinor ?? 0) ? "refunded" : ((invoice.refundedMinor ?? 0) > 0 ? "partially_refunded" : "paid")) : "void";
      next.dispute = { ...invoice.dispute, outcome: event.outcome, resolvedAt: now }; break;
    case "mark-overdue":
      if (invoice.status !== "open" || !invoice.dueAt) throw new Error("INVOICE_NOT_OVERDUE");
      timestamp(invoice.dueAt, "due_at");
      if (Date.parse(invoice.dueAt) > Date.parse(now)) throw new Error("INVOICE_NOT_OVERDUE");
      next.status = "overdue"; next.overdueAt = now; break;
    case "void":
      if (!["draft", "open", "overdue"].includes(invoice.status) || (invoice.paidMinor ?? 0) > 0) throw new Error("INVOICE_VOID_NOT_ALLOWED");
      text(event.reasonCode, "reason_code"); next.status = "void"; next.voidReasonCode = event.reasonCode; next.voidedAt = now; break;
    default: throw new Error("UNKNOWN_INVOICE_EVENT");
  }
  return next;
}
export function invoiceBalance(invoice) {
  invoice = snapshotPlainDataRecord(invoice, "invoice_balance");
  if (!Object.hasOwn(invoice, "totalMinor")) throw new TypeError("INVALID_TOTAL_MINOR");
  const total = invoice.totalMinor ?? 0;
  const paid = invoice.paidMinor ?? 0;
  const refunded = invoice.refundedMinor ?? 0;
  money(total, "total_minor");
  money(paid, "paid_minor");
  money(refunded, "refunded_minor");
  if (paid > total || refunded > paid) throw new Error("INVALID_INVOICE_BALANCE");
  return { outstandingMinor: total - paid, refundableMinor: paid - refunded };
}
