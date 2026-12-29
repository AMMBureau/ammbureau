import test from "node:test";
import assert from "node:assert/strict";
import { evaluateMacApprovedSecretInjection } from "./macApprovedSecretInjectionPolicy.mjs";

const approval = (overrides = {}) => ({
  evidenceRef: "approval:123", state: "approved",
  tenantId: "tenant-a", providerKey: "vercel",
  secretRefId: "vault-ref-123", secretVersion: 4,
  purpose: "deployment-injection", deploymentId: "deploy-42",
  workloadId: "production-api", approverIds: ["finance-admin-a", "security-admin-b"],
  issuedAtSeconds: 900, expiresAtSeconds: 1200, revokedAtSeconds: null,
  nonceRef: "nonce:once:1", ...overrides,
});
const reference = (overrides = {}) => ({
  tenantId: "tenant-a", providerKey: "vercel", secretRefId: "vault-ref-123",
  secretVersion: 4, secretState: "active", purpose: "deployment-injection",
  requestedPurpose: "deployment-injection", nowSeconds: 1000, expiresAtSeconds: 1100,
  deploymentId: "deploy-42", workloadId: "production-api",
  approvalEvidenceRef: "approval:123", ...overrides,
});
const evaluate = (overrides = {}) => evaluateMacApprovedSecretInjection({
  reference: reference(), approval: approval(), nowSeconds: 1000, ...overrides,
});

test("requires both active pinned secret reference and exact dual-approved evidence", () => {
  const result = evaluate();
  assert.equal(result.decision, "allow_scoped_injection");
  assert.equal(result.approvalEvidenceRef, "approval:123");
  assert.equal(result.nonceConsumptionRequired, true);
  assert.equal(result.revocationLookupRequired, true);
  assert.equal(result.atomicOneTimeUseRequired, true);
  assert.equal(result.auditReceiptRequired, true);
  assert.equal(result.secretMaterialReturned, false);
  assert.equal(result.secretReadPerformed, false);
  assert.equal(result.remoteActionPerformed, false);
  assert.equal(Object.hasOwn(result, "secretValue"), false);
});

test("denies even valid secret references when approval is missing, expired, revoked or mismatched", () => {
  assert.equal(evaluate({ approval: approval({ state: "pending" }) }).reason, "approval_not_active");
  assert.equal(evaluate({ approval: approval({ expiresAtSeconds: 1000 }) }).reason, "approval_expired");
  assert.equal(evaluate({ approval: approval({ revokedAtSeconds: 950 }) }).reason, "approval_revoked");
  assert.equal(evaluate({ approval: approval({ workloadId: "other-workload" }) }).reason,
    "approval_binding_mismatch");
  assert.equal(evaluate({ approval: approval({ evidenceRef: "approval:other" }) }).decision, "deny");
});

test("denies revoked, expired or purpose-substituted secret references before approval", () => {
  assert.equal(evaluate({ reference: reference({ secretState: "revoked" }) }).reason,
    "secret_reference_not_active");
  assert.equal(evaluate({ reference: reference({ expiresAtSeconds: 1000 }) }).reason,
    "secret_reference_expired");
  assert.throws(() => evaluate({ reference: reference({
    purpose: "provider-authentication", requestedPurpose: "deployment-injection",
  }) }), /MAC_SECRET_USE_INPUT_INVALID/);
});

test("rejects malformed outer input without accepting extra authorization fields", () => {
  assert.throws(() => evaluateMacApprovedSecretInjection({
    reference: reference(), approval: approval(), nowSeconds: 1000, bypass: true,
  }), /MAC_SECRET_INJECTION_INPUT_INVALID/);
  let reads = 0;
  const hostile = { reference: reference(), approval: approval(), nowSeconds: 1000 };
  Object.defineProperty(hostile, "approval", {
    enumerable: true, get() { reads += 1; return approval(); },
  });
  assert.throws(() => evaluateMacApprovedSecretInjection(hostile), /MAC_SECRET_INJECTION_INPUT_INVALID/);
  assert.equal(reads, 0);
});
