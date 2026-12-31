import test from "node:test";
import assert from "node:assert/strict";
import { evaluateMacSecretReferenceUse, getMacSecretReferencePolicy } from "./macSecretReferenceAccessPolicy.mjs";

const input = (overrides = {}) => ({
  tenantId: "tenant-a",
  providerKey: "vercel",
  secretRefId: "vault-ref-123",
  secretVersion: 4,
  secretState: "active",
  purpose: "deployment-injection",
  requestedPurpose: "deployment-injection",
  nowSeconds: 1000,
  expiresAtSeconds: 1100,
  deploymentId: "deploy-42",
  workloadId: "production-api",
  approvalEvidenceRef: "approval-77",
  ...overrides,
});

test("allows only an active, pinned, approved and unexpired reference for scoped injection", () => {
  const result = evaluateMacSecretReferenceUse(input());
  assert.equal(result.decision, "allow_scoped_injection");
  assert.equal(result.secretRefId, "vault-ref-123");
  assert.equal(result.secretVersion, 4);
  assert.equal(result.oneTimeUseRequired, true);
  assert.equal(result.workloadBindingRequired, true);
  assert.equal(result.auditReceiptRequired, true);
  assert.equal(result.secretMaterialReturned, false);
  assert.equal(result.secretReadPerformed, false);
  assert.equal(result.remoteActionPerformed, false);
  assert.equal(Object.hasOwn(result, "secretValue"), false);
});

test("denies revoked, pending or expired references and purpose substitution", () => {
  assert.equal(evaluateMacSecretReferenceUse(input({ secretState: "revoked" })).decision, "deny");
  assert.equal(evaluateMacSecretReferenceUse(input({ secretState: "rotation-pending" })).decision, "deny");
  assert.equal(evaluateMacSecretReferenceUse(input({ expiresAtSeconds: 1000 })).reason, "secret_reference_expired");
  assert.throws(() => evaluateMacSecretReferenceUse(input({
    purpose: "provider-authentication",
    requestedPurpose: "deployment-injection",
  })), /INPUT_INVALID/);
});

test("rejects malformed identity, version, unknown fields and accessors without reading them", () => {
  assert.throws(() => evaluateMacSecretReferenceUse(input({ tenantId: "../other" })), /INPUT_INVALID/);
  assert.throws(() => evaluateMacSecretReferenceUse(input({ secretVersion: 0 })), /INPUT_INVALID/);
  assert.throws(() => evaluateMacSecretReferenceUse(input({ secretValue: "never-accept" })), /INPUT_INVALID/);
  const hostile = input();
  let reads = 0;
  Object.defineProperty(hostile, "secretRefId", {
    enumerable: true, get() { reads += 1; return "vault-ref-123"; },
  });
  assert.throws(() => evaluateMacSecretReferenceUse(hostile), /INPUT_INVALID/);
  assert.equal(reads, 0);
});

test("policy forbids model reads, exports, raw persistence and logging", () => {
  const policy = getMacSecretReferencePolicy();
  assert.equal(policy.rawSecretPersistenceAllowed, false);
  assert.equal(policy.rawSecretLoggingAllowed, false);
  assert.equal(policy.secretExportAllowed, false);
  assert.equal(policy.modelSecretReadAllowed, false);
  assert.equal(policy.providerInjectionMustBeOneTime, true);
});

test("accepts canonical MongoDB ObjectId tenant identifiers for runtime composition", () => {
  const tenantId = "111111111111111111111111";
  const result = evaluateMacSecretReferenceUse(input({ tenantId }));
  assert.equal(result.decision, "allow_scoped_injection");
  assert.equal(result.tenantId, tenantId);
});
