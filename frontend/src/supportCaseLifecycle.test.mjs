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
