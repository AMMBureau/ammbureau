import test from "node:test";
import assert from "node:assert/strict";
import { injectApprovedMacSecret } from "./macApprovedSecretInjectionService.mjs";

const tenantId = "111111111111111111111111";
const tenantScope = Object.freeze({ tenantId, tenantSlug: "alpha" });
const providerKey = "telegram";
const secretRefId = "vault:telegram:bot-token";
const secretVersion = 3;
const purpose = "provider-authentication";
const deploymentId = "deploy:telegram:prod";
const workloadId = "telegram-bot";
const approvalEvidenceRef = "approval:telegram:1";
const nowSeconds = 1000;
const rawSecret = "synthetic-telegram-token-for-tests";

const input = (overrides = {}) => ({
  tenantScope, providerKey, secretRefId, secretVersion, purpose,
  deploymentId, workloadId, approvalEvidenceRef, nowSeconds, ...overrides,
});
const reference = (overrides = {}) => ({
  tenantId, providerKey, secretRefId, secretVersion, secretState: "active",
  purpose, expiresAtSeconds: 1200, approvalEvidenceRef, ...overrides,
});
const approval = (overrides = {}) => ({
  evidenceRef: approvalEvidenceRef, state: "approved", tenantId, providerKey,
  secretRefId, secretVersion, purpose, deploymentId, workloadId,
  approverIds: ["operations-admin", "security-admin"],
  issuedAtSeconds: 900, expiresAtSeconds: 1100, revokedAtSeconds: null,
  nonceRef: "nonce:telegram:1", ...overrides,
});

function harness({
  approvalRevoked = false,
  nonceAvailable = true,
  referenceMissing = false,
  approvalMissing = false,
  vaultFails = false,
  invalidVaultValue = false,
  providerFails = false,
  invalidProviderReceipt = false,
  receiptCommitFailure = false,
  referenceOverrides = {},
  approvalOverrides = {},
} = {}) {
  const events = [];
  const audits = [];
  const receipts = [];
  let nonceConsumed = false;
  let sessions = 0;
  const deps = {
    connection: {
      async startSession() {
        sessions += 1;
        const sessionNumber = sessions;
        const session = {
          async withTransaction(callback) {
            const auditCount = audits.length;
            const receiptCount = receipts.length;
            const nonceBefore = nonceConsumed;
            events.push(`transaction:${sessionNumber}:start`);
            try {
              const result = await callback();
              if (receiptCommitFailure && sessionNumber === 2) throw new Error("commit failed");
              events.push(`transaction:${sessionNumber}:commit`);
              return result;
            } catch (error) {
              audits.splice(auditCount);
              receipts.splice(receiptCount);
              nonceConsumed = nonceBefore;
              events.push(`transaction:${sessionNumber}:abort`);
              throw error;
            }
          },
          async endSession() { events.push(`session:${sessionNumber}:end`); },
        };
        return session;
      },
    },
    runWithTenant(scope, callback) {
      assert.equal(scope.tenantId, tenantId);
      assert.equal(scope.tenantSlug, "alpha");
      events.push("tenant:scope");
      return callback();
    },
    AuditLog: {
      async create(rows) {
        assert.equal(JSON.stringify(rows).includes(rawSecret), false);
        audits.push(...rows);
        events.push("audit");
      },
    },
    NotificationOutbox: { async create() { throw new Error("no notification expected"); } },
    async loadSecretReference(context) {
      assert.equal(context.tenantId, tenantId);
      events.push("reference:load");
      return referenceMissing ? null : reference(referenceOverrides);
    },
    async loadApprovalEvidence(context) {
      assert.equal(context.tenantId, tenantId);
      events.push("approval:load");
      return approvalMissing ? null : approval(approvalOverrides);
    },
    async isApprovalRevoked(context) {
      assert.equal(context.evidenceRef, approvalEvidenceRef);
      events.push("approval:revocation-check");
      return approvalRevoked;
    },
    async consumeApprovalNonce(context) {
      assert.equal(context.nonceRef, "nonce:telegram:1");
      events.push("nonce:consume");
      if (!nonceAvailable || nonceConsumed) return false;
      nonceConsumed = true;
      return true;
    },
    async resolveSecretForInjection(ticket) {
      assert.equal(ticket.secretRefId, secretRefId);
      events.push("vault:resolve-for-injection");
      if (vaultFails) throw new Error("vault error containing synthetic secret");
      return invalidVaultValue ? "" : rawSecret;
    },
    async injectSecretToProvider({ ticket, secretValue }) {
      assert.equal(ticket.workloadId, workloadId);
      assert.equal(secretValue, rawSecret);
      events.push("provider:inject");
      if (providerFails) throw new Error("provider error containing synthetic secret");
      const receipt = {
        providerReceiptId: "provider-receipt:123",
        deploymentId, workloadId, status: "injected",
        completedAtSeconds: nowSeconds + 1,
      };
      if (invalidProviderReceipt) receipt.secretValue = rawSecret;
      return receipt;
    },
    async recordInjectionReceipt(context) {
      assert.equal(context.tenantId, tenantId);
      assert.equal(JSON.stringify(context.receipt).includes(rawSecret), false);
      receipts.push(context.receipt);
      events.push("receipt:record");
      return true;
    },
  };
  return {
    deps, events, audits, receipts,
    get nonceConsumed() { return nonceConsumed; },
    get sessions() { return sessions; },
  };
}

test("consumes approval nonce, injects once and records only safe receipt metadata", async () => {
  const h = harness();
  const result = await injectApprovedMacSecret(input(), h.deps);
  assert.equal(result.status, "injected");
  assert.equal(result.secretMaterialReturned, false);
  assert.equal(result.providerReceiptId, "provider-receipt:123");
  assert.equal(Object.hasOwn(result, "secretValue"), false);
  assert.equal(h.nonceConsumed, true);
  assert.equal(h.receipts.length, 1);
  assert.equal(h.receipts[0].status, "injected");
  assert.equal(JSON.stringify(h.audits).includes(rawSecret), false);
  assert.ok(h.events.indexOf("nonce:consume") < h.events.indexOf("vault:resolve-for-injection"));
  assert.ok(h.events.indexOf("provider:inject") < h.events.indexOf("receipt:record"));
  assert.equal(h.sessions, 2);
});

test("denies revoked approval evidence before nonce consumption or external calls", async () => {
  const h = harness({ approvalRevoked: true });
  const result = await injectApprovedMacSecret(input(), h.deps);
  assert.equal(result.status, "denied");
  assert.equal(result.reasonCode, "approval_revoked_or_unverified");
  assert.equal(h.nonceConsumed, false);
  assert.equal(h.receipts.length, 0);
  assert.ok(!h.events.includes("vault:resolve-for-injection"));
  assert.ok(!h.events.includes("provider:inject"));
  assert.equal(h.audits.length, 1);
});

test("denies an already-consumed approval nonce before vault resolution", async () => {
  const h = harness({ nonceAvailable: false });
  const result = await injectApprovedMacSecret(input(), h.deps);
  assert.equal(result.status, "denied");
  assert.equal(result.reasonCode, "approval_nonce_already_consumed");
  assert.ok(!h.events.includes("vault:resolve-for-injection"));
  assert.equal(h.receipts.length, 0);
});

test("denies reference and approval binding failures without remote action", async () => {
  const h = harness({ referenceOverrides: { secretVersion: 4 } });
  const result = await injectApprovedMacSecret(input(), h.deps);
  assert.equal(result.status, "denied");
  assert.equal(result.reasonCode, "secret_reference_binding_mismatch");
  assert.ok(!h.events.includes("provider:inject"));
});

test("records a sanitized failure when vault resolution fails or returns invalid material", async () => {
  const vaultFailure = harness({ vaultFails: true });
  const first = await injectApprovedMacSecret(input(), vaultFailure.deps);
  assert.equal(first.status, "failed");
  assert.equal(first.failureCode, "vault_resolution_failed");
  assert.equal(vaultFailure.receipts[0].status, "failed");
  assert.equal(JSON.stringify(vaultFailure.audits).includes(rawSecret), false);

  const invalid = harness({ invalidVaultValue: true });
  const second = await injectApprovedMacSecret(input(), invalid.deps);
  assert.equal(second.status, "failed");
  assert.equal(second.failureCode, "vault_resolution_invalid");
  assert.ok(!invalid.events.includes("provider:inject"));
});

test("records provider failures without leaking the raw secret or exception text", async () => {
  const h = harness({ providerFails: true });
  const result = await injectApprovedMacSecret(input(), h.deps);
  assert.equal(result.status, "failed");
  assert.equal(result.failureCode, "provider_injection_failed");
  assert.equal(JSON.stringify(h.audits).includes(rawSecret), false);
  assert.equal(JSON.stringify(h.receipts).includes(rawSecret), false);
});

test("rejects provider receipts that contain unexpected secret material", async () => {
  const h = harness({ invalidProviderReceipt: true });
  const result = await injectApprovedMacSecret(input(), h.deps);
  assert.equal(result.status, "failed");
  assert.equal(result.failureCode, "provider_injection_failed");
  assert.equal(JSON.stringify(h.receipts).includes(rawSecret), false);
});

test("requires reconciliation when external injection succeeds but receipt commit fails", async () => {
  const h = harness({ receiptCommitFailure: true });
  await assert.rejects(() => injectApprovedMacSecret(input(), h.deps), /MAC_SECRET_INJECTION_RECONCILIATION_REQUIRED/);
  assert.equal(h.nonceConsumed, true);
  assert.equal(h.receipts.length, 0);
  assert.equal(h.audits.length, 1);
  assert.ok(h.events.includes("provider:inject"));
  assert.ok(h.events.includes("transaction:2:abort"));
});

test("rejects accessor-backed input without invoking getters or opening a session", async () => {
  const h = harness();
  const bad = input();
  let reads = 0;
  Object.defineProperty(bad, "secretRefId", {
    enumerable: true, get() { reads += 1; return secretRefId; },
  });
  await assert.rejects(() => injectApprovedMacSecret(bad, h.deps), /MAC_SECRET_INJECTION_SERVICE_INPUT_INVALID/);
  assert.equal(reads, 0);
  assert.equal(h.sessions, 0);
});
