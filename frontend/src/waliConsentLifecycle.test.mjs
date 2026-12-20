import test from "node:test";
import assert from "node:assert/strict";
import { hasWaliConsent, transitionWaliInvitation } from "./waliConsentLifecycle.mjs";

const now = "2026-12-20T12:00:00.000Z";
const future = "2026-12-25T12:00:00.000Z";
const member = { id: "member-1", role: "member" };
const wali = { id: "wali-1", role: "member" };
const system = { id: "worker-1", role: "system" };
const base = () => ({ id: "wali-link-1", tenantId: "tenant-1", memberId: "member-1", inviteeId: "wali-1", status: "draft", expiresAt: future });
const step = (record, type, actor, command = {}, time = now) => transitionWaliInvitation(record, { type, ...command }, actor, { now: time });

test("member sends an invitation with explicit limited scopes; invitee accepts only requested scopes", () => {
  const pending = step(base(), "send", member, { scopes: ["review-introductions", "coordinate-meetings"] });
  assert.equal(pending.status, "pending");
  const accepted = step(pending, "accept", wali, { scopes: ["review-introductions"] });
  assert.equal(accepted.status, "accepted");
  assert.equal(hasWaliConsent(accepted, "review-introductions"), true);
  assert.equal(hasWaliConsent(accepted, "coordinate-meetings"), false);
});

test("invitee cannot accept unrequested scopes or act on another person's invitation", () => {
  const pending = step(base(), "send", member, { scopes: ["review-introductions"] });
  assert.throws(() => step(pending, "accept", wali, { scopes: ["coordinate-meetings"] }), /SCOPE_NOT_REQUESTED/);
  assert.throws(() => step(pending, "accept", { id: "stranger", role: "member" }, { scopes: ["review-introductions"] }), /INVITATION_ACCEPT_NOT_ALLOWED/);
});

test("member can revoke consent and all granted scopes are cleared", () => {
  const pending = step(base(), "send", member, { scopes: ["review-introductions"] });
  const accepted = step(pending, "accept", wali, { scopes: ["review-introductions"] });
  const revoked = step(accepted, "revoke", member);
  assert.equal(revoked.status, "revoked");
  assert.deepEqual(revoked.grantedScopes, []);
  assert.equal(hasWaliConsent(revoked, "review-introductions"), false);
});

test("invitee may decline; system may expire only after the deadline", () => {
  const pending = step(base(), "send", member, { scopes: ["receive-safety-notices"] });
  assert.equal(step(pending, "decline", wali).status, "declined");
  assert.throws(() => step(pending, "expire", system), /INVITATION_NOT_EXPIRED/);
  assert.equal(step(pending, "expire", system, {}, "2026-12-26T00:00:00.000Z").status, "expired");
});

test("invalid scopes, self-invitations and expired invitations fail closed", () => {
  assert.throws(() => step(base(), "send", member, { scopes: ["all-member-data"] }), /INVALID_CONSENT_SCOPE/);
  assert.throws(() => step({ ...base(), memberId: "same", inviteeId: "same" }, "send", { id: "same", role: "member" }, { scopes: ["review-introductions"] }), /SELF_INVITATION_NOT_ALLOWED/);
  assert.throws(() => step(base(), "send", member, { scopes: ["review-introductions"] }, "2026-12-26T00:00:00.000Z"), /INVITATION_EXPIRY_INVALID/);\n  const malformed = { ...base(), status: "pending", requestedScopes: ["review-introductions"], expiresAt: "not-a-date" };\n  assert.throws(() => step(malformed, "accept", wali, { scopes: ["review-introductions"] }), /INVITATION_EXPIRED/);\n  assert.equal(hasWaliConsent({ status: "accepted", grantedScopes: ["unknown"] }, "unknown"), false);
});
