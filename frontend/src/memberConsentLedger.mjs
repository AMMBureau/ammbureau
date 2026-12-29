import { snapshotPlainDataRecord } from "./plainDataContract.mjs";
const BASES = new Set(["consent", "contract", "legal-obligation", "vital-interests", "public-task", "legitimate-interests"]);
const STATUSES = new Set(["draft", "active", "withdrawn", "expired", "superseded"]);
function text(value, field) { if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`); }
function audit(context) { text(context.auditEventId, "audit_event_id"); }
function timestamp(value, field) {
  if (typeof value !== "string") throw new TypeError(`INVALID_${field.toUpperCase()}`);
  const parsed = Date.parse(value);
  // Persist one canonical representation so offsets, ambiguous date formats
  // and impossible calendar dates cannot produce inconsistent expiry decisions.
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) {
    throw new TypeError(`INVALID_${field.toUpperCase()}`);
  }
  return value;
}
function scope(record, actor) {
  text(record.tenantId, "tenant_id"); text(record.subjectId, "subject_id");
  text(actor.id, "actor_id"); text(actor.tenantId, "actor_tenant_id");
  if (actor.tenantId !== record.tenantId) throw new Error("TENANT_SCOPE_MISMATCH");
}

/**
 * Versioned consent evidence ledger. This records a declared purpose/basis and
 * references evidence; it does not decide whether a basis is lawful. Controllers
 * must configure jurisdiction-specific notices, lawful-basis assessments,
 * special-category conditions, retention and subject-rights workflows.
 */
export function transitionMemberConsent(record, command, actor, context = {}) {
  record = snapshotPlainDataRecord(record, "consent_record");
  command = snapshotPlainDataRecord(command, "consent_command");
  actor = snapshotPlainDataRecord(actor, "consent_actor");
  context = snapshotPlainDataRecord(context, "consent_context");
  scope(record, actor);
  if (!STATUSES.has(record.status)) throw new Error("INVALID_CONSENT_STATUS");
  audit(context);
  const currentVersion = record.version ?? 0;
  if (!Number.isSafeInteger(currentVersion) || currentVersion < 0) throw new Error("INVALID_CONSENT_VERSION");
  if (!Number.isSafeInteger(command.expectedVersion) || command.expectedVersion < 0) throw new Error("EXPECTED_CONSENT_VERSION_REQUIRED");
  if (command.expectedVersion !== currentVersion) throw new Error("CONSENT_VERSION_CONFLICT");
  if (context.now === undefined) throw new TypeError("CONSENT_NOW_REQUIRED");
  const now = timestamp(context.now, "now");
  const next = { ...record, updatedAt: now, lastAuditEventId: context.auditEventId };
  switch (command.type) {
    case "grant": {
      if (!["draft", "expired", "withdrawn"].includes(record.status)) throw new Error("CONSENT_GRANT_NOT_ALLOWED");
      if (actor.id !== record.subjectId && actor.role !== "consent-admin") throw new Error("CONSENT_SUBJECT_REQUIRED");
      if (actor.id !== record.subjectId && context.subjectAuthorityVerified !== true) throw new Error("SUBJECT_AUTHORITY_UNVERIFIED");
      text(command.purpose, "purpose"); text(command.noticeVersion, "notice_version"); text(command.policyVersion, "policy_version");
      text(command.evidenceRef, "evidence_ref");
      if (!BASES.has(command.legalBasis)) throw new Error("INVALID_LAWFUL_BASIS");
      if (command.specialCategory === true && !["consent", "vital-interests", "legal-obligation", "public-task"].includes(command.specialCategoryCondition)) throw new Error("SPECIAL_CATEGORY_CONDITION_REQUIRED");
      if (command.legalBasis === "consent" && command.explicitConsent !== true) throw new Error("EXPLICIT_CONSENT_REQUIRED");
      next.status = "active"; next.purpose = command.purpose; next.legalBasis = command.legalBasis;
      next.noticeVersion = command.noticeVersion; next.policyVersion = command.policyVersion;
      next.evidenceRef = command.evidenceRef; next.grantedAt = now;
      next.withdrawnAt = null; next.expiresAt = command.expiresAt ?? null;
      if (next.expiresAt !== null) {
        timestamp(next.expiresAt, "consent_expiry");
        if (Date.parse(next.expiresAt) <= Date.parse(now)) throw new Error("INVALID_CONSENT_EXPIRY");
      }
      if (command.specialCategory === true) next.specialCategoryCondition = command.specialCategoryCondition;
      else { delete next.specialCategoryCondition; }
      break;
    }
    case "withdraw":
      if (record.status !== "active") throw new Error("CONSENT_NOT_ACTIVE");
      if (actor.id !== record.subjectId && actor.role !== "consent-admin") throw new Error("CONSENT_SUBJECT_REQUIRED");
      if (actor.id !== record.subjectId && context.subjectAuthorityVerified !== true) throw new Error("SUBJECT_AUTHORITY_UNVERIFIED");
      text(command.reasonCode, "reason_code"); text(command.evidenceRef, "evidence_ref");
      next.status = "withdrawn"; next.withdrawnAt = now; next.withdrawalReasonCode = command.reasonCode;
      next.withdrawalEvidenceRef = command.evidenceRef; break;
    case "expire": {
      if (record.status !== "active" || !record.expiresAt) throw new Error("CONSENT_EXPIRY_NOT_DUE");
      const expiry = Date.parse(timestamp(record.expiresAt, "consent_expiry"));
      if (expiry > Date.parse(now)) throw new Error("CONSENT_EXPIRY_NOT_DUE");
      if (actor.role !== "system") throw new Error("SYSTEM_ACTOR_REQUIRED");
      next.status = "expired"; next.expiredAt = now; break;
    }
    case "supersede":
      if (record.status !== "active") throw new Error("CONSENT_NOT_ACTIVE");
      if (actor.role !== "consent-admin") throw new Error("CONSENT_ADMIN_REQUIRED");
      text(command.replacementConsentId, "replacement_consent_id");
      if (command.replacementConsentId === record.id) throw new Error("SELF_SUPERSESSION_NOT_ALLOWED");
      next.status = "superseded"; next.supersededAt = now; next.replacementConsentId = command.replacementConsentId; break;
    default: throw new Error("UNKNOWN_CONSENT_COMMAND");
  }
  next.version = currentVersion + 1;
  return next;
}
export function isConsentActive(record, now) {
  record = snapshotPlainDataRecord(record, "consent_record");
  if (now === undefined) throw new TypeError("CONSENT_NOW_REQUIRED");
  const current = timestamp(now, "now");
  if (record.status !== "active") return false;
  if (record.expiresAt === null || record.expiresAt === undefined) return true;
  return Date.parse(timestamp(record.expiresAt, "consent_expiry")) > Date.parse(current);
}
