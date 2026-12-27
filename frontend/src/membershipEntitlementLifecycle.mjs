import { snapshotPlainDataRecord } from "./plainDataContract.mjs";

const STATUSES = new Set(["trialing", "active", "past_due", "paused", "canceled", "expired"]);
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context?.auditEventId, "audit_event_id"); }

/**
 * Pure subscription entitlement transitions. Provider signature verification,
 * event deduplication, tenant/member authorization, payment/refund side effects,
 * persistence and audit must be enforced by trusted server-side services.
 */
export function transitionMembership(record, event, context = {}) {
  record = snapshotPlainDataRecord(record, "membership");
  event = snapshotPlainDataRecord(event, "membership_event");
  context = snapshotPlainDataRecord(context, "membership_context");
  for (const key of ["id", "tenantId", "memberId", "planId", "status"]) text(record[key], key);
  if (!STATUSES.has(record.status)) throw new Error("INVALID_MEMBERSHIP_STATUS");
  text(event?.id, "provider_event_id");
  text(event?.type, "provider_event_type");
  text(context.provider, "payment_provider");
  text(context.idempotencyKey, "idempotency_key");
  text(context.auditEventId, "audit_event_id");
  if (context.providerVerified !== true) throw new Error("UNVERIFIED_PROVIDER_EVENT");
  if (context.eventPreviouslyProcessed === true) throw new Error("DUPLICATE_PROVIDER_EVENT");
  if (context.now === undefined) throw new TypeError("MEMBERSHIP_NOW_REQUIRED");
  const now = context.now;
  const parsedNow = Date.parse(now);
  if (typeof now !== "string" || !Number.isFinite(parsedNow) || new Date(parsedNow).toISOString() !== now) throw new TypeError("INVALID_NOW");
  const next = { ...record, updatedAt: now, lastProviderEventId: event.id, lastAuditEventId: context.auditEventId };
  switch (event.type) {
    case "trial-started":
      if (record.status !== "trialing") throw new Error("TRIAL_START_NOT_ALLOWED");
      text(event.periodEndsAt, "period_end");
      if (!Number.isFinite(Date.parse(event.periodEndsAt))) throw new TypeError("INVALID_PERIOD_END");
      next.trialEndsAt = event.periodEndsAt; break;
    case "payment-succeeded":
      if (!["trialing", "active", "past_due", "paused"].includes(record.status)) throw new Error("PAYMENT_SUCCESS_NOT_ALLOWED");
      text(event.invoiceId, "invoice_id");
      next.status = "active"; next.lastPaidInvoiceId = event.invoiceId; next.pastDueSince = null; break;
    case "payment-failed":
      if (!["trialing", "active", "past_due"].includes(record.status)) throw new Error("PAYMENT_FAILURE_NOT_ALLOWED");
      text(event.invoiceId, "invoice_id");
      next.status = "past_due"; next.lastFailedInvoiceId = event.invoiceId;
      next.pastDueSince = record.pastDueSince ?? now; break;
    case "pause":
      if (!["active", "past_due", "trialing"].includes(record.status)) throw new Error("MEMBERSHIP_PAUSE_NOT_ALLOWED");
      text(event.reasonCode, "reason_code"); next.status = "paused"; next.pauseReasonCode = event.reasonCode; break;
    case "resume":
      if (record.status !== "paused") throw new Error("MEMBERSHIP_RESUME_NOT_ALLOWED");
      next.status = "active"; next.pauseReasonCode = null; break;
    case "cancel":
      if (!["trialing", "active", "past_due", "paused"].includes(record.status)) throw new Error("MEMBERSHIP_CANCEL_NOT_ALLOWED");
      text(event.reasonCode, "reason_code"); next.status = "canceled"; next.canceledAt = now; next.cancelReasonCode = event.reasonCode; break;
    case "expire":
      if (!["trialing", "canceled", "past_due"].includes(record.status)) throw new Error("MEMBERSHIP_EXPIRY_NOT_ALLOWED");
      if (event.expiryVerified !== true) throw new Error("EXPIRY_NOT_VERIFIED");
      next.status = "expired"; next.expiredAt = now; break;
    default: throw new Error("UNKNOWN_MEMBERSHIP_EVENT");
  }
  return next;
}
export function hasMembershipEntitlement(status) { return status === "trialing" || status === "active"; }
