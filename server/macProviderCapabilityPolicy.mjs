const ID = /^[a-z][a-z0-9-]{1,63}$/;
const PROVIDER = /^[a-z][a-z0-9-]{1,63}$/;
const ADAPTER_VERSION = /^\d+\.\d+\.\d+(?:[-+][A-Za-z0-9.-]+)?$/;
const STATES = new Set(["supported", "supported-with-constraints", "unsupported", "unknown"]);
const CONNECTION_STATES = new Set(["disconnected", "connected-unverified", "validated", "revoked"]);

function snapshotRecord(value, allowed, required, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string" || !allowed.includes(key)) ||
        required.some(key => !keys.includes(key))) throw new Error();
    const result = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    throw new TypeError(code);
  }
}

function snapshotArray(value, maximum, code) {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) throw new Error();
    const length = Object.getOwnPropertyDescriptor(value, "length");
    if (!length || !Object.hasOwn(length, "value") || !Number.isSafeInteger(length.value) ||
        length.value < 0 || length.value > maximum) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.length !== length.value + 1) throw new Error();
    const output = [];
    for (let index = 0; index < length.value; index += 1) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      output.push(descriptor.value);
    }
    for (const key of keys) {
      if (key === "length") continue;
      if (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length.value) throw new Error();
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}

function text(value, code, max = 256) {
  if (typeof value !== "string" || value.length < 1 || value.length > max || value.trim() !== value) {
    throw new TypeError(code);
  }
  return value;
}

function capabilities(value) {
  const items = snapshotArray(value, 100, "MAC_PROVIDER_CAPABILITIES_INVALID");
  const seen = new Set();
  return items.map(item => {
    const capability = snapshotRecord(
      item,
      ["id", "status", "evidenceRef", "constraints"],
      ["id", "status"],
      "MAC_PROVIDER_CAPABILITY_INVALID",
    );
    if (typeof capability.id !== "string" || !ID.test(capability.id) ||
        !STATES.has(capability.status) || seen.has(capability.id)) {
      throw new TypeError("MAC_PROVIDER_CAPABILITY_INVALID");
    }
    seen.add(capability.id);
    const constraints = capability.constraints === undefined
      ? []
      : snapshotArray(capability.constraints, 10, "MAC_PROVIDER_CONSTRAINTS_INVALID")
        .map(value => text(value, "MAC_PROVIDER_CONSTRAINT_INVALID", 300));
    if (new Set(constraints).size !== constraints.length) {
      throw new TypeError("MAC_PROVIDER_CONSTRAINTS_DUPLICATE");
    }
    const evidenceRef = capability.evidenceRef === undefined
      ? null
      : text(capability.evidenceRef, "MAC_PROVIDER_EVIDENCE_INVALID", 256);
    if (["supported", "supported-with-constraints"].includes(capability.status) && !evidenceRef) {
      throw new TypeError("MAC_PROVIDER_EVIDENCE_REQUIRED");
    }
    if (capability.status === "supported-with-constraints" && constraints.length === 0) {
      throw new TypeError("MAC_PROVIDER_CONSTRAINTS_REQUIRED");
    }
    if (capability.status !== "supported-with-constraints" && constraints.length > 0) {
      throw new TypeError("MAC_PROVIDER_CONSTRAINTS_UNEXPECTED");
    }
    return Object.freeze({
      id: capability.id,
      status: capability.status,
      evidenceRef,
      constraints: Object.freeze(constraints),
    });
  }).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

function requirements(value, code) {
  const items = snapshotArray(value, 100, code);
  const seen = new Set();
  return items.map(item => {
    const requirement = snapshotRecord(item, ["id", "reason"], ["id"], code);
    if (typeof requirement.id !== "string" || !ID.test(requirement.id) || seen.has(requirement.id)) {
      throw new TypeError(code);
    }
    seen.add(requirement.id);
    return Object.freeze({
      id: requirement.id,
      reason: requirement.reason === undefined ? null : text(requirement.reason, code, 300),
    });
  }).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

/**
 * Deterministic offline capability negotiation for a provider-independent workload.
 * This function never calls a provider, reads credentials or authorizes deployment.
 * Unknown capabilities are always treated as unsatisfied for required workloads.
 */
export function evaluateProviderCompatibility(profileInput, providerInput) {
  const profile = snapshotRecord(
    profileInput,
    ["profileId", "requiredCapabilities", "optionalCapabilities"],
    ["profileId", "requiredCapabilities", "optionalCapabilities"],
    "MAC_WORKLOAD_PROFILE_INVALID",
  );
  const provider = snapshotRecord(
    providerInput,
    ["providerKey", "adapterVersion", "connectionStatus", "capabilities"],
    ["providerKey", "adapterVersion", "connectionStatus", "capabilities"],
    "MAC_PROVIDER_DESCRIPTOR_INVALID",
  );

  if (typeof profile.profileId !== "string" || !ID.test(profile.profileId) ||
      typeof provider.providerKey !== "string" || !PROVIDER.test(provider.providerKey) ||
      typeof provider.adapterVersion !== "string" || !ADAPTER_VERSION.test(provider.adapterVersion) ||
      !CONNECTION_STATES.has(provider.connectionStatus)) {
    throw new TypeError("MAC_PROVIDER_DESCRIPTOR_INVALID");
  }

  const required = requirements(profile.requiredCapabilities, "MAC_REQUIRED_CAPABILITIES_INVALID");
  const optional = requirements(profile.optionalCapabilities, "MAC_OPTIONAL_CAPABILITIES_INVALID");
  const requiredIds = new Set(required.map(item => item.id));
  if (optional.some(item => requiredIds.has(item.id))) {
    throw new TypeError("MAC_PROFILE_CAPABILITY_DUPLICATE");
  }

  const declared = capabilities(provider.capabilities);
  const byId = new Map(declared.map(item => [item.id, item]));
  const evaluate = (requirement, isRequired) => {
    const declaration = byId.get(requirement.id);
    const status = declaration?.status ?? "unknown";
    const satisfied = status === "supported" || status === "supported-with-constraints";
    return Object.freeze({
      id: requirement.id,
      reason: requirement.reason,
      status,
      satisfied,
      evidenceRef: declaration?.evidenceRef ?? null,
      constraints: declaration?.constraints ?? Object.freeze([]),
      required: isRequired,
    });
  };
  const requiredResults = required.map(item => evaluate(item, true));
  const optionalResults = optional.map(item => evaluate(item, false));
  const blockers = requiredResults.filter(item => !item.satisfied);
  const constrained = [...requiredResults, ...optionalResults]
    .filter(item => item.status === "supported-with-constraints");
  const unavailableOptional = optionalResults.filter(item => !item.satisfied);
  const compatibility = blockers.length
    ? "blocked"
    : constrained.length
      ? "compatible-with-constraints"
      : "compatible";

  return Object.freeze({
    profileId: profile.profileId,
    providerKey: provider.providerKey,
    adapterVersion: provider.adapterVersion,
    connectionStatus: provider.connectionStatus,
    compatibility,
    required: Object.freeze(requiredResults),
    optional: Object.freeze(optionalResults),
    blockers: Object.freeze(blockers.map(item => item.id)),
    warnings: Object.freeze([
      ...constrained.map(item => ({ capability: item.id, constraints: item.constraints })),
      ...unavailableOptional.map(item => ({ capability: item.id, status: item.status })),
    ]),
    dryRunAvailable: true,
    remoteActionsBlockedByConnection: provider.connectionStatus !== "validated",
    remoteExecutionAuthorization: "not-evaluated",
    remoteSideEffectsPerformed: false,
  });
}
