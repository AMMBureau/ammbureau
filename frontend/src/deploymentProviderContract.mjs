const ENVIRONMENTS = new Set(["development", "test", "staging", "preview", "production"]);
const CAPABILITIES = new Set(["deploy", "environment-sync", "custom-domain", "rollback", "backup", "restore"]);
const MAX_REFERENCE_LENGTH = 512;
const REFERENCE = /^(secret|config):\/\/[A-Za-z0-9._/-]+$/;

function requireText(value, field) {
  if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`);
}

function isCanonicalUtcTimestamp(value) {
  if (typeof value !== "string") return false;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) && new Date(parsed).toISOString() === value;
}

// Treat adapter, plan and context values as untrusted data. Reading an accessor
// can execute caller code, while inherited fields can counterfeit authority.
function assertPlainDataRecord(value, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new TypeError(code);
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new TypeError(code);
    const snapshot = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string") throw new TypeError(code);
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError(code);
      Object.defineProperty(snapshot, key, { value: descriptor.value, enumerable: true, writable: false, configurable: false });
    }
    return snapshot;
  } catch {
    throw new TypeError(code);
  }
}

function readDenseDataArray(value, code, maxLength = 64) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new TypeError(code);
    const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
    if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
        !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0 ||
        lengthDescriptor.value > maxLength) throw new TypeError(code);
    const length = lengthDescriptor.value;
    const keys = Reflect.ownKeys(value);
    const result = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new TypeError(code);
      result.push(descriptor.value);
    }
    for (const key of keys) {
      if (key === "length") continue;
      if (typeof key !== "string" || !/^(0|[1-9][0-9]*)$/.test(key) || Number(key) >= length) throw new TypeError(code);
    }
    return result;
  } catch {
    throw new TypeError(code);
  }
}

export function validateProviderAdapter(adapter) {
  adapter = assertPlainDataRecord(adapter, "INVALID_PROVIDER_ADAPTER");
  requireText(adapter.id, "provider_id");
  if (adapter.id.length > 64 || !/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(adapter.id)) throw new TypeError("INVALID_PROVIDER_ID");
  if (adapter.apiVersion !== 1) throw new Error("UNSUPPORTED_ADAPTER_API_VERSION");
  const capabilities = readDenseDataArray(adapter.capabilities, "ADAPTER_CAPABILITIES_REQUIRED", CAPABILITIES.size);
  if (capabilities.length === 0) throw new Error("ADAPTER_CAPABILITIES_REQUIRED");
  const unique = [...new Set(capabilities)];
  if (unique.length !== capabilities.length || unique.some((item) => !CAPABILITIES.has(item))) {
    throw new Error("INVALID_ADAPTER_CAPABILITIES");
  }
  if (!unique.includes("deploy")) throw new Error("DEPLOY_CAPABILITY_REQUIRED");
  return { id: adapter.id, apiVersion: 1, capabilities: unique.sort() };
}

/**
 * Build a provider-neutral deployment plan from references and explicit evidence.
 * This does not connect to a provider, retrieve secrets, deploy or prove adapter capability.
 * The caller must supply context.now so the plan is reproducible and never
 * silently embeds the wall-clock time of the machine that happened to create it.
 */
export function createDeploymentPlan(input, adapter, context = {}) {
  input = assertPlainDataRecord(input, "INVALID_DEPLOYMENT_INPUT");
  context = assertPlainDataRecord(context, "INVALID_DEPLOYMENT_CONTEXT");
  const provider = validateProviderAdapter(adapter);
  for (const field of ["id", "tenantId", "environment", "releaseVersion", "idempotencyKey"]) requireText(input[field], field);
  for (const [field, max] of [["id", 128], ["releaseVersion", 128], ["idempotencyKey", 128]]) {
    if (input[field].length > max || !/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(input[field])) {
      throw new TypeError(`INVALID_${field.toUpperCase()}`);
    }
  }
  if (input.tenantId.length > 128) throw new Error("INVALID_TENANT_SCOPE");
  if (!ENVIRONMENTS.has(input.environment)) throw new Error("INVALID_ENVIRONMENT");
  const requested = input.requiredCapabilities === undefined
    ? ["deploy"]
    : readDenseDataArray(input.requiredCapabilities, "INVALID_REQUIRED_CAPABILITIES", CAPABILITIES.size);
  if (new Set(requested).size !== requested.length ||
      requested.some((item) => !CAPABILITIES.has(item)) || !requested.includes("deploy")) {
    throw new Error("INVALID_REQUIRED_CAPABILITIES");
  }
  const missing = requested.filter((item) => !provider.capabilities.includes(item));
  if (missing.length) throw new Error("PROVIDER_CAPABILITY_MISSING");

  if (!/^[A-Za-z0-9_-]+$/.test(input.tenantId)) throw new Error("INVALID_TENANT_SCOPE");
  const references = assertPlainDataRecord(input.configurationReferences ?? {}, "INVALID_CONFIGURATION_REFERENCES");
  if (!references || typeof references !== "object" || Array.isArray(references)) throw new TypeError("INVALID_CONFIGURATION_REFERENCES");
  const safeReferences = Object.create(null);
  const referenceDescriptors = Object.getOwnPropertyDescriptors(references);
  if (Object.keys(referenceDescriptors).length > 64) throw new Error("TOO_MANY_CONFIGURATION_REFERENCES");
  for (const [key, descriptor] of Object.entries(referenceDescriptors)) {
    if (!Object.hasOwn(descriptor, "value")) throw new Error("RAW_SECRET_OR_INVALID_REFERENCE");
    const value = descriptor.value;
    const scopedPrefix = typeof value === "string"
      ? value.startsWith("secret://") ? `secret://${input.tenantId}/${input.environment}/`
        : value.startsWith("config://") ? `config://${input.tenantId}/${input.environment}/`
          : null
      : null;
    const referencePath = scopedPrefix && typeof value === "string" ? value.slice(scopedPrefix.length) : "";
    const invalidPathSegment = referencePath.split("/").some((segment) => segment === "" || segment === "." || segment === ".." || segment.length > 128);
    if (!/^[A-Za-z][A-Za-z0-9_.-]{0,63}$/.test(key) || !scopedPrefix ||
        !REFERENCE.test(value) || value.length > MAX_REFERENCE_LENGTH || !value.startsWith(scopedPrefix) ||
        !referencePath || invalidPathSegment) {
      throw new Error("RAW_SECRET_OR_INVALID_REFERENCE");
    }
    safeReferences[key] = value;
  }

  if (input.environment === "production") {
    const approvals = assertPlainDataRecord(context.approvals ?? {}, "INVALID_PRODUCTION_APPROVALS");
    for (const gate of ["security", "privacy", "operations", "release"]) {
      const descriptor = Object.getOwnPropertyDescriptor(approvals, gate);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || descriptor.value !== true) {
        throw new Error("PRODUCTION_APPROVAL_MISSING:" + gate);
      }
    }
    if (context.backupRestoreVerified !== true) throw new Error("BACKUP_RESTORE_NOT_VERIFIED");
    requireText(context.changeWindowId, "change_window_id");
    if (context.changeWindowId.length > 128 || !/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(context.changeWindowId)) {
      throw new TypeError("INVALID_CHANGE_WINDOW_ID");
    }
  }

  if (context.now === undefined) throw new TypeError("DEPLOYMENT_PLAN_TIMESTAMP_REQUIRED");
  const createdAt = context.now;
  if (!isCanonicalUtcTimestamp(createdAt)) throw new TypeError("INVALID_CREATED_AT");

  return Object.freeze({
    id: input.id,
    tenantId: input.tenantId,
    providerId: provider.id,
    adapterApiVersion: provider.apiVersion,
    environment: input.environment,
    releaseVersion: input.releaseVersion,
    idempotencyKey: input.idempotencyKey,
    requiredCapabilities: Object.freeze(requested.sort()),
    configurationReferences: Object.freeze(safeReferences),
    changeWindowId: input.environment === "production" ? context.changeWindowId : null,
    createdAt,
    executionState: "planned",
  });
}

export function isSecretReference(value) {
  if (typeof value !== "string" || value.length > MAX_REFERENCE_LENGTH ||
      !value.startsWith("secret://") || !REFERENCE.test(value)) return false;
  const segments = value.slice("secret://".length).split("/");
  // Match the deployment-plan contract: tenant and environment scope must be
  // canonical, followed by at least one bounded resource path segment.
  if (segments.length < 3 || !/^[A-Za-z0-9_-]+$/.test(segments[0]) ||
      !ENVIRONMENTS.has(segments[1])) return false;
  return segments.slice(2).every((segment) =>
    segment.length > 0 && segment.length <= 128 && segment !== "." && segment !== ".."
  );
}
