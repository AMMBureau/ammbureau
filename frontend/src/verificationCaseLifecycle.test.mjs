import test from "node:test";
import assert from "node:assert/strict";
import { transitionVerificationCase as applyVerificationTransition } from "./verificationCaseLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1" };
const member = { id: "member-1", tenantId: "tenant-1", role: "member" };
const reviewer = { id: "reviewer-1", tenantId: "tenant-1", role: "verification-reviewer" };
const independent = { id: "reviewer-2", tenantId: "tenant-1", role: "independent-reviewer" };
const base = () => ({ id: "verification-1", tenantId: "tenant-1", memberId: "member-1", verificationType: "identity", status: "submitted" });
const step = (record, type, actor, fields = {}, extra = {}) => applyVerificationTransition(record, { expectedVersion: record.version ?? 0, type, ...fields }, actor, { ...context, ...extra });
test("reviewer can request information and member can resubmit opaque evidence references", () => {
  const reviewing = step(base(), "start-review", reviewer);
  const waiting = step(reviewing, "request-information", reviewer, { reasonCode: "DOCUMENT_UNCLEAR", dueAt: "2026-12-25T12:00:00.000Z" });
  const submitted = step(waiting, "submit-information", member, { evidenceRefs: ["vault-ref-1"] });
  assert.equal(submitted.status, "submitted");
  assert.deepEqual(submitted.submittedEvidenceRefs, ["vault-ref-1"]);
});
test("approval requires assigned reviewer and evidence references", () => {
  const reviewing = step(base(), "start-review", reviewer);
  assert.throws(() => step(reviewing, "approve", { ...reviewer, id: "reviewer-2" }, { reasonCode: "MATCHED", evidenceRefs: ["vault-1"] }), /ASSIGNED_REVIEWER_REQUIRED/);
  assert.throws(() => step(reviewing, "approve", reviewer, { reasonCode: "MATCHED", evidenceRefs: [] }), /EVIDENCE_REFERENCES_REQUIRED/);
  assert.equal(step(reviewing, "approve", reviewer, { reasonCode: "MATCHED", evidenceRefs: ["vault-1"] }).status, "approved");
});
test("appeals require subject and independent reviewer distinct from original reviewer", () => {
  const reviewing = step(base(), "start-review", reviewer);
  const rejected = step(reviewing, "reject", reviewer, { reasonCode: "MISMATCH", evidenceRefs: ["vault-1"] });
  const appealed = step(rejected, "appeal", member, { reasonCode: "DOCUMENT_CORRECTED" });
  assert.throws(() => step(appealed, "resolve-appeal", reviewer, { outcome: "reverse", reasonCode: "REVIEW" }), /INDEPENDENT_REVIEWER_REQUIRED/);
  assert.throws(() => step(appealed, "resolve-appeal", { ...independent, id: "reviewer-1" }, { outcome: "reverse", reasonCode: "REVIEW" }), /ORIGINAL_REVIEWER_CANNOT_HEAR_APPEAL/);
  assert.equal(step(appealed, "resolve-appeal", independent, { outcome: "reverse", reasonCode: "NEW_EVIDENCE" }).status, "approved");
});
test("tenant, expiry and audit boundaries fail closed", () => {
  assert.throws(() => step(base(), "start-review", { ...reviewer, tenantId: "tenant-2" }), /TENANT_SCOPE_MISMATCH/);
  assert.throws(() => step({ ...base(), expiresAt: "2026-12-21T12:00:00.000Z" }, "expire", { id: "system", tenantId: "tenant-1", role: "system" }), /VERIFICATION_NOT_EXPIRED/);
  assert.equal(step({ ...base(), expiresAt: "2026-12-19T12:00:00.000Z" }, "expire", { id: "system", tenantId: "tenant-1", role: "system" }).status, "expired");
  assert.throws(() => applyVerificationTransition(base(), { type: "start-review", expectedVersion: 0 }, reviewer, { now: context.now }), /INVALID_AUDIT_EVENT_ID/);
});


test("verification lifecycle rejects inherited and accessor-backed inputs without invoking getters", () => {
  let calls = 0;
  const inherited = Object.assign(Object.create({ tenantId: "tenant-1" }), base());
  assert.throws(() => step(inherited, "start-review", reviewer), /INVALID_VERIFICATION_CASE_RECORD/);
  const hostile = Object.defineProperty(base(), "status", { enumerable: true, get() { calls += 1; return "submitted"; } });
  assert.throws(() => step(hostile, "start-review", reviewer), /ACCESSOR_VERIFICATION_CASE_REJECTED/);
  assert.equal(calls, 0);
});

test("verification lifecycle rejects hostile commands and noncanonical UTC timestamps", () => {
  let calls = 0;
  const command = Object.defineProperty({ type: "start-review" }, "type", { enumerable: true, get() { calls += 1; return "start-review"; } });
  assert.throws(() => applyVerificationTransition(base(), command, reviewer, context), /ACCESSOR_VERIFICATION_COMMAND_REJECTED/);
  assert.equal(calls, 0);
  for (const now of ["2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "December 20, 2026"]) {
    assert.throws(() => applyVerificationTransition(base(), { type: "start-review", expectedVersion: 0 }, reviewer, { ...context, now }), /INVALID_NOW/);
  }
});


test("verification case transitions require explicit caller time and detached inputs", () => {
  const record = { id: "verification-1", tenantId: "tenant-1", memberId: "member-1", verificationType: "identity", status: "submitted" };
  const actor = { id: "reviewer-1", tenantId: "tenant-1", role: "verification-reviewer" };
  assert.throws(() => applyVerificationTransition(record, { type: "start-review", expectedVersion: 0 }, actor, { auditEventId: "audit-1" }), /VERIFICATION_CASE_NOW_REQUIRED/);
  let calls = 0;
  const hostileContext = Object.defineProperty({ auditEventId: "audit-1" }, "now", { enumerable: true, get() { calls += 1; return "2026-12-20T12:00:00.000Z"; } });
  assert.throws(() => applyVerificationTransition(record, { type: "start-review", expectedVersion: 0 }, actor, hostileContext), /ACCESSOR_VERIFICATION_CONTEXT_REJECTED/);
  assert.equal(calls, 0);
});


test("verification mutations require observed versions and reject stale review writes", () => {
  const current = base();
  assert.throws(() => applyVerificationTransition(current, { type: "start-review" }, reviewer, context), /EXPECTED_VERIFICATION_VERSION_REQUIRED/);
  assert.throws(() => applyVerificationTransition(current, { type: "start-review", expectedVersion: 1 }, reviewer, context), /VERIFICATION_VERSION_CONFLICT/);
  const reviewing = step(current, "start-review", reviewer);
  assert.equal(reviewing.version, 1);
  assert.equal(current.version, undefined);
  assert.throws(() => applyVerificationTransition(reviewing, { type: "approve", expectedVersion: 0, reasonCode: "MATCHED", evidenceRefs: ["vault-1"] }, reviewer, context), /VERIFICATION_VERSION_CONFLICT/);
  const approved = step(reviewing, "approve", reviewer, { reasonCode: "MATCHED", evidenceRefs: ["vault-1"] });
  assert.equal(approved.version, 2);
});
