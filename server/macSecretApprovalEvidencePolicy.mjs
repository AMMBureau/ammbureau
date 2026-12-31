const ID = /^[a-z][a-z0-9-]{1,63}$/;
const TENANT_ID = /^(?:[a-f0-9]{24}|[a-z][a-z0-9-]{1,63})$/i;
const REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,191}$/;
const PURPOSES = new Set(["deployment-injection", "provider-authentication", "webhook-signing", "database-connection"]);

function snapshot(value, allowed, required, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some(k => typeof k !== "string" || !allowed.includes(k)) || required.some(k => !keys.includes(k))) throw new Error();
    const out = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      out[key] = descriptor.value;
    }
    return out;
  } catch {
    throw new TypeError(code);
  }
}

function approverIds(value) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new Error();
    const length = Object.getOwnPropertyDescriptor(value, "length")?.value;
    if (!Number.isSafeInteger(length) || length < 2 || length > 8) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1) throw new Error();
    const result = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable ||
          typeof descriptor.value !== "string" || !ID.test(descriptor.value)) throw new Error();
      result.push(descriptor.value);
    }
    return result;
  } catch {
    throw new TypeError("MAC_APPROVAL_EVIDENCE_INVALID");
  }
}

/**
 * Verify a trusted, already-authenticated approval evidence snapshot before
 * MAC may consider a secret-reference use. This is a pure policy: the caller
 * must authenticate the evidence source, check revocation against durable
 * storage, and atomically consume its nonce before injection.
 */
export function evaluateMacSecretApprovalEvidence(input) {
  const args = snapshot(input, [
    "tenantId", "providerKey", "secretRefId", "secretVersion", "purpose",
    "deploymentId", "workloadId", "nowSeconds", "approval",
  ], [
    "tenantId", "providerKey", "secretRefId", "secretVersion", "purpose",
    "deploymentId", "workloadId", "nowSeconds", "approval",
  ], "MAC_APPROVAL_CHECK_INPUT_INVALID");
  if (typeof args.tenantId !== "string" || !TENANT_ID.test(args.tenantId) ||
      typeof args.providerKey !== "string" || !ID.test(args.providerKey) ||
      typeof args.secretRefId !== "string" || !REF.test(args.secretRefId) ||
      !Number.isSafeInteger(args.secretVersion) || args.secretVersion < 1 ||
      !PURPOSES.has(args.purpose) ||
      typeof args.deploymentId !== "string" || !REF.test(args.deploymentId) ||
      typeof args.workloadId !== "string" || !ID.test(args.workloadId) ||
      !Number.isSafeInteger(args.nowSeconds) || args.nowSeconds < 0) {
    throw new TypeError("MAC_APPROVAL_CHECK_INPUT_INVALID");
  }
  const approval = snapshot(args.approval, [
    "evidenceRef", "state", "tenantId", "providerKey", "secretRefId",
    "secretVersion", "purpose", "deploymentId", "workloadId", "approverIds",
    "issuedAtSeconds", "expiresAtSeconds", "revokedAtSeconds", "nonceRef",
  ], [
    "evidenceRef", "state", "tenantId", "providerKey", "secretRefId",
    "secretVersion", "purpose", "deploymentId", "workloadId", "approverIds",
    "issuedAtSeconds", "expiresAtSeconds", "revokedAtSeconds", "nonceRef",
  ], "MAC_APPROVAL_EVIDENCE_INVALID");
  if (typeof approval.evidenceRef !== "string" || !REF.test(approval.evidenceRef) ||
      !["approved", "pending", "rejected", "revoked"].includes(approval.state) ||
      typeof approval.tenantId !== "string" || !TENANT_ID.test(approval.tenantId) ||
      typeof approval.providerKey !== "string" || !ID.test(approval.providerKey) ||
      typeof approval.secretRefId !== "string" || !REF.test(approval.secretRefId) ||
      !Number.isSafeInteger(approval.secretVersion) || approval.secretVersion < 1 ||
      !PURPOSES.has(approval.purpose) ||
      typeof approval.deploymentId !== "string" || !REF.test(approval.deploymentId) ||
      typeof approval.workloadId !== "string" || !ID.test(approval.workloadId) ||
      !Number.isSafeInteger(approval.issuedAtSeconds) || approval.issuedAtSeconds < 0 ||
      !Number.isSafeInteger(approval.expiresAtSeconds) || approval.expiresAtSeconds <= approval.issuedAtSeconds ||
      (approval.revokedAtSeconds !== null &&
        (!Number.isSafeInteger(approval.revokedAtSeconds) || approval.revokedAtSeconds < approval.issuedAtSeconds)) ||
      typeof approval.nonceRef !== "string" || !REF.test(approval.nonceRef)) {
    throw new TypeError("MAC_APPROVAL_EVIDENCE_INVALID");
  }
  const approvers = new Set(approverIds(approval.approverIds));
  const reject = reason => Object.freeze({
    decision: "deny", reason, evidenceRef: approval.evidenceRef,
    secretMaterialReturned: false, secretReadPerformed: false, remoteActionPerformed: false,
  });
  if (approvers.size < 2) return reject("independent_dual_approval_missing");
  if (approval.state !== "approved") return reject("approval_not_active");
  if (approval.revokedAtSeconds !== null) return reject("approval_revoked");
  if (approval.expiresAtSeconds <= args.nowSeconds) return reject("approval_expired");
  if (approval.issuedAtSeconds > args.nowSeconds) return reject("approval_not_yet_valid");
  for (const field of ["tenantId", "providerKey", "secretRefId", "secretVersion", "purpose", "deploymentId", "workloadId"]) {
    if (approval[field] !== args[field]) return reject("approval_binding_mismatch");
  }
  return Object.freeze({
    decision: "allow_scoped_injection",
    evidenceRef: approval.evidenceRef,
    nonceRef: approval.nonceRef,
    approverCount: approvers.size,
    nonceConsumptionRequired: true,
    revocationLookupRequired: true,
    atomicOneTimeUseRequired: true,
    secretMaterialReturned: false,
    secretReadPerformed: false,
    remoteActionPerformed: false,
  });
}
