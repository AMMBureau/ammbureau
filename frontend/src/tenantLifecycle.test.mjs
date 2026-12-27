import test from "node:test";
import assert from "node:assert/strict";
import { isTenantOperational, transitionTenant } from "./tenantLifecycle.mjs";

const now = "2026-12-20T12:00:00.000Z";
const admin = { id: "platform-admin-1", role: "platform-admin" };
const system = { id: "system-1", role: "system" };
const readiness = { ownerAssigned: true, policyConfigured: true, domainVerified: true, backupConfigured: true, tenantIsolationVerified: true };
const context = { now, auditEventId: "audit-1" };
const base = () => ({ id: "tenant-1", status: "provisioning" });
const step = (record, type, actor, command = {}, extra = {}) => transitionTenant(record, { type, ...command }, actor, { ...context, ...extra, auditEventId: extra.auditEventId ?? context.auditEventId });

test("tenant activates only after all provisioning and isolation gates pass", () => {
  assert.throws(() => step(base(), "activate", admin), /TENANT_READINESS_MISSING:ownerAssigned/);
  const active = step(base(), "activate", admin, {}, { readiness });
  assert.equal(active.status, "active");
  assert.equal(isTenantOperational(active.status), true);
});

test("only platform roles can suspend and reinstatement requires remediation evidence", () => {
  const active = { ...base(), status: "active" };
  assert.throws(() => step(active, "suspend", { id: "member-1", role: "member" }, { reasonCode: "RISK" }), /PLATFORM_ROLE_REQUIRED/);
  const suspended = step(active, "suspend", admin, { reasonCode: "SECURITY_REVIEW" });
  assert.equal(suspended.status, "suspended");
  assert.throws(() => step(suspended, "reinstate", admin), /INVALID_REMEDIATION_EVIDENCE_ID/);
  assert.equal(step(suspended, "reinstate", admin, { remediationEvidenceId: "evidence-1" }).status, "active");
});

test("offboarding requires approval, member export and retention resolution", () => {
  const active = { ...base(), status: "active" };
  assert.throws(() => step(active, "begin-offboarding", admin, { approvalId: "approval-1" }), /TENANT_OFFBOARDING_GATES_INCOMPLETE/);
  const offboarding = step(active, "begin-offboarding", admin, { approvalId: "approval-1" }, { memberExportVerified: true, retentionPolicyResolved: true });
  assert.equal(offboarding.status, "offboarding");
});

test("tenant deletion requires system actor, verified backup purge and no legal hold", () => {
  const offboarding = { ...base(), status: "offboarding" };
  assert.throws(() => step(offboarding, "complete-deletion", admin, { deletionReceiptId: "receipt-1" }, { backupsPurged: true }), /TENANT_DELETION_NOT_ALLOWED/);
  assert.throws(() => step(offboarding, "complete-deletion", system, { deletionReceiptId: "receipt-1" }, { backupsPurged: true }), /TENANT_DELETION_GATES_INCOMPLETE/);
  assert.throws(() => step(offboarding, "complete-deletion", system, { deletionReceiptId: "receipt-1" }, { backupsPurged: true, legalHoldActive: true }), /TENANT_DELETION_GATES_INCOMPLETE/);
  const deleted = step(offboarding, "complete-deletion", system, { deletionReceiptId: "receipt-1" }, { backupsPurged: true, legalHoldActive: false });
  assert.equal(deleted.status, "deleted");
  assert.equal(isTenantOperational(deleted.status), false);
});

test("all tenant transitions require an audit event and unknown states fail closed", () => {
  assert.throws(() => transitionTenant(base(), { type: "activate" }, admin, { readiness }), /INVALID_AUDIT_EVENT_ID/);
  assert.throws(() => step({ ...base(), status: "deleted" }, "suspend", admin, { reasonCode: "RISK" }), /TENANT_SUSPENSION_NOT_ALLOWED/);
  assert.throws(() => step(base(), "unknown", admin), /UNKNOWN_TENANT_COMMAND/);
});


test("tenant lifecycle rejects inherited and accessor-backed decision records before reading them", () => {
  let getterCalls = 0;
  const inheritedActor = Object.assign(Object.create({ role: "platform-admin" }), { id: "platform-admin-1" });
  assert.throws(() => transitionTenant(base(), { type: "activate" }, inheritedActor, { ...context, readiness }), /INVALID_TENANT_ACTOR_RECORD/);
  const accessorCommand = Object.defineProperty({}, "type", { enumerable: true, get() { getterCalls += 1; return "activate"; } });
  assert.throws(() => transitionTenant(base(), accessorCommand, admin, { ...context, readiness }), /ACCESSOR_TENANT_COMMAND_REJECTED/);
  const accessorContext = Object.defineProperty({ ...context }, "now", { enumerable: true, get() { getterCalls += 1; return now; } });
  assert.throws(() => transitionTenant(base(), { type: "activate" }, admin, accessorContext), /ACCESSOR_TENANT_CONTEXT_REJECTED/);
  const accessorReadiness = Object.defineProperty({ ...readiness }, "tenantIsolationVerified", { enumerable: true, get() { getterCalls += 1; return true; } });
  assert.throws(() => transitionTenant(base(), { type: "activate" }, admin, { ...context, readiness: accessorReadiness }), /ACCESSOR_TENANT_READINESS_REJECTED/);
  assert.equal(getterCalls, 0);
});


test("tenant lifecycle requires canonical UTC timestamps for every transition", () => {
  for (const invalidNow of [
    "2026-12-20T12:00:00Z",
    "2026-12-20T12:00:00+00:00",
    "2026-02-30T12:00:00.000Z",
    "December 20, 2026",
  ]) {
    assert.throws(() => transitionTenant(base(), { type: "activate" }, admin, {
      ...context, now: invalidNow, readiness,
    }), /INVALID_NOW/);
  }
  const active = transitionTenant(base(), { type: "activate" }, admin, {
    ...context, readiness,
  });
  assert.equal(active.activatedAt, now);
});


test("tenant lifecycle requires explicit caller time and snapshots every trust-boundary record", () => {
  assert.throws(() => transitionTenant(base(), { type: "activate" }, admin, { auditEventId: "audit-1", readiness }), /TENANT_NOW_REQUIRED/);
  let calls = 0;
  const hostileActor = Object.defineProperty({ id: "platform-admin-1", role: "platform-admin" }, "role", { enumerable: true, get() { calls += 1; return "platform-admin"; } });
  assert.throws(() => transitionTenant(base(), { type: "activate" }, hostileActor, { ...context, readiness }), /ACCESSOR_TENANT_ACTOR_REJECTED/);
  const hostileReadiness = Object.defineProperty({ ...readiness }, "tenantIsolationVerified", { enumerable: true, get() { calls += 1; return true; } });
  assert.throws(() => transitionTenant(base(), { type: "activate" }, admin, { ...context, readiness: hostileReadiness }), /ACCESSOR_TENANT_READINESS_REJECTED/);
  assert.equal(calls, 0);
});
