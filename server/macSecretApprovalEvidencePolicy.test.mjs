import test from "node:test";
import assert from "node:assert/strict";
import { evaluateMacSecretApprovalEvidence } from "./macSecretApprovalEvidencePolicy.mjs";

const approval = (overrides = {}) => ({
  evidenceRef: "approval:123", state: "approved",
  tenantId: "tenant-a", providerKey: "vercel",
  secretRefId: "vault:prod:1", secretVersion: 3,
  purpose: "deployment-injection", deploymentId: "deploy:42",
  workloadId: "frontend-build", approverIds: ["finance-admin-a", "security-admin-b"],
  issuedAtSeconds: 100, expiresAtSeconds: 500,
  revokedAtSeconds: null, nonceRef: "nonce:once:1", ...overrides,
});
const input = (overrides = {}) => ({
  tenantId: "tenant-a", providerKey: "vercel", secretRefId: "vault:prod:1",
  secretVersion: 3, purpose: "deployment-injection", deploymentId: "deploy:42",
  workloadId: "frontend-build", nowSeconds: 200, approval: approval(), ...overrides,
});

test("allows only current dual-approved evidence bound to the exact secret use", () => {
  const result = evaluateMacSecretApprovalEvidence(input());
  assert.equal(result.decision, "allow_scoped_injection");
  assert.equal(result.approverCount, 2);
  assert.equal(result.atomicOneTimeUseRequired, true);
  assert.equal(result.secretMaterialReturned, false);
  assert.equal(result.remoteActionPerformed, false);
});

test("denies pending, rejected and revoked approval states", () => {
  for (const state of ["pending", "rejected", "revoked"]) {
    assert.equal(evaluateMacSecretApprovalEvidence(input({ approval: approval({ state }) })).reason, "approval_not_active");
  }
  assert.equal(evaluateMacSecretApprovalEvidence(input({
    approval: approval({ revokedAtSeconds: 150 }),
  })).reason, "approval_revoked");
});

test("denies expired or future-dated approval evidence", () => {
  assert.equal(evaluateMacSecretApprovalEvidence(input({
    approval: approval({ expiresAtSeconds: 200 }),
  })).reason, "approval_expired");
  assert.equal(evaluateMacSecretApprovalEvidence(input({
    approval: approval({ issuedAtSeconds: 201 }),
  })).reason, "approval_not_yet_valid");
});

test("denies every tenant, provider, secret version, purpose, deployment or workload mismatch", () => {
  for (const [field, value] of [
    ["tenantId", "tenant-b"], ["providerKey", "bluehost"],
    ["secretRefId", "vault:other"], ["secretVersion", 4],
    ["purpose", "webhook-signing"], ["deploymentId", "deploy:other"],
    ["workloadId", "other-workload"],
  ]) {
    assert.equal(evaluateMacSecretApprovalEvidence(input({
      approval: approval({ [field]: value }),
    })).reason, "approval_binding_mismatch", field);
  }
});

test("requires two distinct approvers", () => {
  assert.equal(evaluateMacSecretApprovalEvidence(input({
    approval: approval({ approverIds: ["same-admin", "same-admin"] }),
  })).reason, "independent_dual_approval_missing");
});

test("rejects malformed and accessor-bearing evidence without invoking getters", () => {
  assert.throws(() => evaluateMacSecretApprovalEvidence(input({
    approval: approval({ extra: "unexpected" }),
  })), /APPROVAL_EVIDENCE_INVALID/);
  const hostile = approval();
  let reads = 0;
  Object.defineProperty(hostile, "tenantId", {
    enumerable: true, get() { reads += 1; return "tenant-a"; },
  });
  assert.throws(() => evaluateMacSecretApprovalEvidence(input({ approval: hostile })),
    /APPROVAL_EVIDENCE_INVALID/);
  assert.equal(reads, 0);
});

test("rejects accessor-bearing approver arrays without invoking getters", () => {
  const hostile = approval();
  let reads = 0;
  Object.defineProperty(hostile.approverIds, "0", {
    enumerable: true, configurable: true, get() { reads += 1; return "finance-admin-a"; },
  });
  assert.throws(() => evaluateMacSecretApprovalEvidence(input({ approval: hostile })),
    /APPROVAL_EVIDENCE_INVALID/);
  assert.equal(reads, 0);
});

test("accepts canonical MongoDB ObjectId tenant identifiers for runtime composition", () => {
  const tenantId = "111111111111111111111111";
  const result = evaluateMacSecretApprovalEvidence(input({
    tenantId,
    approval: approval({ tenantId }),
  }));
  assert.equal(result.decision, "allow_scoped_injection");
});
