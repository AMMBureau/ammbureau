const ID = /^[a-z][a-z0-9-]{1,63}$/;
const TENANT_ID = /^(?:[a-f0-9]{24}|[a-z][a-z0-9-]{1,63})$/i;
const REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,191}$/;
const PURPOSES = new Set(["deployment-injection", "provider-authentication", "webhook-signing", "database-connection"]);
const STATES = new Set(["active", "rotation-pending", "revoked", "expired"]);

/** Snapshot a plain data record without invoking accessors or accepting unknown keys. */
function record(value, allowed, required, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some(k => typeof k !== "string" || !allowed.includes(k)) ||
        required.some(k => !keys.includes(k))) throw new Error();
    const out = Object.create(null);
    for (const key of keys) {
      const d = Object.getOwnPropertyDescriptor(value, key);
      if (!d || !Object.hasOwn(d, "value") || !d.enumerable) throw new Error();
      out[key] = d.value;
    }
    return out;
  } catch {
    throw new TypeError(code);
  }
}

/**
 * Authorize use of an opaque vault reference for a narrowly scoped provider task.
 * This never resolves or returns secret material and never authorizes read/export.
 */
export function evaluateMacSecretReferenceUse(input) {
  const args = record(input, [
    "tenantId", "providerKey", "secretRefId", "secretVersion",
    "secretState", "purpose", "requestedPurpose", "nowSeconds",
    "expiresAtSeconds", "deploymentId", "workloadId", "approvalEvidenceRef",
  ], [
    "tenantId", "providerKey", "secretRefId", "secretVersion",
    "secretState", "purpose", "requestedPurpose", "nowSeconds",
    "expiresAtSeconds", "deploymentId", "workloadId", "approvalEvidenceRef",
  ], "MAC_SECRET_USE_INPUT_INVALID");
  if (typeof args.tenantId !== "string" || !TENANT_ID.test(args.tenantId) ||
      typeof args.providerKey !== "string" || !ID.test(args.providerKey) ||
      typeof args.secretRefId !== "string" || !REF.test(args.secretRefId) ||
      !Number.isSafeInteger(args.secretVersion) || args.secretVersion < 1 ||
      !STATES.has(args.secretState) || !PURPOSES.has(args.purpose) ||
      args.requestedPurpose !== args.purpose ||
      !Number.isSafeInteger(args.nowSeconds) || args.nowSeconds < 0 ||
      !Number.isSafeInteger(args.expiresAtSeconds) || args.expiresAtSeconds < 1 ||
      typeof args.deploymentId !== "string" || !REF.test(args.deploymentId) ||
      typeof args.workloadId !== "string" || !ID.test(args.workloadId) ||
      typeof args.approvalEvidenceRef !== "string" || !REF.test(args.approvalEvidenceRef)) {
    throw new TypeError("MAC_SECRET_USE_INPUT_INVALID");
  }
  const reject = reason => Object.freeze({
    decision: "deny",
    reason,
    secretMaterialReturned: false,
    secretReadPerformed: false,
    remoteActionPerformed: false,
  });
  if (args.secretState !== "active") return reject("secret_reference_not_active");
  if (args.expiresAtSeconds <= args.nowSeconds) return reject("secret_reference_expired");
  return Object.freeze({
    decision: "allow_scoped_injection",
    tenantId: args.tenantId,
    providerKey: args.providerKey,
    secretRefId: args.secretRefId,
    secretVersion: args.secretVersion,
    purpose: args.purpose,
    deploymentId: args.deploymentId,
    workloadId: args.workloadId,
    approvalEvidenceRef: args.approvalEvidenceRef,
    expiresAtSeconds: args.expiresAtSeconds,
    secretMaterialReturned: false,
    secretReadPerformed: false,
    remoteActionPerformed: false,
    oneTimeUseRequired: true,
    workloadBindingRequired: true,
    auditReceiptRequired: true,
  });
}

export function getMacSecretReferencePolicy() {
  return Object.freeze({
    rawSecretPersistenceAllowed: false,
    rawSecretLoggingAllowed: false,
    secretExportAllowed: false,
    modelSecretReadAllowed: false,
    providerInjectionMustBeOneTime: true,
    tenantProviderPurposeBindingRequired: true,
    versionPinningRequired: true,
    explicitApprovalEvidenceRequired: true,
    auditReceiptRequired: true,
  });
}
