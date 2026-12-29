import { evaluateMacSecretApprovalEvidence } from "./macSecretApprovalEvidencePolicy.mjs";
import { evaluateMacSecretReferenceUse } from "./macSecretReferenceAccessPolicy.mjs";

/**
 * Compose the two independent MAC secret gates so a caller cannot mistake
 * an active vault reference for an approved injection. This remains a pure
 * authorization decision: no vault resolution, nonce consumption, provider
 * call or secret material access occurs here.
 */
export function evaluateMacApprovedSecretInjection(input) {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      Object.getPrototypeOf(input) !== Object.prototype ||
      Reflect.ownKeys(input).length !== 3 ||
      !Reflect.ownKeys(input).every(key => ["reference", "approval", "nowSeconds"].includes(key)) ||
      !Object.hasOwn(input, "reference") || !Object.hasOwn(input, "approval") ||
      !Object.hasOwn(input, "nowSeconds") ||
      !Number.isSafeInteger(input.nowSeconds) || input.nowSeconds < 0) {
    throw new TypeError("MAC_SECRET_INJECTION_INPUT_INVALID");
  }
  const reference = evaluateMacSecretReferenceUse(input.reference);
  if (reference.decision !== "allow_scoped_injection") {
    return Object.freeze({
      decision: "deny", reason: reference.reason,
      secretMaterialReturned: false, secretReadPerformed: false, remoteActionPerformed: false,
    });
  }
  const approval = evaluateMacSecretApprovalEvidence({
    tenantId: reference.tenantId,
    providerKey: reference.providerKey,
    secretRefId: reference.secretRefId,
    secretVersion: reference.secretVersion,
    purpose: reference.purpose,
    deploymentId: reference.deploymentId,
    workloadId: reference.workloadId,
    nowSeconds: input.nowSeconds,
    approval: input.approval,
  });
  if (approval.decision !== "allow_scoped_injection") {
    return Object.freeze({
      decision: "deny", reason: approval.reason,
      evidenceRef: approval.evidenceRef,
      secretMaterialReturned: false, secretReadPerformed: false, remoteActionPerformed: false,
    });
  }
  if (approval.evidenceRef !== reference.approvalEvidenceRef) {
    return Object.freeze({
      decision: "deny", reason: "approval_reference_mismatch",
      secretMaterialReturned: false, secretReadPerformed: false, remoteActionPerformed: false,
    });
  }
  return Object.freeze({
    decision: "allow_scoped_injection",
    tenantId: reference.tenantId,
    providerKey: reference.providerKey,
    secretRefId: reference.secretRefId,
    secretVersion: reference.secretVersion,
    purpose: reference.purpose,
    deploymentId: reference.deploymentId,
    workloadId: reference.workloadId,
    approvalEvidenceRef: approval.evidenceRef,
    nonceRef: approval.nonceRef,
    approverCount: approval.approverCount,
    nonceConsumptionRequired: true,
    revocationLookupRequired: true,
    atomicOneTimeUseRequired: true,
    auditReceiptRequired: true,
    secretMaterialReturned: false,
    secretReadPerformed: false,
    remoteActionPerformed: false,
  });
}
