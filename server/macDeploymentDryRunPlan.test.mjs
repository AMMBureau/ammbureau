import test from "node:test";
import assert from "node:assert/strict";
import { buildMacDeploymentDryRunPlan } from "./macDeploymentDryRunPlan.mjs";

const profile = (overrides = {}) => ({
  profileId: "web-app",
  requiredCapabilities: [{ id: "compute", reason: "Application runtime" }],
  optionalCapabilities: [{ id: "dns", reason: "Custom domain" }],
  ...overrides,
});
const provider = (overrides = {}) => ({
  providerKey: "example-cloud",
  adapterVersion: "1.2.3",
  connectionStatus: "disconnected",
  capabilities: [
    { id: "compute", status: "supported", evidenceRef: "catalogue:compute-v1" },
    { id: "dns", status: "unknown" },
  ],
  ...overrides,
});
const target = (overrides = {}) => ({
  targetId: "target-sandbox-1",
  environment: "sandbox",
  region: "africa-east",
  ...overrides,
});
const refs = () => [
  { key: "DATABASE_URL", vaultRefId: "vault-ref:ammb.database-url", required: true },
  { key: "PUBLIC_ORIGIN", vaultRefId: "vault-ref:ammb.public-origin", required: false },
];
const plan = (overrides = {}) => buildMacDeploymentDryRunPlan({
  profile: profile(),
  provider: provider(),
  target: target(),
  configurationReferences: refs(),
  ...overrides,
});

test("builds deterministic disconnected dry-run plans without resolving secrets or executing remote actions", () => {
  const first = plan();
  const second = plan();
  assert.equal(first.planMode, "disconnected_dry_run");
  assert.equal(first.readiness, "dry_run_ready");
  assert.equal(first.connectionStatus, "disconnected");
  assert.equal(first.remoteExecutionAuthorization, "not-authorized");
  assert.equal(first.remoteSideEffectsPerformed, false);
  assert.equal(first.secretValuesRead, false);
  assert.equal(first.secretReferencesResolved, false);
  assert.equal(first.productionApproval, "not-evaluated");
  assert.equal(first.planFingerprint, second.planFingerprint);
  assert.match(first.planFingerprint, /^[a-f0-9]{64}$/);
  assert.deepEqual(first.configurationReferences, [
    { key: "DATABASE_URL", required: true, referenceProvided: true },
    { key: "PUBLIC_ORIGIN", required: false, referenceConfigured: true },
  ]);
  assert.equal(JSON.stringify(first).includes("vault-ref:ammb.database-url"), false);
  assert.equal(first.steps.length, 7);
  assert.ok(first.steps.every(step => step.completed === false));
  assert.equal(Object.isFrozen(first), true);
});

test("changes the fingerprint when workload, target, provider or secret reference identity changes", () => {
  const base = plan().planFingerprint;
  assert.notEqual(plan({ target: target({ region: "africa-west" }) }).planFingerprint, base);
  assert.notEqual(plan({ profile: profile({ profileId: "api-service" }) }).planFingerprint, base);
  assert.notEqual(plan({ profile: profile({ requiredCapabilities: [{ id: "compute", reason: "Updated runtime" }] }) }).planFingerprint, base);
  assert.notEqual(plan({ configurationReferences: [
    { key: "DATABASE_URL", vaultRefId: "vault-ref:ammb.database-url-v2", required: true },
    { key: "PUBLIC_ORIGIN", vaultRefId: "vault-ref:ammb.public-origin", required: false },
  ] }).planFingerprint, base);
  assert.notEqual(plan({ provider: provider({ adapterVersion: "1.2.4" }) }).planFingerprint, base);
});

test("blocks unknown required capabilities and never treats a validated connection as execution authorization", () => {
  const blocked = plan({
    profile: profile({ requiredCapabilities: [{ id: "edge-runtime" }] }),
  });
  assert.equal(blocked.readiness, "blocked");
  assert.deepEqual(blocked.compatibility.blockers, ["edge-runtime"]);
  const connected = plan({
    provider: provider({ connectionStatus: "validated" }),
  });
  assert.equal(connected.connectionStatus, "validated");
  assert.equal(connected.remoteExecutionAuthorization, "not-authorized");
  assert.equal(connected.remoteSideEffectsPerformed, false);
});

test("rejects invalid target, plaintext-shaped secret fields, duplicate references and malformed vault references", () => {
  assert.throws(() => plan({ target: target({ environment: "production-ish" }) }),
    /TARGET_INVALID/);
  assert.throws(() => plan({ configurationReferences: [
    { key: "DATABASE_URL", value: "plaintext-secret", vaultRefId: "vault-ref:db", required: true },
  ] }), /CONFIG_REFERENCE_INVALID/);
  assert.throws(() => plan({ configurationReferences: [
    { key: "DATABASE_URL", vaultRefId: "vault-ref:db", required: true },
    { key: "DATABASE_URL", vaultRefId: "vault-ref:db-2", required: false },
  ] }), /CONFIG_REFERENCE_INVALID/);
  assert.throws(() => plan({ configurationReferences: [
    { key: "DATABASE_URL", vaultRefId: "raw-secret-value", required: true },
  ] }), /CONFIG_REFERENCE_INVALID/);
});

test("rejects hostile records, accessors and malformed arrays without executing getters", () => {
  const hostile = new Proxy({}, { ownKeys() { throw new Error("hostile"); } });
  assert.throws(() => buildMacDeploymentDryRunPlan(hostile), /INPUT_INVALID/);
  let calls = 0;
  const reference = { key: "DATABASE_URL", vaultRefId: "vault-ref:db", required: true };
  Object.defineProperty(reference, "vaultRefId", {
    enumerable: true, get() { calls += 1; return "vault-ref:db"; },
  });
  assert.throws(() => plan({ configurationReferences: [reference] }), /CONFIG_REFERENCE_INVALID/);
  assert.equal(calls, 0);
  const sparse = [];
  sparse.length = 1;
  assert.throws(() => plan({ configurationReferences: sparse }), /CONFIG_REFERENCES_INVALID/);
  assert.throws(() => plan({ unexpected: true }), /INPUT_INVALID/);
});
