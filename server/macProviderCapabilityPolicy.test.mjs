import test from "node:test";
import assert from "node:assert/strict";
import { evaluateProviderCompatibility } from "./macProviderCapabilityPolicy.mjs";

const profile = (overrides = {}) => ({
  profileId: "api-workload",
  requiredCapabilities: [
    { id: "node-runtime", reason: "API application runtime" },
    { id: "tls-management", reason: "HTTPS termination" },
  ],
  optionalCapabilities: [
    { id: "autoscaling", reason: "Elastic capacity" },
  ],
  ...overrides,
});
const provider = (overrides = {}) => ({
  providerKey: "example-host",
  adapterVersion: "1.2.3",
  connectionStatus: "disconnected",
  capabilities: [
    { id: "node-runtime", status: "supported", evidenceRef: "catalogue:runtime:v3" },
    {
      id: "tls-management",
      status: "supported-with-constraints",
      evidenceRef: "catalogue:tls:v2",
      constraints: ["Managed certificates only", "No customer-provided private keys"],
    },
  ],
  ...overrides,
});

test("supports deterministic offline capability evaluation without remote side effects", () => {
  const result = evaluateProviderCompatibility(profile(), provider());
  assert.equal(result.compatibility, "compatible-with-constraints");
  assert.equal(result.dryRunAvailable, true);
  assert.equal(result.remoteActionsBlockedByConnection, true);
  assert.equal(result.remoteExecutionAuthorization, "not-evaluated");
  assert.equal(result.remoteSideEffectsPerformed, false);
  assert.deepEqual(result.blockers, []);
  assert.deepEqual(result.warnings[0], {
    capability: "tls-management",
    constraints: ["Managed certificates only", "No customer-provided private keys"],
  });
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.required), true);
});

test("treats missing and unknown required capabilities as blockers", () => {
  const result = evaluateProviderCompatibility(profile(), provider({
    capabilities: [
      { id: "node-runtime", status: "supported", evidenceRef: "catalogue:runtime:v3" },
      { id: "tls-management", status: "unknown" },
    ],
  }));
  assert.equal(result.compatibility, "blocked");
  assert.deepEqual(result.blockers, ["tls-management"]);
  assert.equal(result.required[1].satisfied, false);
});

test("treats unsupported required capability as blocked but optional absence as warning", () => {
  const result = evaluateProviderCompatibility(profile(), provider({
    capabilities: [
      { id: "node-runtime", status: "supported", evidenceRef: "catalogue:runtime:v3" },
      { id: "tls-management", status: "unsupported" },
    ],
  }));
  assert.deepEqual(result.blockers, ["tls-management"]);
  assert.equal(result.optional[0].status, "unknown");
  assert.equal(result.warnings.some(item => item.capability === "autoscaling"), true);
});

test("only validated connections clear the connection block and still do not authorize execution", () => {
  const result = evaluateProviderCompatibility(profile(), provider({ connectionStatus: "validated" }));
  assert.equal(result.remoteActionsBlockedByConnection, false);
  assert.equal(result.remoteExecutionAuthorization, "not-evaluated");
  assert.equal(result.remoteSideEffectsPerformed, false);
  const revoked = evaluateProviderCompatibility(profile(), provider({ connectionStatus: "revoked" }));
  assert.equal(revoked.remoteActionsBlockedByConnection, true);
});

test("rejects duplicate, malformed and contradictory capability declarations", () => {
  assert.throws(() => evaluateProviderCompatibility(profile(), provider({
    capabilities: [
      { id: "node-runtime", status: "supported", evidenceRef: "evidence:1" },
      { id: "node-runtime", status: "unsupported" },
    ],
  })), /CAPABILITY_INVALID/);
  assert.throws(() => evaluateProviderCompatibility(profile(), provider({
    capabilities: [{ id: "node-runtime", status: "supported" }],
  })), /EVIDENCE_REQUIRED/);
  assert.throws(() => evaluateProviderCompatibility(profile(), provider({
    capabilities: [{
      id: "tls-management",
      status: "supported-with-constraints",
      evidenceRef: "evidence:tls",
    }],
  })), /CONSTRAINTS_REQUIRED/);
  assert.throws(() => evaluateProviderCompatibility(profile(), provider({
    capabilities: [{
      id: "node-runtime",
      status: "supported",
      evidenceRef: "evidence:runtime",
      constraints: ["unexpected"],
    }],
  })), /CONSTRAINTS_UNEXPECTED/);
});

test("rejects overlap between required and optional workload capabilities", () => {
  assert.throws(() => evaluateProviderCompatibility(profile({
    optionalCapabilities: [{ id: "node-runtime" }],
  }), provider()), /PROFILE_CAPABILITY_DUPLICATE/);
});

test("rejects invalid adapter versions, connection states and unknown fields", () => {
  assert.throws(() => evaluateProviderCompatibility(profile(), provider({ adapterVersion: "latest" })),
    /DESCRIPTOR_INVALID/);
  assert.throws(() => evaluateProviderCompatibility(profile(), provider({ connectionStatus: "ready" })),
    /DESCRIPTOR_INVALID/);
  assert.throws(() => evaluateProviderCompatibility({ ...profile(), secret: "never" }, provider()),
    /WORKLOAD_PROFILE_INVALID/);
});

test("rejects sparse, accessor-backed and hostile capability arrays without invoking getters", () => {
  const sparse = [];
  sparse.length = 1;
  assert.throws(() => evaluateProviderCompatibility(profile(), provider({ capabilities: sparse })),
    /CAPABILITIES_INVALID/);
  let reads = 0;
  const cap = { id: "node-runtime", status: "supported" };
  Object.defineProperty(cap, "evidenceRef", {
    enumerable: true,
    get() { reads += 1; return "evidence"; },
  });
  assert.throws(() => evaluateProviderCompatibility(profile(), provider({ capabilities: [cap] })),
    /CAPABILITY_INVALID/);
  assert.equal(reads, 0);
  const hostile = new Proxy([], { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => evaluateProviderCompatibility(profile(), provider({ capabilities: hostile })),
    /CAPABILITIES_INVALID/);
});
