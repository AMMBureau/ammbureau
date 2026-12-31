import { evaluateMacApprovedSecretInjection } from "./macApprovedSecretInjectionPolicy.mjs";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";

const ID = /^[a-z][a-z0-9-]{1,63}$/;
const REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,191}$/;
const PURPOSES = new Set(["deployment-injection", "provider-authentication", "webhook-signing", "database-connection"]);
const INPUT_KEYS = [
  "tenantScope", "providerKey", "secretRefId", "secretVersion", "purpose",
  "deploymentId", "workloadId", "approvalEvidenceRef", "nowSeconds",
];
const DEPENDENCY_KEYS = [
  "connection", "runWithTenant", "AuditLog", "NotificationOutbox",
  "loadSecretReference", "loadApprovalEvidence", "isApprovalRevoked",
  "consumeApprovalNonce", "resolveSecretForInjection", "injectSecretToProvider",
  "recordInjectionReceipt",
];

function snapshot(value, allowed, required, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string" || !allowed.includes(key)) ||
        required.some(key => !keys.includes(key))) throw new Error();
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      output[key] = descriptor.value;
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}
function safeResult(status, values = {}) {
  return Object.freeze({ status, ...values, secretMaterialReturned: false });
}
function receiptSnapshot(value, ticket) {
  const receipt = snapshot(value, [
    "providerReceiptId", "deploymentId", "workloadId", "status", "completedAtSeconds",
  ], ["providerReceiptId", "deploymentId", "workloadId", "status", "completedAtSeconds"],
  "MAC_SECRET_PROVIDER_RECEIPT_INVALID");
  if (typeof receipt.providerReceiptId !== "string" || !REF.test(receipt.providerReceiptId) ||
      receipt.deploymentId !== ticket.deploymentId ||
      receipt.workloadId !== ticket.workloadId ||
      receipt.status !== "injected" ||
      !Number.isSafeInteger(receipt.completedAtSeconds) ||
      receipt.completedAtSeconds < ticket.nowSeconds) {
    throw new TypeError("MAC_SECRET_PROVIDER_RECEIPT_INVALID");
  }
  return Object.freeze(receipt);
}
function approvalSnapshot(value) {
  if (!value || typeof value !== "object") throw new TypeError("MAC_SECRET_APPROVAL_RECORD_INVALID");
  return {
    evidenceRef: value.evidenceRef,
    state: value.state,
    tenantId: String(value.tenantId),
    providerKey: value.providerKey,
    secretRefId: value.secretRefId,
    secretVersion: value.secretVersion,
    purpose: value.purpose,
    deploymentId: value.deploymentId,
    workloadId: value.workloadId,
    approverIds: Array.from(value.approverIds ?? []),
    issuedAtSeconds: value.issuedAtSeconds,
    expiresAtSeconds: value.expiresAtSeconds,
    revokedAtSeconds: value.revokedAtSeconds ?? null,
    nonceRef: value.nonceRef,
  };
}

/**
 * Execute an approved, one-time, deployment/workload-bound secret injection.
 * The authorization/nonce transaction commits before the external vault and
 * provider calls. A second transaction records the outcome. The raw value is
 * passed only from the scoped vault resolver to the provider adapter and is
 * never returned, persisted or included in audit metadata.
 */
export async function injectApprovedMacSecret(input, dependencies) {
  const args = snapshot(input, INPUT_KEYS, INPUT_KEYS, "MAC_SECRET_INJECTION_SERVICE_INPUT_INVALID");
  const deps = snapshot(dependencies, DEPENDENCY_KEYS, DEPENDENCY_KEYS, "MAC_SECRET_INJECTION_SERVICE_DEPENDENCIES_INVALID");
  if (typeof args.providerKey !== "string" || !ID.test(args.providerKey) ||
      typeof args.secretRefId !== "string" || !REF.test(args.secretRefId) ||
      !Number.isSafeInteger(args.secretVersion) || args.secretVersion < 1 ||
      !PURPOSES.has(args.purpose) ||
      typeof args.deploymentId !== "string" || !REF.test(args.deploymentId) ||
      typeof args.workloadId !== "string" || !ID.test(args.workloadId) ||
      typeof args.approvalEvidenceRef !== "string" || !REF.test(args.approvalEvidenceRef) ||
      !Number.isSafeInteger(args.nowSeconds) || args.nowSeconds < 0 ||
      DEPENDENCY_KEYS.slice(4).some(key => typeof deps[key] !== "function")) {
    throw new TypeError("MAC_SECRET_INJECTION_SERVICE_ARGUMENTS_INVALID");
  }

  const authorization = await commitTenantMutation({
    tenantScope: args.tenantScope,
    actorType: "application",
    action: "mac.secret.injection.authorize",
    targetType: "MacSecretReference",
    targetId: args.secretRefId,
    metadata: {
      providerKey: args.providerKey,
      referenceVersion: args.secretVersion,
      purpose: args.purpose,
      deploymentId: args.deploymentId,
      workloadId: args.workloadId,
      approvalEvidenceRef: args.approvalEvidenceRef,
      operation: "scoped_injection_authorization_attempt",
    },
    notifications: [],
    mutate: async ({ session, tenantId }) => {
      const referenceRecord = await deps.loadSecretReference({
        session, tenantId, providerKey: args.providerKey,
        referenceId: args.secretRefId, version: args.secretVersion,
      });
      if (!referenceRecord) return { decision: "deny", reasonCode: "secret_reference_not_found" };
      if (String(referenceRecord.tenantId) !== tenantId ||
          referenceRecord.providerKey !== args.providerKey ||
          referenceRecord.secretRefId !== args.secretRefId ||
          referenceRecord.secretVersion !== args.secretVersion ||
          referenceRecord.purpose !== args.purpose ||
          referenceRecord.approvalEvidenceRef !== args.approvalEvidenceRef) {
        return { decision: "deny", reasonCode: "secret_reference_binding_mismatch" };
      }

      const approvalRecord = await deps.loadApprovalEvidence({
        session, tenantId, evidenceRef: args.approvalEvidenceRef,
      });
      if (!approvalRecord) return { decision: "deny", reasonCode: "approval_evidence_not_found" };
      const approval = approvalSnapshot(approvalRecord);
      const reference = {
        tenantId,
        providerKey: referenceRecord.providerKey,
        secretRefId: referenceRecord.secretRefId,
        secretVersion: referenceRecord.secretVersion,
        secretState: referenceRecord.secretState,
        purpose: referenceRecord.purpose,
        requestedPurpose: args.purpose,
        nowSeconds: args.nowSeconds,
        expiresAtSeconds: referenceRecord.expiresAtSeconds,
        deploymentId: args.deploymentId,
        workloadId: args.workloadId,
        approvalEvidenceRef: referenceRecord.approvalEvidenceRef,
      };
      const decision = evaluateMacApprovedSecretInjection({
        reference, approval, nowSeconds: args.nowSeconds,
      });
      if (decision.decision !== "allow_scoped_injection") {
        return { decision: "deny", reasonCode: decision.reason };
      }

      const revoked = await deps.isApprovalRevoked({
        session, tenantId, evidenceRef: decision.approvalEvidenceRef,
      });
      if (revoked !== false) return { decision: "deny", reasonCode: "approval_revoked_or_unverified" };

      const consumed = await deps.consumeApprovalNonce({
        session, tenantId, evidenceRef: decision.approvalEvidenceRef,
        nonceRef: decision.nonceRef, nowSeconds: args.nowSeconds,
      });
      if (consumed !== true) return { decision: "deny", reasonCode: "approval_nonce_already_consumed" };

      return {
        decision: "allow",
        ticket: Object.freeze({
          tenantId,
          providerKey: decision.providerKey,
          secretRefId: decision.secretRefId,
          secretVersion: decision.secretVersion,
          purpose: decision.purpose,
          deploymentId: decision.deploymentId,
          workloadId: decision.workloadId,
          approvalEvidenceRef: decision.approvalEvidenceRef,
          nonceRef: decision.nonceRef,
          nowSeconds: args.nowSeconds,
        }),
      };
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });

  if (authorization.decision !== "allow") {
    return safeResult("denied", { reasonCode: authorization.reasonCode });
  }
  const ticket = authorization.ticket;
  let secretValue;
  let receipt;
  let failureCode = null;
  try {
    try {
      secretValue = await deps.resolveSecretForInjection(ticket);
      if (typeof secretValue !== "string" || secretValue.length < 1 ||
          secretValue.length > 16384 || secretValue.includes("\u0000")) {
        failureCode = "vault_resolution_invalid";
      }
    } catch {
      failureCode = "vault_resolution_failed";
    }
    if (!failureCode) {
      try {
        receipt = receiptSnapshot(await deps.injectSecretToProvider({
          ticket, secretValue,
        }), ticket);
      } catch {
        failureCode = "provider_injection_failed";
      }
    }
  } finally {
    secretValue = undefined;
  }

  const outcome = failureCode
    ? Object.freeze({
        status: "failed", failureCode, deploymentId: ticket.deploymentId,
        workloadId: ticket.workloadId, completedAtSeconds: args.nowSeconds,
      })
    : Object.freeze({
        status: "injected", providerReceiptId: receipt.providerReceiptId,
        deploymentId: receipt.deploymentId, workloadId: receipt.workloadId,
        completedAtSeconds: receipt.completedAtSeconds,
      });

  try {
    await commitTenantMutation({
      tenantScope: args.tenantScope,
      actorType: "application",
      action: "mac.secret.injection.receipt",
      targetType: "MacSecretReference",
      targetId: args.secretRefId,
      metadata: {
        providerKey: args.providerKey,
        referenceVersion: args.secretVersion,
        purpose: args.purpose,
        deploymentId: args.deploymentId,
        workloadId: args.workloadId,
        approvalEvidenceRef: args.approvalEvidenceRef,
        nonceRef: ticket.nonceRef,
        outcome: outcome.status,
        failureCode: outcome.failureCode ?? null,
        providerReceiptId: outcome.providerReceiptId ?? null,
        completedAtSeconds: outcome.completedAtSeconds,
      },
      notifications: [],
      mutate: async ({ session, tenantId }) => {
        const recorded = await deps.recordInjectionReceipt({
          session, tenantId, ticket, receipt: outcome,
        });
        if (recorded !== true) throw new Error("MAC_SECRET_INJECTION_RECEIPT_NOT_RECORDED");
        return Object.freeze({ ...outcome });
      },
    }, {
      connection: deps.connection,
      runWithTenant: deps.runWithTenant,
      AuditLog: deps.AuditLog,
      NotificationOutbox: deps.NotificationOutbox,
    });
  } catch {
    throw new Error("MAC_SECRET_INJECTION_RECONCILIATION_REQUIRED");
  }

  if (failureCode) return safeResult("failed", { failureCode });
  return safeResult("injected", {
    providerReceiptId: receipt.providerReceiptId,
    deploymentId: receipt.deploymentId,
    workloadId: receipt.workloadId,
    completedAtSeconds: receipt.completedAtSeconds,
  });
}
