import test from "node:test";
import assert from "node:assert/strict";
import { transitionMemberConsent, isConsentActive } from "./memberConsentLedger.mjs";
const now = "2026-12-20T12:00:00.000Z";
const context = { now, auditEventId: "audit-1" };
const member = { id: "member-1", tenantId: "tenant-1", role: "member" };
const base = () => ({ id: "consent-1", tenantId: "tenant-1", subjectId: "member-1", status: "draft", version: 0 });
const step = (record, type, command = {}, actor = member, extra = {}) => transitionMemberConsent(record, { type, ...command }, actor, { ...context, ...extra });
const grant = () => step(base(), "grant", { purpose: "profile-discovery", legalBasis: "consent", explicitConsent: true, noticeVersion: "notice-1", policyVersion: "policy-1", evidenceRef: "consent-evidence-1", expiresAt: "2027-01-01T00:00:00.000Z" });
test("grant and withdrawal preserve versioned evidence and audit references", () => {
  const active = grant();
  assert.equal(active.status, "active");
  assert.equal(active.version, 1);
  assert.equal(isConsentActive(active, now), true);
  const withdrawn = step(active, "withdraw", { reasonCode: "MEMBER_REQUEST", evidenceRef: "withdrawal-1" });
  assert.equal(withdrawn.status, "withdrawn");
  assert.equal(isConsentActive(withdrawn, now), false);
  assert.equal(withdrawn.lastAuditEventId, "audit-1");
});
test("consent fails closed on tenant, basis, explicit consent and authority", () => {
  assert.throws(() => step(base(), "grant", { purpose: "p", legalBasis: "unknown", noticeVersion: "n", policyVersion: "p", evidenceRef: "e" }), /INVALID_LAWFUL_BASIS/);
  assert.throws(() => step(base(), "grant", { purpose: "p", legalBasis: "consent", noticeVersion: "n", policyVersion: "p", evidenceRef: "e" }), /EXPLICIT_CONSENT_REQUIRED/);
  assert.throws(() => step(base(), "grant", { purpose: "p", legalBasis: "consent", explicitConsent: true, noticeVersion: "n", policyVersion: "p", evidenceRef: "e" }, { id: "other", tenantId: "tenant-1", role: "consent-admin" }), /SUBJECT_AUTHORITY_UNVERIFIED/);
  assert.throws(() => step(base(), "grant", { purpose: "p", legalBasis: "consent", explicitConsent: true, noticeVersion: "n", policyVersion: "p", evidenceRef: "e" }, { ...member, tenantId: "tenant-2" }), /TENANT_SCOPE_MISMATCH/);
});
test("expiry and supersession require due dates and admin authority", () => {
  const active = grant();
  assert.throws(() => step(active, "expire"), /CONSENT_EXPIRY_NOT_DUE/);
  assert.throws(() => step(active, "supersede", { replacementConsentId: "consent-2" }), /CONSENT_ADMIN_REQUIRED/);
  const expired = step({ ...active, expiresAt: "2026-12-19T00:00:00.000Z" }, "expire", {}, { id: "system", tenantId: "tenant-1", role: "system" });
  assert.equal(expired.status, "expired");
});
test("audit evidence is mandatory", () => {
  assert.throws(() => transitionMemberConsent(base(), { type: "grant", purpose: "p", legalBasis: "contract", noticeVersion: "n", policyVersion: "p", evidenceRef: "e" }, member, { now }), /INVALID_AUDIT_EVENT_ID/);
});
