import { createHash } from "node:crypto";
import { evaluateProviderCompatibility } from "./macProviderCapabilityPolicy.mjs";

const ENVIRONMENTS = new Set(["development", "sandbox", "staging", "production"]);
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const REGION = /^(?:global|[a-z0-9][a-z0-9-]{0,62})$/;
const CONFIG_KEY = /^[A-Z][A-Z0-9_]{0,127}$/;
const VAULT_REF = /^vault-ref:[A-Za-z0-9][A-Za-z0-9._:-]{0,159}$/;

function snapshotRecord(value, allowed, required, code) {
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

function snapshotArray(value, maximum, code) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new Error();
    const length = Object.getOwnPropertyDescriptor(value, "length")?.value;
    if (!Number.isSafeInteger(length) || length < 0 || length > maximum) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length + 1) throw new Error();
    const output = [];
    for (let index = 0; index < length; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      output.push(descriptor.value);
    }
    if (keys.some(key => key !== "length" &&
        (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length))) throw new Error();
    return output;
  } catch {
    throw new TypeError(code);
  }
}

function configurationReferences(value) {
  const items = snapshotArray(value, 100, "MAC_DRY_RUN_CONFIG_REFERENCES_INVALID");
  const keys = new Set();
  const references = new Set();
  return items.map(raw => {
    const item = snapshotRecord(raw, ["key", "vaultRefId", "required"],
      ["key", "vaultRefId", "required"], "MAC_DRY_RUN_CONFIG_REFERENCE_INVALID");
    if (typeof item.key !== "string" || !CONFIG_KEY.test(item.key) ||
        typeof item.vaultRefId !== "string" || !VAULT_REF.test(item.vaultRefId) ||
        typeof item.required !== "boolean" || keys.has(item.key) || references.has(item.vaultRefId)) {
      throw new TypeError("MAC_DRY_RUN_CONFIG_REFERENCE_INVALID");
    }
    keys.add(item.key);
    references.add(item.vaultRefId);
    return Object.freeze({
      key: item.key,
      vaultRefId: item.vaultRefId,
      required: item.required,
    });
  }).sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
}

/**
 * Build a deterministic disconnected deployment preview. This function never
 * resolves vault references, calls a provider, writes environment variables,
 * creates a release, or authorizes remote execution.
 */
export function buildMacDeploymentDryRunPlan(input) {
  const request = snapshotRecord(input,
    ["profile", "provider", "target", "configurationReferences"],
    ["profile", "provider", "target", "configurationReferences"],
    "MAC_DRY_RUN_INPUT_INVALID");
  const target = snapshotRecord(request.target,
    ["targetId", "environment", "region"],
    ["targetId", "environment", "region"],
    "MAC_DRY_RUN_TARGET_INVALID");
  if (typeof target.targetId !== "string" || !IDENTIFIER.test(target.targetId) ||
      !ENVIRONMENTS.has(target.environment) ||
      typeof target.region !== "string" || !REGION.test(target.region)) {
    throw new TypeError("MAC_DRY_RUN_TARGET_INVALID");
  }

  const compatibility = evaluateProviderCompatibility(request.profile, request.provider);
  const references = configurationReferences(request.configurationReferences);
  const canonical = {
    profileId: compatibility.profileId,
    providerKey: compatibility.providerKey,
    adapterVersion: compatibility.adapterVersion,
    connectionStatus: compatibility.connectionStatus,
    compatibility: compatibility.compatibility,
    required: compatibility.required,
    optional: compatibility.optional,
    blockers: compatibility.blockers,
    warnings: compatibility.warnings,
    target,
    configurationReferences: references.map(item => ({
      key: item.key,
      vaultRefFingerprint: createHash("sha256").update(item.vaultRefId, "utf8").digest("hex"),
      required: item.required,
    })),
  };
  const planFingerprint = createHash("sha256")
    .update(JSON.stringify(canonical), "utf8")
    .digest("hex");
  const steps = [
    "validate_workload_profile",
    "negotiate_provider_capabilities",
    "verify_connection_state_without_connecting",
    "check_vault_reference_presence_without_resolution",
    "preview_environment_configuration",
    "require_independent_release_approval",
    "block_remote_execution_in_dry_run",
  ].map(step => Object.freeze({ step, completed: false }));
  return Object.freeze({
    planFingerprint,
    planMode: "disconnected_dry_run",
    readiness: compatibility.compatibility === "blocked" ? "blocked" : "dry_run_ready",
    profileId: compatibility.profileId,
    providerKey: compatibility.providerKey,
    adapterVersion: compatibility.adapterVersion,
    connectionStatus: compatibility.connectionStatus,
    target: Object.freeze({ ...target }),
    compatibility,
    configurationReferences: Object.freeze(references.map(item => Object.freeze({
      key: item.key,
      required: item.required,
      referenceProvided: true,
    }))),
    steps: Object.freeze(steps),
    remoteExecutionAuthorization: "not-authorized",
    remoteSideEffectsPerformed: false,
    secretValuesRead: false,
    secretReferencesResolved: false,
    productionApproval: "not-evaluated",
  });
}
