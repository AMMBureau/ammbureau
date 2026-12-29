import test from "node:test";
import assert from "node:assert/strict";
import { transitionMemberConsent, isConsentActive } from "./memberConsentLedger.mjs";
const now = "2026-12-20T12:00:00.000Z";
const context = { now, auditEventId: "audit-1" };
const member = { id: "member-1", tenantId: "tenant-1", role: "member" };
const base = () => ({ id: "consent-1", tenantId: "tenant-1", subjectId: "member-1", status: "draft", version: 0 });
const step = (record, type, command = {}, actor = member, extra = {}) => transitionMemberConsent(record, { expectedVersion: record.version ?? 0, type, ...command }, actor, { ...context, ...extra });
const grant = () => step(base(), "grant", { purpose: "profile-discovery", legalBasis: "consent", explicitConsent: true, noticeVersion: "notice-1", policyVersion: "policy-1", evidenceRef: "consent-evidence-1", expiresAt: "2027-01-01T00:00:00.000Z" });
test("grant and withdrawal preserve versioned evidence and audit references", () => {
  const active = grant();
  assert.equal(active.status, "active");
  assert.equal(active.version, 1);
  assert.equal(isConsentActive(active, now), true);
  const withdrawn = step(active, "withdraw", { reasonCode: "MEMBER_REQUEST", evidenceRef: "withdrawal-1" });
  assert.equal(withdrawn.status, "withdrawn");
  assert.equal(withdrawn.version, 2);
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
  assert.equal(expired.version, 2);
});
test("audit evidence is mandatory", () => {
  assert.throws(() => transitionMemberConsent(base(), { type: "grant", purpose: "p", legalBasis: "contract", noticeVersion: "n", policyVersion: "p", evidenceRef: "e" }, member, { now }), /INVALID_AUDIT_EVENT_ID/);
});

test("rejects coercible timestamps and boxed strings without invoking coercion hooks", () => {
  let calls = 0;
  const hostile = Object.defineProperty({}, "toString", { enumerable: true, get() { calls += 1; return () => { calls += 1; return now; }; } });
  const cmd = { purpose: "p", legalBasis: "contract", noticeVersion: "n", policyVersion: "p", evidenceRef: "e" };
  assert.throws(() => step(base(), "grant", cmd, member, { now: hostile }), /INVALID_NOW/);
  assert.throws(() => step(base(), "grant", cmd, member, { now: new String(now) }), /INVALID_NOW/);
  assert.throws(() => step(base(), "grant", { ...cmd, expiresAt: hostile }), /INVALID_CONSENT_EXPIRY/);
  assert.equal(calls, 0);
});

test("rejects accessor-backed consent, command, actor and context records before getters run", () => {
  let calls = 0;
  const record = base();
  Object.defineProperty(record, "status", { enumerable: true, get() { calls += 1; return "draft"; } });
  assert.throws(() => step(record, "grant", { purpose: "p" }), /ACCESSOR_CONSENT_RECORD_REJECTED/);
  const command = Object.defineProperty({ type: "grant" }, "type", { enumerable: true, get() { calls += 1; return "grant"; } });
  assert.throws(() => transitionMemberConsent(base(), command, member, context), /ACCESSOR_CONSENT_COMMAND_REJECTED/);
  const actor = Object.defineProperty({ tenantId: "tenant-1", role: "member" }, "id", { enumerable: true, get() { calls += 1; return "member-1"; } });
  assert.throws(() => transitionMemberConsent(base(), { type: "grant" }, actor, context), /ACCESSOR_CONSENT_ACTOR_REJECTED/);
  const ctx = Object.defineProperty({ now }, "auditEventId", { enumerable: true, get() { calls += 1; return "audit-1"; } });
  assert.throws(() => transitionMemberConsent(base(), { type: "grant" }, member, ctx), /ACCESSOR_CONSENT_CONTEXT_REJECTED/);
  assert.equal(calls, 0);
});

test("isConsentActive validates record and timestamps rather than coercing malformed values", () => {
  const active = grant();
  assert.equal(isConsentActive(active, now), true);
  assert.throws(() => isConsentActive(active, new String(now)), /INVALID_NOW/);
  assert.throws(() => isConsentActive({ ...active, expiresAt: {} }, now), /INVALID_CONSENT_EXPIRY/);
  assert.throws(() => isConsentActive({ ...active, expiresAt: "" }, now), /INVALID_CONSENT_EXPIRY/);
  const accessor = Object.defineProperty({ status: "active" }, "expiresAt", { enumerable: true, get() { throw new Error("getter must not run"); } });
  assert.throws(() => isConsentActive(accessor, now), /ACCESSOR_CONSENT_RECORD_REJECTED/);
});

test("consent version must be a safe non-negative integer", () => {
  const cmd = { purpose: "p", legalBasis: "contract", noticeVersion: "n", policyVersion: "p", evidenceRef: "e" };
  assert.throws(() => step({ ...base(), version: -1 }, "grant", cmd), /INVALID_CONSENT_VERSION/);
  assert.throws(() => step({ ...base(), version: Number.MAX_SAFE_INTEGER + 1 }, "grant", cmd), /INVALID_CONSENT_VERSION/);
});


test("consent grant, expiry and activity checks require canonical UTC timestamps", () => {
  const command = {
    purpose: "p", legalBasis: "contract", noticeVersion: "n",
    policyVersion: "p", evidenceRef: "e",
  };
  for (const invalidNow of [
    "2026-12-20T12:00:00Z",
    "2026-12-20T12:00:00+00:00",
    "2026-02-30T12:00:00.000Z",
    "December 20, 2026",
  ]) {
    assert.throws(() => step(base(), "grant", command, member, { now: invalidNow }), /INVALID_NOW/);
  }
  for (const invalidExpiry of [
    "2027-01-01T00:00:00Z",
    "2027-01-01T01:00:00+01:00",
    "2027-02-30T00:00:00.000Z",
    "January 1, 2027",
  ]) {
    assert.throws(() => step(base(), "grant", { ...command, expiresAt: invalidExpiry }), /INVALID_CONSENT_EXPIRY/);
  }
  const active = grant();
  for (const invalidNow of ["2026-12-20T12:00:00Z", "2026-12-20T13:00:00+01:00", "December 20, 2026"]) {
    assert.throws(() => isConsentActive(active, invalidNow), /INVALID_NOW/);
  }
  assert.equal(isConsentActive(active, now), true);
});


test("consent transitions and activity checks require explicit caller time", () => {
  const command = {
    purpose: "p", legalBasis: "contract", noticeVersion: "n",
    policyVersion: "p", evidenceRef: "e",
  };
  assert.throws(
    () => transitionMemberConsent(base(), { type: "grant", expectedVersion: 0, ...command }, member, { auditEventId: "audit-1" }),
    /CONSENT_NOW_REQUIRED/,
  );
  const active = grant();
  assert.throws(() => isConsentActive(active), /CONSENT_NOW_REQUIRED/);
  const first = step(base(), "grant", command, member, { now });
  const second = step(base(), "grant", command, member, { now: new Date(now).toISOString() });
  assert.equal(first.grantedAt, second.grantedAt);
  assert.equal(first.updatedAt, second.updatedAt);
});

test("consent transitions snapshot trust-boundary records", () => {
  let getterCalls = 0;
  const hostileRecord = base();
  Object.defineProperty(hostileRecord, "status", {
    enumerable: true, get() { getterCalls += 1; return "draft"; },
  });
  assert.throws(
    () => transitionMemberConsent(hostileRecord, { type: "grant" }, member, context),
    /ACCESSOR_CONSENT_RECORD_REJECTED/,
  );
  const hostileContext = { ...context };
  Object.defineProperty(hostileContext, "now", {
    enumerable: true, get() { getterCalls += 1; return now; },
  });
  assert.throws(
    () => transitionMemberConsent(base(), { type: "grant" }, member, hostileContext),
    /ACCESSOR_CONSENT_CONTEXT_REJECTED/,
  );
  assert.equal(getterCalls, 0);
});


test("consent transitions require the version read and increment every successful mutation", () => {
  const active = grant();
  assert.throws(() => transitionMemberConsent(active, { type: "withdraw", reasonCode: "MEMBER_REQUEST", evidenceRef: "withdrawal-1" }, member, context), /EXPECTED_CONSENT_VERSION_REQUIRED/);
  assert.throws(() => step(active, "withdraw", { expectedVersion: 0, reasonCode: "MEMBER_REQUEST", evidenceRef: "withdrawal-1" }), /CONSENT_VERSION_CONFLICT/);
  const withdrawn = step(active, "withdraw", { reasonCode: "MEMBER_REQUEST", evidenceRef: "withdrawal-1" });
  assert.equal(withdrawn.version, active.version + 1);
});
