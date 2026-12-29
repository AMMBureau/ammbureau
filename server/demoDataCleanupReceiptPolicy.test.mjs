import test from "node:test";
import assert from "node:assert/strict";
import { computeDemoCleanupPlanFingerprint } from "./demoDataCleanupInventoryPolicy.mjs";
import {
  buildDemoCleanupReceipt,
  getDemoCleanupReceiptPolicy,
} from "./demoDataCleanupReceiptPolicy.mjs";

const plannedTargets = [
  { model: "Member", recordId: "member-1", action: "delete-demo-owned" },
  { model: "AuthToken", recordId: "token-1", action: "revoke-demo-owned" },
  { model: "AuditLog", recordId: "audit-1", action: "retain-governance" },
  { model: "NotificationOutbox", recordId: "outbox-1", action: "cancel-demo-owned" },
  { model: "Tenant", recordId: "tenant-1", action: "never-delete" },
];
const outcomes = [
  { model: "Member", recordId: "member-1", action: "delete-demo-owned", status: "deleted", evidenceRef: "object-proof-1" },
  { model: "AuthToken", recordId: "token-1", action: "revoke-demo-owned", status: "revoked", evidenceRef: "revoke-proof-1" },
  { model: "AuditLog", recordId: "audit-1", action: "retain-governance", status: "retained", reasonCode: "governance-retention" },
  { model: "NotificationOutbox", recordId: "outbox-1", action: "cancel-demo-owned", status: "cancelled", evidenceRef: "cancel-proof-1" },
  { model: "Tenant", recordId: "tenant-1", action: "never-delete", status: "retained", reasonCode: "tenant-boundary" },
];
const input = (overrides = {}) => ({
  tenantId: "tenant-a",
  batchId: "batch-1",
  planFingerprint: computeDemoCleanupPlanFingerprint({ tenantId: "tenant-a", batchId: "batch-1", targets: plannedTargets }),
  idempotencyKey: "cleanup-tenant-a-batch-1",
  actorId: "operator-1",
  completedAt: "2026-12-29T20:00:00.000Z",
  plannedTargets,
  outcomes,
  ...overrides,
});

test("builds a deterministic append-only receipt covering every preview target", () => {
  const receipt = buildDemoCleanupReceipt(input());
  assert.equal(receipt.version, 1);
  assert.equal(receipt.outcomeCount, plannedTargets.length);
  assert.equal(receipt.appendOnly, true);
  assert.equal(receipt.rawPayloadsIncluded, false);
  assert.equal(receipt.secretsIncluded, false);
  assert.equal(receipt.persistenceRequired, true);
  assert.equal(receipt.uniqueIdempotencyConstraintRequired, true);
  assert.equal(receipt.mutationPerformed, false);
  assert.match(receipt.receiptHash, /^[a-f0-9]{64}$/);
  assert.equal(Object.isFrozen(receipt), true);
  assert.equal(Object.isFrozen(receipt.outcomes), true);
  assert.equal(receipt.receiptHash, buildDemoCleanupReceipt(input()).receiptHash);
});

test("rejects missing or duplicate targets, action drift and unsupported status transitions", () => {
  assert.throws(() => buildDemoCleanupReceipt(input({ outcomes: outcomes.slice(1) })), /COVERAGE_INCOMPLETE/);
  assert.throws(() => buildDemoCleanupReceipt(input({
    outcomes: [...outcomes.slice(0, 4), outcomes[0]],
  })), /TARGET_MISMATCH/);
  assert.throws(() => buildDemoCleanupReceipt(input({
    outcomes: outcomes.map(item => item.model === "Member" ? { ...item, action: "retain-governance" } : item),
  })), /TARGET_MISMATCH/);
  assert.throws(() => buildDemoCleanupReceipt(input({
    outcomes: outcomes.map(item => item.model === "Tenant" ? { ...item, status: "deleted" } : item),
  })), /STATUS_INVALID/);
});

test("requires external evidence for mutation outcomes and reasons for retained or blocked outcomes", () => {
  assert.throws(() => buildDemoCleanupReceipt(input({
    outcomes: outcomes.map(item => item.model === "Member" ? { ...item, evidenceRef: undefined } : item),
  })), /EVIDENCE_REQUIRED/);
  assert.throws(() => buildDemoCleanupReceipt(input({
    outcomes: outcomes.map(item => item.model === "AuditLog" ? { ...item, reasonCode: undefined } : item),
  })), /REASON_REQUIRED/);
  assert.throws(() => buildDemoCleanupReceipt(input({
    outcomes: outcomes.map(item => item.model === "Member" ? {
      ...item, status: "blocked", evidenceRef: undefined, reasonCode: undefined,
    } : item),
  })), /REASON_REQUIRED/);
});

test("rejects malformed identities, hashes, timestamps, unknown fields and hostile accessors", () => {
  assert.throws(() => buildDemoCleanupReceipt(input({ tenantId: "../tenant" })), /IDENTITY_INVALID/);
  assert.throws(() => buildDemoCleanupReceipt(input({ planFingerprint: "bad" })), /EVIDENCE_INVALID/);
  assert.throws(() => buildDemoCleanupReceipt(input({ completedAt: "yesterday" })), /EVIDENCE_INVALID/);
  assert.throws(() => buildDemoCleanupReceipt(input({ secret: "never" })), /INPUT_INVALID/);
  const hostile = input();
  let reads = 0;
  Object.defineProperty(hostile, "actorId", {
    enumerable: true, get() { reads += 1; return "operator-1"; },
  });
  assert.throws(() => buildDemoCleanupReceipt(hostile), /INPUT_INVALID/);
  assert.equal(reads, 0);
});

test("policy explicitly requires persistence and forbids raw payloads and secrets", () => {
  const policy = getDemoCleanupReceiptPolicy();
  assert.equal(policy.appendOnly, true);
  assert.equal(policy.rawPayloadsAllowed, false);
  assert.equal(policy.secretsAllowed, false);
  assert.equal(policy.persistenceRequired, true);
  assert.equal(policy.uniqueIdempotencyConstraintRequired, true);
});

test("rejects non-string and coercion-bearing outcome identities before key construction", () => {
  let coercions = 0;
  const hostileId = { [Symbol.toPrimitive]() { coercions += 1; return "member-1"; } };
  assert.throws(() => buildDemoCleanupReceipt(input({
    outcomes: outcomes.map(item => item.model === "Member" ? { ...item, recordId: hostileId } : item),
  })), /OUTCOME_INVALID/);
  assert.equal(coercions, 0);
  assert.throws(() => buildDemoCleanupReceipt(input({
    outcomes: outcomes.map(item => item.model === "Member" ? { ...item, model: 42 } : item),
  })), /OUTCOME_INVALID/);
});

test("receipt rejects a valid-shaped fingerprint that belongs to a different preview plan", () => {
  const differentPlanFingerprint = computeDemoCleanupPlanFingerprint({
    tenantId: "tenant-a",
    batchId: "batch-1",
    targets: [...plannedTargets, { model: "Event", recordId: "event-extra", action: "delete-demo-owned" }],
  });
  assert.match(differentPlanFingerprint, /^[a-f0-9]{64}$/);
  assert.throws(() => buildDemoCleanupReceipt(input({
    planFingerprint: differentPlanFingerprint,
  })), /PLAN_FINGERPRINT_MISMATCH/);
  assert.throws(() => buildDemoCleanupReceipt(input({
    batchId: "batch-other",
  })), /PLAN_FINGERPRINT_MISMATCH/);
});
