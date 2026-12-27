import test from "node:test";
import assert from "node:assert/strict";
import { hasWaliConsent, transitionWaliInvitation } from "./waliConsentLifecycle.mjs";

const now = "2026-12-20T12:00:00.000Z";
const future = "2026-12-25T12:00:00.000Z";
const member = { id: "member-1", tenantId: "tenant-1", role: "member" };
const wali = { id: "wali-1", tenantId: "tenant-1", role: "member" };
const system = { id: "worker-1", tenantId: "tenant-1", role: "system" };
const base = () => ({ id: "wali-link-1", tenantId: "tenant-1", memberId: "member-1", inviteeId: "wali-1", status: "draft", expiresAt: future });
const step = (record, type, actor, command = {}, time = now) => transitionWaliInvitation(record, { type, ...command }, actor, { now: time });

test("member sends an invitation with explicit limited scopes; invitee accepts only requested scopes", () => {
  const pending = step(base(), "send", member, { scopes: ["review-introductions", "coordinate-meetings"] });
  assert.equal(pending.status, "pending");
  const accepted = step(pending, "accept", wali, { scopes: ["review-introductions"] });
  assert.equal(accepted.status, "accepted");
  assert.equal(hasWaliConsent(accepted, "review-introductions", now), true);
  assert.equal(hasWaliConsent(accepted, "coordinate-meetings", now), false);
});
test("invitee cannot accept unrequested scopes or act on another person's invitation", () => {
  const pending = step(base(), "send", member, { scopes: ["review-introductions"] });
  assert.throws(() => step(pending, "accept", wali, { scopes: ["coordinate-meetings"] }), /SCOPE_NOT_REQUESTED/);
  assert.throws(() => step(pending, "accept", { id: "stranger", tenantId: "tenant-1", role: "member" }, { scopes: ["review-introductions"] }), /INVITATION_ACCEPT_NOT_ALLOWED/);
});
test("member can revoke consent and all granted scopes are cleared", () => {
  const pending = step(base(), "send", member, { scopes: ["review-introductions"] });
  const accepted = step(pending, "accept", wali, { scopes: ["review-introductions"] });
  const revoked = step(accepted, "revoke", member);
  assert.equal(revoked.status, "revoked");
  assert.deepEqual(revoked.grantedScopes, []);
  assert.equal(hasWaliConsent(revoked, "review-introductions"), false);
});
test("Wali invitee can withdraw their own consent; unrelated actors cannot revoke", () => {
  const pending = step(base(), "send", member, { scopes: ["review-introductions", "coordinate-meetings"] });
  const accepted = step(pending, "accept", wali, { scopes: ["review-introductions"] });
  const withdrawn = step(accepted, "revoke", wali);
  assert.equal(withdrawn.status, "revoked");
  assert.deepEqual(withdrawn.grantedScopes, []);
  assert.equal(withdrawn.revokedBy, wali.id);
  assert.equal(hasWaliConsent(withdrawn, "review-introductions"), false);

  const stillPending = step(base(), "send", member, { scopes: ["review-introductions"] });
  assert.throws(
    () => step(stillPending, "revoke", { id: "stranger", tenantId: "tenant-1", role: "member" }),
    /CONSENT_PARTICIPANT_REQUIRED/,
  );
});
test("invitee may decline; system may expire only after the deadline", () => {
  const pending = step(base(), "send", member, { scopes: ["receive-safety-notices"] });
  assert.equal(step(pending, "decline", wali).status, "declined");
  assert.throws(() => step(pending, "expire", system), /INVITATION_NOT_EXPIRED/);
  assert.equal(step(pending, "expire", system, {}, "2026-12-26T00:00:00.000Z").status, "expired");
});
test("invalid scopes, self-invitations and expired invitations fail closed", () => {
  assert.throws(() => step(base(), "send", member, { scopes: ["all-member-data"] }), /INVALID_CONSENT_SCOPE/);
  assert.throws(() => step({ ...base(), memberId: "same", inviteeId: "same" }, "send", { id: "same", tenantId: "tenant-1", role: "member" }, { scopes: ["review-introductions"] }), /SELF_INVITATION_NOT_ALLOWED/);
  assert.throws(() => step(base(), "send", member, { scopes: ["review-introductions"] }, "2026-12-26T00:00:00.000Z"), /INVITATION_EXPIRY_INVALID/);
  const malformed = { ...base(), status: "pending", requestedScopes: ["review-introductions"], expiresAt: "not-a-date" };
  assert.throws(() => step(malformed, "accept", wali, { scopes: ["review-introductions"] }), /INVALID_EXPIRES_AT/);
  assert.equal(hasWaliConsent({ status: "accepted", grantedScopes: ["unknown"] }, "unknown"), false);
});
test("tenant mismatch is rejected for every invitation transition", () => {
  assert.throws(() => step(base(), "send", { ...member, tenantId: "tenant-2" }, { scopes: ["review-introductions"] }), /TENANT_SCOPE_MISMATCH/);
  const pending = step(base(), "send", member, { scopes: ["review-introductions"] });
  assert.throws(() => step(pending, "accept", { ...wali, tenantId: "tenant-2" }, { scopes: ["review-introductions"] }), /TENANT_SCOPE_MISMATCH/);
});
test("timestamps, records and commands reject hostile accessors and coercible values", () => {
  let calls = 0;
  const hostile = Object.defineProperty({}, "toString", { enumerable: true, get() { calls += 1; return () => { calls += 1; return now; }; } });
  assert.throws(() => step(base(), "send", member, { scopes: ["review-introductions"] }, hostile), /INVALID_NOW/);
  assert.throws(() => transitionWaliInvitation(base(), { type: "send", scopes: ["review-introductions"] }, member, { now: new String(now) }), /INVALID_NOW/);
  const record = base();
  Object.defineProperty(record, "status", { enumerable: true, get() { calls += 1; return "draft"; } });
  assert.throws(() => step(record, "send", member, { scopes: ["review-introductions"] }), /ACCESSOR_WALI_INVITATION_REJECTED/);
  const command = Object.defineProperty({ scopes: ["review-introductions"] }, "type", { enumerable: true, get() { calls += 1; return "send"; } });
  assert.throws(() => transitionWaliInvitation(base(), command, member, { now }), /ACCESSOR_WALI_INVITATION_COMMAND_REJECTED/);
  assert.equal(calls, 0);
});
test("scope arrays reject sparse arrays and accessor-backed elements", () => {
  const sparse = ["review-introductions"];
  sparse.length = 2;
  assert.throws(() => step(base(), "send", member, { scopes: sparse }), /INVALID_WALI_CONSENT_SCOPES/);
  const accessor = ["review-introductions"];
  Object.defineProperty(accessor, "0", { enumerable: true, get() { throw new Error("getter must not run"); } });
  assert.throws(() => step(base(), "send", member, { scopes: accessor }), /INVALID_WALI_CONSENT_SCOPES/);
});
test("accepted Wali consent expires at its invitation deadline and missing expiry fails closed", () => {
  const accepted = { status: "accepted", expiresAt: future, grantedScopes: ["review-introductions"] };
  assert.equal(hasWaliConsent(accepted, "review-introductions", now), true);
  assert.equal(hasWaliConsent(accepted, "review-introductions", "2026-12-26T00:00:00.000Z"), false);
  assert.equal(hasWaliConsent({ ...accepted, expiresAt: "invalid" }, "review-introductions", now), false);
  assert.equal(hasWaliConsent({ status: "accepted", grantedScopes: ["review-introductions"] }, "review-introductions", now), false);
});

test("consent query fails closed for malformed, accessor-backed and sparse grant records", () => {
  assert.equal(hasWaliConsent({ status: "accepted", expiresAt: future, grantedScopes: ["review-introductions"] }, "review-introductions", now), true);
  const accessor = Object.defineProperty({ status: "accepted" }, "grantedScopes", { enumerable: true, get() { throw new Error("getter must not run"); } });
  assert.equal(hasWaliConsent(accessor, "review-introductions", now), false);
  const sparse = ["review-introductions"];
  sparse.length = 2;
  assert.equal(hasWaliConsent({ status: "accepted", expiresAt: future, grantedScopes: sparse }, "review-introductions", now), false);
});

test("consent lifecycle accepts only canonical UTC timestamps", () => {
  for (const invalid of [
    "2026-02-30T12:00:00.000Z",
    "2026-12-25T12:00:00Z",
    "2026-12-25T12:00:00+00:00",
    "2026-12-25",
    "December 25, 2026",
  ]) {
    assert.throws(() => step(base(), "send", member, { scopes: ["review-introductions"] }, invalid), /INVALID_NOW/);
  }
  assert.equal(step(base(), "send", member, { scopes: ["review-introductions"] }, now).status, "pending");
  const pending = step(base(), "send", member, { scopes: ["review-introductions"] });
  const malformedExpiry = { ...pending, expiresAt: "2026-12-25T12:00:00+00:00" };
  assert.throws(() => step(malformedExpiry, "accept", wali, { scopes: ["review-introductions"] }), /INVALID_EXPIRES_AT/);
  assert.equal(hasWaliConsent({ status: "accepted", expiresAt: "2026-12-25", grantedScopes: ["review-introductions"] }, "review-introductions", now), false);
});

test("Wali consent identity fields are bounded, trimmed and free of control characters", () => {
  for (const invalid of [" member-1", "member-1 ", "member" + String.fromCharCode(0) + "one", "x".repeat(129)]) {
    assert.throws(() => step({ ...base(), memberId: invalid }, "send",
      { ...member, id: invalid }, { scopes: ["review-introductions"] }), /INVALID_MEMBER_ID/);
  }
  for (const invalid of [" tenant-1", "tenant-1 ", "tenant" + String.fromCharCode(127) + "one", "x".repeat(129)]) {
    assert.throws(() => step(base(), "send",
      { ...member, tenantId: invalid }, { scopes: ["review-introductions"] }), /INVALID_ACTOR_TENANT_ID/);
  }
});


test("Wali consent transitions require explicit caller time and snapshot trust-boundary inputs", () => {
  const invitation = { id: "wali-1", tenantId: "tenant-1", memberId: "member-a", inviteeId: "member-b", status: "draft", expiresAt: "2027-01-01T00:00:00.000Z" };
  const actor = { id: "member-a", tenantId: "tenant-1" };
  assert.throws(() => transitionWaliInvitation(invitation, { type: "send", scopes: ["review-introductions"] }, actor), /WALI_CONSENT_NOW_REQUIRED/);
  assert.equal(hasWaliConsent({ status: "accepted", expiresAt: "2027-01-01T00:00:00.000Z", grantedScopes: ["review-introductions"] }, "review-introductions"), false);
  let calls = 0;
  const hostileContext = Object.defineProperty({}, "now", { enumerable: true, get() { calls += 1; return "2026-12-20T12:00:00.000Z"; } });
  assert.throws(() => transitionWaliInvitation(invitation, { type: "send", scopes: ["review-introductions"] }, actor, hostileContext), /ACCESSOR_WALI_INVITATION_CONTEXT_REJECTED/);
  assert.equal(calls, 0);
});
