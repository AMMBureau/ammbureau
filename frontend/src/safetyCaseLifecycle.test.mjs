import test from "node:test";
import assert from "node:assert/strict";
import { isSafetyCaseClosed, transitionSafetyCase } from "./safetyCaseLifecycle.mjs";

const now = "2026-12-20T12:00:00.000Z";
const reporter = { id: "member-a", role: "member" };
const subject = { id: "member-b", role: "member" };
const officer = { id: "staff-a", role: "safety-officer" };
const independent = { id: "reviewer-z", role: "independent-reviewer" };
const context = { now, auditEventId: "audit-1" };
const base = () => ({ id: "case-1", tenantId: "tenant-1", reporterId: "member-a", subjectId: "member-b", status: "submitted" });
const step = (record, type, actor, command = {}, extra = {}) => transitionSafetyCase(record, { type, ...command }, actor, { ...context, ...extra, auditEventId: extra.auditEventId ?? context.auditEventId });

test("report moves through triage, assignment, investigation and action with evidence references", () => {
  const triaged = step(base(), "triage", officer);
  const assigned = step(triaged, "assign", officer, { assigneeId: "staff-a" });
  const investigating = step(assigned, "investigate", officer);
  const actioned = step(investigating, "record-action", officer, { action: "temporary-restriction", evidenceIds: ["evidence-1", "evidence-2"] });
  assert.equal(actioned.status, "actioned");
  assert.deepEqual(actioned.enforcement.evidenceIds, ["evidence-1", "evidence-2"]);
  assert.equal(actioned.lastAuditEventId, "audit-1");
});

test("enforcement requires valid action and evidence references", () => {
  const investigating = { ...base(), status: "investigating", assignedTo: "staff-a" };
  assert.throws(() => step(investigating, "record-action", officer, { action: "delete-user", evidenceIds: ["e1"] }), /INVALID_ENFORCEMENT_ACTION/);
  assert.throws(() => step(investigating, "record-action", officer, { action: "warning", evidenceIds: [] }), /EVIDENCE_REFERENCES_REQUIRED/);
});

test("appeals are limited to case parties and resolved by an independent reviewer", () => {
  const actioned = { ...base(), status: "actioned", enforcement: { action: "warning", evidenceIds: ["e1"] } };
  assert.throws(() => step(actioned, "appeal", { id: "stranger", role: "member" }, { reasonCode: "DISPUTED_FACTS" }), /CASE_PARTY_REQUIRED/);
  assert.throws(() => step(base(), "triage", independent), /STAFF_ROLE_REQUIRED/);
  const appealed = step(actioned, "appeal", subject, { reasonCode: "DISPUTED_FACTS" });
  assert.equal(appealed.status, "appealed");
  assert.throws(() => step(appealed, "resolve-appeal", officer, { outcome: "reverse", reasonCode: "NEW_EVIDENCE" }), /INDEPENDENT_REVIEWER_REQUIRED/);
  const reversed = step(appealed, "resolve-appeal", independent, { outcome: "reverse", reasonCode: "NEW_EVIDENCE" });
  assert.equal(reversed.status, "closed");
  assert.equal(isSafetyCaseClosed(reversed.status), true);
});

test("assigned reviewer restriction prevents another officer changing the case", () => {
  const assigned = { ...base(), status: "triaged", assignedTo: "staff-a" };
  assert.throws(() => step(assigned, "investigate", { id: "staff-b", role: "safety-officer" }), /ASSIGNED_REVIEWER_REQUIRED/);
  assert.equal(step(assigned, "investigate", { id: "staff-c", role: "safety-admin" }).status, "investigating");
});

test("every transition requires an audit event identifier and invalid states fail closed", () => {
  assert.throws(() => transitionSafetyCase(base(), { type: "triage" }, officer, { now }), /INVALID_AUDIT_EVENT_ID/);
  assert.throws(() => step({ ...base(), status: "closed" }, "triage", officer), /INVALID_CASE_TRANSITION/);
  assert.throws(() => step(base(), "unknown", officer), /UNKNOWN_SAFETY_CASE_COMMAND/);
});


test("safety case lifecycle rejects inherited and accessor-backed inputs without invoking getters", () => {
  let calls = 0;
  const inherited = Object.assign(Object.create({ tenantId: "tenant-1" }), { id: "case-1", reporterId: "member-a", subjectId: "member-b", status: "submitted" });
  assert.throws(() => step(inherited, "triage", officer), /INVALID_SAFETY_CASE_RECORD/);
  const hostile = Object.defineProperty({ id: "case-1", tenantId: "tenant-1", reporterId: "member-a", subjectId: "member-b", status: "submitted" }, "status", { enumerable: true, get() { calls += 1; return "submitted"; } });
  assert.throws(() => step(hostile, "triage", officer), /ACCESSOR_SAFETY_CASE_REJECTED/);
  assert.equal(calls, 0);
});

test("safety case lifecycle rejects noncanonical UTC timestamps and hostile commands", () => {
  for (const value of ["2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "December 20, 2026"]) {
    assert.throws(() => transitionSafetyCase(base(), { type: "triage" }, officer, { ...context, now: value }), /INVALID_NOW/);
  }
  let calls = 0;
  const command = Object.defineProperty({ type: "triage" }, "type", { enumerable: true, get() { calls += 1; return "triage"; } });
  assert.throws(() => transitionSafetyCase(base(), command, officer, context), /ACCESSOR_SAFETY_CASE_COMMAND_REJECTED/);
  assert.equal(calls, 0);
});


test("safety case transitions require explicit caller time", () => {
  assert.throws(
    () => transitionSafetyCase(base(), { type: "triage" }, officer, { auditEventId: "audit-1" }),
    /SAFETY_CASE_NOW_REQUIRED/,
  );
  const first = step(base(), "triage", officer);
  const second = transitionSafetyCase(base(), { type: "triage" }, officer, {
    now: new Date(now).toISOString(), auditEventId: "audit-1",
  });
  assert.deepEqual(first, second);
});

test("safety case snapshots actor and context before field reads", () => {
  let calls = 0;
  const hostileActor = Object.defineProperty({ id: "staff-a", role: "safety-officer" }, "role", {
    enumerable: true, get() { calls += 1; return "safety-officer"; },
  });
  assert.throws(() => transitionSafetyCase(base(), { type: "triage" }, hostileActor, context), /ACCESSOR_SAFETY_CASE_ACTOR_REJECTED/);
  const hostileContext = Object.defineProperty({ auditEventId: "audit-1" }, "now", {
    enumerable: true, get() { calls += 1; return now; },
  });
  assert.throws(() => transitionSafetyCase(base(), { type: "triage" }, officer, hostileContext), /ACCESSOR_SAFETY_CASE_CONTEXT_REJECTED/);
  assert.equal(calls, 0);
});
