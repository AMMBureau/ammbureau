import { evaluateMacSecretApprovalEvidence } from "./macSecretApprovalEvidencePolicy.mjs";
import { evaluateMacSecretReferenceUse } from "./macSecretReferenceAccessPolicy.mjs";

/**
 * Compose the two independent MAC secret gates so a caller cannot mistake
 * an active vault reference for an approved injection. This remains a pure
 * authorization decision: no vault resolution, nonce consumption, provider
 * call or secret material access occurs here.
 */
export function evaluateMacApprovedSecretInjection(input) {
  let outer;
  try {
    if (!input || typeof input !== "object" || Array.isArray(input) ||
        Object.getPrototypeOf(input) !== Object.prototype) throw new Error();
    const keys = Reflect.ownKeys(input);
    if (keys.length !== 3 || keys.some(key => !["reference", "approval", "nowSeconds"].includes(key))) throw new Error();
    outer = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(input, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      outer[key] = descriptor.value;
    }
    if (!Number.isSafeInteger(outer.nowSeconds) || outer.nowSeconds < 0) throw new Error();
  } catch {
    throw new TypeError("MAC_SECRET_INJECTION_INPUT_INVALID");
  }
  const reference = evaluateMacSecretReferenceUse(outer.reference);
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
    nowSeconds: outer.nowSeconds,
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
