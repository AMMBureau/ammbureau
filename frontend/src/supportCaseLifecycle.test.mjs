import test from "node:test";
import assert from "node:assert/strict";
import { transitionSupportCase, isSupportCaseTerminal } from "./supportCaseLifecycle.mjs";
const context = { now: "2026-12-20T12:00:00.000Z", auditEventId: "audit-1" };
const member = { id: "member-1", tenantId: "tenant-1", role: "member" };
const agent = { id: "agent-1", tenantId: "tenant-1", role: "support-agent" };
const base = () => ({ id: "case-1", tenantId: "tenant-1", requesterId: "member-1", status: "submitted" });
const step = (record, type, actor, command = {}, extra = {}) => transitionSupportCase(record, { type, ...command }, actor, { ...context, ...extra });
test("support case triage, assignment, wait, resolution and closure", () => {
  const triaged = step(base(), "triage", agent);
  const assigned = step(triaged, "assign", agent, { assigneeId: "agent-1" }, { assigneeTenantId: "tenant-1" });
  const started = step(assigned, "start", agent);
  const waiting = step(started, "wait", agent, { waitingFor: "member", reasonCode: "MORE_INFORMATION" });
  const resumed = step(waiting, "resume", agent);
  const resolved = step(resumed, "resolve", agent, { resolutionCode: "ANSWER_PROVIDED" });
  const closed = step(resolved, "close", agent);
  assert.equal(closed.status, "closed");
  assert.equal(closed.lastAuditEventId, "audit-1");
  assert.equal(isSupportCaseTerminal(closed.status), true);
});
test("support transitions fail closed on tenant, assignment and audit violations", () => {
  assert.throws(() => step(base(), "triage", { ...agent, tenantId: "tenant-2" }), /TENANT_SCOPE_MISMATCH/);
  assert.throws(() => step({ ...base(), status: "triaged" }, "assign", agent, { assigneeId: "agent-2" }, { assigneeTenantId: "tenant-2" }), /ASSIGNEE_TENANT_MISMATCH/);
  assert.throws(() => transitionSupportCase(base(), { type: "triage" }, agent, { now: context.now }), /INVALID_AUDIT_EVENT_ID/);
  assert.throws(() => step({ ...base(), status: "closed" }, "triage", agent), /INVALID_SUPPORT_TRANSITION/);
});
test("only requester or support staff can reopen a resolved case", () => {
  const resolved = { ...base(), status: "resolved" };
  assert.throws(() => step(resolved, "reopen", { id: "outsider", tenantId: "tenant-1", role: "member" }, { reasonCode: "STILL_UNRESOLVED" }), /SUPPORT_PARTY_REQUIRED/);
  assert.equal(step(resolved, "reopen", member, { reasonCode: "STILL_UNRESOLVED" }).status, "open");
});


test("support lifecycle rejects inherited records and accessor-backed commands without invoking getters", () => {
  let calls = 0;
  const inherited = Object.assign(Object.create({ id: "case-1" }), { tenantId: "tenant-1", requesterId: "member-1", status: "submitted" });
  assert.throws(() => step(inherited, "triage", agent), /INVALID_SUPPORT_CASE_RECORD/);
  const hostile = Object.defineProperty({ type: "triage" }, "type", { enumerable: true, get() { calls += 1; return "triage"; } });
  assert.throws(() => transitionSupportCase(base(), hostile, agent, context), /ACCESSOR_SUPPORT_COMMAND_REJECTED/);
  const hostileActor = Object.defineProperty({ id: "agent-1", tenantId: "tenant-1" }, "role", { enumerable: true, get() { calls += 1; return "support-agent"; } });
  assert.throws(() => transitionSupportCase(base(), { type: "triage" }, hostileActor, context), /ACCESSOR_SUPPORT_ACTOR_REJECTED/);
  assert.equal(calls, 0);
});

test("support lifecycle rejects accessor-backed context and non-canonical timestamps", () => {
  let calls = 0;
  const hostileContext = Object.defineProperty({ auditEventId: "audit-1" }, "now", { enumerable: true, get() { calls += 1; return context.now; } });
  assert.throws(() => transitionSupportCase(base(), { type: "triage" }, agent, hostileContext), /ACCESSOR_SUPPORT_CONTEXT_REJECTED/);
  for (const now of ["2026-12-20T12:00:00Z", "2026-12-20T12:00:00+00:00", "December 20, 2026"]) {
    assert.throws(() => transitionSupportCase(base(), { type: "triage" }, agent, { ...context, now }), /INVALID_NOW/);
  }
  assert.equal(calls, 0);
});

test("support terminal predicate rejects boxed and non-string values", () => {
  assert.equal(isSupportCaseTerminal(new String("closed")), false);
  assert.equal(isSupportCaseTerminal({ toString: () => "closed" }), false);
});


test("support case transitions require explicit caller time and detached inputs", () => {
  assert.throws(() => transitionSupportCase(base(), { type: "triage" }, agent, { auditEventId: "audit-1" }), /SUPPORT_CASE_NOW_REQUIRED/);
  let calls = 0;
  const hostileContext = Object.defineProperty({ auditEventId: "audit-1" }, "now", { enumerable: true, get() { calls += 1; return context.now; } });
  assert.throws(() => transitionSupportCase(base(), { type: "triage" }, agent, hostileContext), /ACCESSOR_SUPPORT_CONTEXT_REJECTED/);
  assert.equal(calls, 0);
});
