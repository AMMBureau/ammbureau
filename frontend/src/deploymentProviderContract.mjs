const ENVIRONMENTS = new Set(["development", "staging", "production"]);
const CAPABILITIES = new Set(["deploy", "environment-sync", "custom-domain", "rollback", "backup", "restore"]);
const REFERENCE = /^(secret|config):\/\/[A-Za-z0-9._/-]+$/;

function requireText(value, field) {
  if (typeof value !== "string" || value.trim() === "") throw new TypeError(`INVALID_${field.toUpperCase()}`);
}

export function validateProviderAdapter(adapter) {
  if (!adapter || typeof adapter !== "object" || Array.isArray(adapter)) throw new TypeError("INVALID_PROVIDER_ADAPTER");
  requireText(adapter.id, "provider_id");
  if (adapter.apiVersion !== 1) throw new Error("UNSUPPORTED_ADAPTER_API_VERSION");
  if (!Array.isArray(adapter.capabilities) || adapter.capabilities.length === 0) throw new Error("ADAPTER_CAPABILITIES_REQUIRED");
  const unique = [...new Set(adapter.capabilities)];
  if (unique.length !== adapter.capabilities.length || unique.some((item) => !CAPABILITIES.has(item))) {
    throw new Error("INVALID_ADAPTER_CAPABILITIES");
  }
  if (!unique.includes("deploy")) throw new Error("DEPLOY_CAPABILITY_REQUIRED");
  return { id: adapter.id, apiVersion: 1, capabilities: unique.sort() };
}

/**
 * Build a provider-neutral deployment plan from references and explicit evidence.
 * This does not connect to a provider, retrieve secrets, deploy or prove adapter capability.
 */
export function createDeploymentPlan(input, adapter, context = {}) {
  const provider = validateProviderAdapter(adapter);
  if (!context || typeof context !== "object" || Array.isArray(context)) throw new TypeError("INVALID_DEPLOYMENT_CONTEXT");
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("INVALID_DEPLOYMENT_INPUT");
  for (const field of ["id", "tenantId", "environment", "releaseVersion", "idempotencyKey"]) requireText(input[field], field);
  if (!ENVIRONMENTS.has(input.environment)) throw new Error("INVALID_ENVIRONMENT");
  if (input.requiredCapabilities !== undefined && !Array.isArray(input.requiredCapabilities)) throw new TypeError("INVALID_REQUIRED_CAPABILITIES");
  const requested = input.requiredCapabilities === undefined ? ["deploy"] : [...new Set(input.requiredCapabilities)];
  if (requested.some((item) => !CAPABILITIES.has(item)) || !requested.includes("deploy")) throw new Error("INVALID_REQUIRED_CAPABILITIES");
  const missing = requested.filter((item) => !provider.capabilities.includes(item));
  if (missing.length) throw new Error("PROVIDER_CAPABILITY_MISSING");

  if (!/^[A-Za-z0-9_-]+$/.test(input.tenantId)) throw new Error("INVALID_TENANT_SCOPE");
  const references = input.configurationReferences ?? {};
  if (!references || typeof references !== "object" || Array.isArray(references)) throw new TypeError("INVALID_CONFIGURATION_REFERENCES");
  // A null-prototype map prevents inherited property names from being treated as configuration keys.
  const safeReferences = Object.create(null);
  const referenceDescriptors = Object.getOwnPropertyDescriptors(references);
  for (const [key, descriptor] of Object.entries(referenceDescriptors)) {
    if (!Object.hasOwn(descriptor, "value")) throw new Error("RAW_SECRET_OR_INVALID_REFERENCE");
    const value = descriptor.value;
    const scopedPrefix = typeof value === "string"
      ? value.startsWith("secret://") ? `secret://${input.tenantId}/${input.environment}/`
        : value.startsWith("config://") ? `config://${input.tenantId}/${input.environment}/`
          : null
      : null;
    const referencePath = scopedPrefix && typeof value === "string" ? value.slice(scopedPrefix.length) : "";
    const invalidPathSegment = referencePath.split("/").some((segment) => segment === "" || segment === "." || segment === "..");
    if (!/^[A-Za-z][A-Za-z0-9_.-]{0,63}$/.test(key) || !scopedPrefix ||
        !REFERENCE.test(value) || !value.startsWith(scopedPrefix) ||
        !referencePath || invalidPathSegment) {
      throw new Error("RAW_SECRET_OR_INVALID_REFERENCE");
    }
    safeReferences[key] = value;
  }

  if (input.environment === "production") {
    const approvals = context.approvals ?? {};
    if (!approvals || typeof approvals !== "object" || Array.isArray(approvals)) {
      throw new TypeError("INVALID_PRODUCTION_APPROVALS");
    }
    for (const gate of ["security", "privacy", "operations", "release"]) {
      // Only a plain own data property is evidence. Accessors can execute code
      // during validation and are not an approval record.
      const descriptor = Object.getOwnPropertyDescriptor(approvals, gate);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || descriptor.value !== true) {
        throw new Error("PRODUCTION_APPROVAL_MISSING:" + gate);
      }
    }
    if (context.backupRestoreVerified !== true) throw new Error("BACKUP_RESTORE_NOT_VERIFIED");
    requireText(context.changeWindowId, "change_window_id");
  }

  const createdAt = context.now ?? new Date().toISOString();
  if (typeof createdAt !== "string" || !Number.isFinite(Date.parse(createdAt))) throw new TypeError("INVALID_CREATED_AT");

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
  return typeof value === "string" && value.startsWith("secret://") && REFERENCE.test(value);
}
