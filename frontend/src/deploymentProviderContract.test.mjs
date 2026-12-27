import test from "node:test";
import assert from "node:assert/strict";
import { createDeploymentPlan, isSecretReference, validateProviderAdapter } from "./deploymentProviderContract.mjs";

const adapter = { id: "vercel-adapter", apiVersion: 1, capabilities: ["deploy", "environment-sync", "custom-domain", "rollback"] };
const input = (overrides = {}) => ({
  id: "plan-1",
  tenantId: "tenant-1",
  environment: "staging",
  releaseVersion: "release-2026.12.20.1",
  idempotencyKey: "deploy-tenant-1-staging-001",
  requiredCapabilities: ["deploy", "environment-sync"],
  configurationReferences: { DATABASE_URL: "secret://tenant-1/staging/database-url", APP_ORIGIN: "config://tenant-1/staging/app-origin" },
  ...overrides,
});
const production = {
  approvals: { security: true, privacy: true, operations: true, release: true },
  backupRestoreVerified: true,
  changeWindowId: "change-window-001",
  now: "2026-12-20T12:00:00.000Z",
};

test("validates a provider adapter by declared contract, not vendor assumptions", () => {
  assert.deepEqual(validateProviderAdapter(adapter), {
    id: "vercel-adapter", apiVersion: 1, capabilities: ["custom-domain", "deploy", "environment-sync", "rollback"],
  });
  assert.throws(() => validateProviderAdapter({ ...adapter, apiVersion: 2 }), /UNSUPPORTED_ADAPTER_API_VERSION/);
  assert.throws(() => validateProviderAdapter({ ...adapter, capabilities: ["deploy", "unknown"] }), /INVALID_ADAPTER_CAPABILITIES/);
});

test("creates staging plan with references only and no credential values", () => {
  const plan = createDeploymentPlan(input(), adapter, { now: "2026-12-20T12:00:00.000Z" });
  assert.equal(plan.executionState, "planned");
  assert.equal(plan.providerId, "vercel-adapter");
  assert.equal(plan.configurationReferences.DATABASE_URL, "secret://tenant-1/staging/database-url");
  assert.equal(Object.isFrozen(plan), true);
  assert.equal(isSecretReference(plan.configurationReferences.DATABASE_URL), true);
});

test("rejects raw secret values, path traversal and missing provider capabilities", () => {
  assert.throws(() => createDeploymentPlan(input({ configurationReferences: { DATABASE_URL: "mongodb+srv://user:password@host" } }), adapter), /RAW_SECRET_OR_INVALID_REFERENCE/);
  assert.throws(() => createDeploymentPlan(input({ configurationReferences: { DATABASE_URL: "secret://tenant/../production/key" } }), adapter), /RAW_SECRET_OR_INVALID_REFERENCE/);
  assert.throws(() => createDeploymentPlan(input({ requiredCapabilities: ["deploy", "restore"] }), adapter), /PROVIDER_CAPABILITY_MISSING/);
});

test("configuration and secret references must match the plan tenant and environment", () => {
  assert.throws(() => createDeploymentPlan(input({
    configurationReferences: { DATABASE_URL: "secret://tenant-2/staging/database-url" },
  }), adapter), /RAW_SECRET_OR_INVALID_REFERENCE/);
  assert.throws(() => createDeploymentPlan(input({
    configurationReferences: { DATABASE_URL: "secret://tenant-1/production/database-url" },
  }), adapter), /RAW_SECRET_OR_INVALID_REFERENCE/);
  assert.throws(() => createDeploymentPlan(input({
    configurationReferences: { DATABASE_URL: "config://tenant-1/staging/" },
  }), adapter), /RAW_SECRET_OR_INVALID_REFERENCE/);
  assert.throws(() => createDeploymentPlan(input({
    configurationReferences: { DATABASE_URL: "secret://tenant-1/staging//database-url" },
  }), adapter), /RAW_SECRET_OR_INVALID_REFERENCE/);
  assert.throws(() => createDeploymentPlan(input({ tenantId: "tenant-1/tenant-2" }), adapter), /INVALID_TENANT_SCOPE/);
});

test("production plans require all release approvals, backup restore evidence and a change window", () => {
  const productionInput = input({
    environment: "production",
    configurationReferences: {
      DATABASE_URL: "secret://tenant-1/production/database-url",
      APP_ORIGIN: "config://tenant-1/production/app-origin",
    },
  });
  assert.throws(() => createDeploymentPlan(productionInput, adapter, {}), /PRODUCTION_APPROVAL_MISSING:security/);
  assert.throws(() => createDeploymentPlan(productionInput, adapter, { ...production, backupRestoreVerified: false }), /BACKUP_RESTORE_NOT_VERIFIED/);
  assert.throws(() => createDeploymentPlan(productionInput, adapter, { ...production, changeWindowId: "" }), /INVALID_CHANGE_WINDOW_ID/);
  const plan = createDeploymentPlan(productionInput, adapter, production);
  assert.equal(plan.environment, "production");
  assert.equal(plan.changeWindowId, production.changeWindowId);
});

test("rejects invalid environments and unsupported adapter capability declarations", () => {
  assert.throws(() => createDeploymentPlan(input({ environment: "live" }), adapter), /INVALID_ENVIRONMENT/);
  assert.throws(() => createDeploymentPlan(input(), { id: "adapter", apiVersion: 1, capabilities: ["rollback"] }), /DEPLOY_CAPABILITY_REQUIRED/);
});

test("deployment plan is deeply immutable for its exposed collections", () => {
  const plan = createDeploymentPlan(input(), adapter, { now: "2026-12-20T12:00:00.000Z" });
  assert.equal(Object.isFrozen(plan), true);
  assert.equal(Object.isFrozen(plan.requiredCapabilities), true);
  assert.equal(Object.isFrozen(plan.configurationReferences), true);
  assert.throws(() => plan.requiredCapabilities.push("restore"), TypeError);
  assert.throws(() => { plan.configurationReferences.APP_ORIGIN = "secret://other/value"; }, TypeError);
});

test("rejects malformed deployment context, timestamp and capability collection", () => {
  assert.throws(() => createDeploymentPlan(input(), adapter, null), /INVALID_DEPLOYMENT_CONTEXT/);
  assert.throws(() => createDeploymentPlan(input(), adapter, { now: "not-a-date" }), /INVALID_CREATED_AT/);
  assert.throws(() => createDeploymentPlan(input({ requiredCapabilities: "deploy" }), adapter), /INVALID_REQUIRED_CAPABILITIES/);
});


test("configuration reference map safely handles inherited object property names", () => {
  const references = {
    constructor: "secret://tenant-1/staging/constructor",
    toString: "config://tenant-1/staging/to-string",
    valueOf: "config://tenant-1/staging/value-of",
  };
  const plan = createDeploymentPlan(input({ configurationReferences: references }), adapter, {
    now: "2026-12-20T12:00:00.000Z",
  });
  assert.equal(Object.getPrototypeOf(plan.configurationReferences), null);
  assert.deepEqual(Object.keys(plan.configurationReferences).sort(), ["constructor", "toString", "valueOf"]);
  assert.equal(plan.configurationReferences.constructor, references.constructor);
  assert.equal(plan.configurationReferences.toString, references.toString);
  assert.equal(plan.configurationReferences.valueOf, references.valueOf);
  assert.equal(Object.isFrozen(plan.configurationReferences), true);
});

test("production approvals must be explicit own properties, not inherited prototype values", () => {
  const productionInput = input({
    environment: "production",
    configurationReferences: {
      DATABASE_URL: "secret://tenant-1/production/database-url",
      APP_ORIGIN: "config://tenant-1/production/app-origin",
    },
  });
  const inherited = Object.create({
    security: true, privacy: true, operations: true, release: true,
  });
  assert.throws(() => createDeploymentPlan(productionInput, adapter, {
    ...production, approvals: inherited,
  }), /INVALID_PRODUCTION_APPROVALS/);
  assert.throws(() => createDeploymentPlan(productionInput, adapter, {
    ...production, approvals: [],
  }), /INVALID_PRODUCTION_APPROVALS/);
  assert.throws(() => createDeploymentPlan(productionInput, adapter, {
    ...production, approvals: null,
  }), /PRODUCTION_APPROVAL_MISSING:security/);
});

test("production approval evidence rejects accessor properties without executing getters", () => {
  const productionInput = input({
    environment: "production",
    configurationReferences: {
      DATABASE_URL: "secret://tenant-1/production/database-url",
      APP_ORIGIN: "config://tenant-1/production/app-origin",
    },
  });
  let getterCalls = 0;
  const approvals = { privacy: true, operations: true, release: true };
  Object.defineProperty(approvals, "security", {
    enumerable: true,
    configurable: false,
    get() { getterCalls += 1; return true; },
  });
  assert.throws(() => createDeploymentPlan(productionInput, adapter, {
    ...production, approvals,
  }), /INVALID_PRODUCTION_APPROVALS/);
  assert.equal(getterCalls, 0);
});

test("configuration reference accessors are rejected without executing getters", () => {
  let getterCalls = 0;
  const references = {};
  Object.defineProperty(references, "DATABASE_URL", {
    enumerable: true,
    get() { getterCalls += 1; return "secret://tenant-1/staging/database-url"; },
  });
  assert.throws(() => createDeploymentPlan(input({ configurationReferences: references }), adapter), /INVALID_CONFIGURATION_REFERENCES/);
  assert.equal(getterCalls, 0);
});


test("provider adapters reject inherited and accessor-backed authority without executing getters", () => {
  let getterCalls = 0;
  const accessorAdapter = { id: "provider", apiVersion: 1, capabilities: ["deploy"] };
  Object.defineProperty(accessorAdapter, "apiVersion", { enumerable: true, get() { getterCalls += 1; return 1; } });
  assert.throws(() => validateProviderAdapter(accessorAdapter), /INVALID_PROVIDER_ADAPTER/);
  assert.equal(getterCalls, 0);
  const inheritedAdapter = Object.create({ apiVersion: 1, capabilities: ["deploy"] });
  inheritedAdapter.id = "provider";
  assert.throws(() => validateProviderAdapter(inheritedAdapter), /INVALID_PROVIDER_ADAPTER/);
});

test("adapter and requested capability arrays must be dense plain data arrays", () => {
  const sparse = [];
  sparse.length = 1;
  assert.throws(() => validateProviderAdapter({ ...adapter, capabilities: sparse }), /ADAPTER_CAPABILITIES_REQUIRED/);
  const accessorCapabilities = ["deploy"];
  Object.defineProperty(accessorCapabilities, "0", { enumerable: true, get() { throw new Error("getter executed"); } });
  assert.throws(() => validateProviderAdapter({ ...adapter, capabilities: accessorCapabilities }), /ADAPTER_CAPABILITIES_REQUIRED/);
  assert.throws(() => createDeploymentPlan(input({ requiredCapabilities: ["deploy", , "rollback"] }), adapter), /INVALID_REQUIRED_CAPABILITIES/);
});

test("deployment input and context reject accessor-backed or inherited properties before reading them", () => {
  let getterCalls = 0;
  const hostileInput = input();
  Object.defineProperty(hostileInput, "tenantId", { enumerable: true, get() { getterCalls += 1; return "tenant-1"; } });
  assert.throws(() => createDeploymentPlan(hostileInput, adapter), /INVALID_DEPLOYMENT_INPUT/);
  const hostileContext = {};
  Object.defineProperty(hostileContext, "now", { enumerable: true, get() { getterCalls += 1; return "2026-12-20T12:00:00.000Z"; } });
  assert.throws(() => createDeploymentPlan(input(), adapter, hostileContext), /INVALID_DEPLOYMENT_CONTEXT/);
  const inheritedInput = Object.create({ tenantId: "tenant-1" });
  Object.assign(inheritedInput, input());
  assert.throws(() => createDeploymentPlan(inheritedInput, adapter), /INVALID_DEPLOYMENT_INPUT/);
  assert.equal(getterCalls, 0);
});

test("production approval objects reject class instances and accessor-backed gates", () => {
  const productionInput = input({
    environment: "production",
    configurationReferences: {
      DATABASE_URL: "secret://tenant-1/production/database-url",
      APP_ORIGIN: "config://tenant-1/production/app-origin",
    },
  });
  let getterCalls = 0;
  const approvals = { privacy: true, operations: true, release: true };
  Object.defineProperty(approvals, "security", {
    enumerable: true,
    get() { getterCalls += 1; return true; },
  });
  assert.throws(() => createDeploymentPlan(productionInput, adapter, {
    ...production, approvals,
  }), /INVALID_PRODUCTION_APPROVALS/);
  assert.equal(getterCalls, 0);
  class ApprovalEvidence { constructor() { Object.assign(this, production.approvals); } }
  assert.throws(() => createDeploymentPlan(productionInput, adapter, {
    ...production, approvals: new ApprovalEvidence(),
  }), /INVALID_PRODUCTION_APPROVALS/);
});


test("deployment capability arrays reject non-enumerable numeric elements", () => {
  const hiddenAdapterCapabilities = ["deploy"];
  Object.defineProperty(hiddenAdapterCapabilities, "0", {
    value: "deploy", enumerable: false, writable: true, configurable: true,
  });
  assert.throws(() => validateProviderAdapter({
    ...adapter, capabilities: hiddenAdapterCapabilities,
  }), /ADAPTER_CAPABILITIES_REQUIRED/);

  const hiddenRequiredCapabilities = ["deploy"];
  Object.defineProperty(hiddenRequiredCapabilities, "0", {
    value: "deploy", enumerable: false, writable: true, configurable: true,
  });
  assert.throws(() => createDeploymentPlan(input({
    requiredCapabilities: hiddenRequiredCapabilities,
  }), adapter), /INVALID_REQUIRED_CAPABILITIES/);
});


test("deployment environment catalogue includes development, test, staging, preview and production", () => {
  for (const environment of ["development", "test", "staging", "preview"]) {
    const plan = createDeploymentPlan(input({
      environment,
      configurationReferences: {
        DATABASE_URL: `secret://tenant-1/${environment}/database-url`,
        APP_ORIGIN: `config://tenant-1/${environment}/app-origin`,
      },
    }), adapter, {
      now: "2026-12-25T12:00:00.000Z",
    });
    assert.equal(plan.environment, environment);
    assert.equal(plan.executionState, "planned");
    assert.equal(plan.changeWindowId, null);
  }
  assert.throws(() => createDeploymentPlan(input({ environment: "qa" }), adapter), /INVALID_ENVIRONMENT/);
});


test("deployment plan creation timestamps require canonical UTC ISO and reject normalized dates", () => {
  for (const now of [
    "2026-12-20T12:00:00+00:00",
    "2026-12-20T14:00:00.000+02:00",
    "2026-02-30T12:00:00.000Z",
    "2026-12-20",
    "not-a-date",
  ]) {
    assert.throws(
      () => createDeploymentPlan(input(), adapter, { now }),
      /INVALID_CREATED_AT/,
    );
  }
  const plan = createDeploymentPlan(input(), adapter, { now: "2026-12-20T12:00:00.000Z" });
  assert.equal(plan.createdAt, "2026-12-20T12:00:00.000Z");
});


test("deployment policy snapshots Proxy records and arrays without invoking get traps", () => {
  let reads = 0;
  const hostile = (value) => new Proxy(value, { get() { reads += 1; throw new Error("get trap invoked"); } });
  const hostileAdapter = hostile({ id: "vercel-adapter", apiVersion: 1, capabilities: hostile(["deploy", "environment-sync"]) });
  const hostileInput = hostile(input({
    requiredCapabilities: hostile(["deploy", "environment-sync"]),
    configurationReferences: hostile({
      DATABASE_URL: "secret://tenant-1/staging/database-url",
      APP_ORIGIN: "config://tenant-1/staging/app-origin",
    }),
  }));
  const plan = createDeploymentPlan(hostileInput, hostileAdapter, hostile({ now: "2026-12-20T12:00:00.000Z" }));
  assert.equal(plan.tenantId, "tenant-1");
  assert.equal(reads, 0);
});

test("production approval Proxy records are snapshotted without invoking get traps", () => {
  let reads = 0;
  const approvals = new Proxy({ security: true, privacy: true, operations: true, release: true }, {
    get() { reads += 1; throw new Error("approval get trap invoked"); },
  });
  const productionInput = input({
    environment: "production",
    configurationReferences: {
      DATABASE_URL: "secret://tenant-1/production/database-url",
      APP_ORIGIN: "config://tenant-1/production/app-origin",
    },
  });
  const plan = createDeploymentPlan(productionInput, adapter, {
    ...production, approvals,
  });
  assert.equal(plan.environment, "production");
  assert.equal(reads, 0);
});

test("revoked Proxy records and capability arrays fail with stable contract errors", () => {
  const revokedRecord = Proxy.revocable(input(), {});
  revokedRecord.revoke();
  assert.throws(() => createDeploymentPlan(revokedRecord.proxy, adapter), /INVALID_DEPLOYMENT_INPUT/);
  const revokedArray = Proxy.revocable(["deploy"], {});
  revokedArray.revoke();
  assert.throws(() => validateProviderAdapter({ ...adapter, capabilities: revokedArray.proxy }), /ADAPTER_CAPABILITIES_REQUIRED/);
});

test("deployment plan and provider identifiers are bounded and canonical", () => {
  for (const field of ["id", "releaseVersion", "idempotencyKey"]) {
    assert.throws(() => createDeploymentPlan(input({ [field]: "x".repeat(129) }), adapter), new RegExp("INVALID_" + field.toUpperCase()));
    assert.throws(() => createDeploymentPlan(input({ [field]: "../unsafe" }), adapter), new RegExp("INVALID_" + field.toUpperCase()));
  }
  assert.throws(() => createDeploymentPlan(input({ tenantId: "x".repeat(129) }), adapter), /INVALID_TENANT_SCOPE/);
  assert.throws(() => validateProviderAdapter({ ...adapter, id: "x".repeat(65) }), /INVALID_PROVIDER_ID/);
  assert.throws(() => validateProviderAdapter({ ...adapter, id: "../provider" }), /INVALID_PROVIDER_ID/);
  const productionInput = input({
    environment: "production",
    configurationReferences: {
      DATABASE_URL: "secret://tenant-1/production/database-url",
      APP_ORIGIN: "config://tenant-1/production/app-origin",
    },
  });
  assert.throws(() => createDeploymentPlan(productionInput, adapter, {
    ...production, changeWindowId: "../change-window",
  }), /INVALID_CHANGE_WINDOW_ID/);
  assert.throws(() => createDeploymentPlan(productionInput, adapter, {
    ...production, changeWindowId: "x".repeat(129),
  }), /INVALID_CHANGE_WINDOW_ID/);
});

test("provider capability arrays are bounded before iteration", () => {
  const oversized = [];
  oversized.length = 1000;
  assert.throws(() => validateProviderAdapter({
    ...adapter, capabilities: oversized,
  }), /ADAPTER_CAPABILITIES_REQUIRED/);
  assert.throws(() => createDeploymentPlan(input({
    requiredCapabilities: oversized,
  }), adapter), /INVALID_REQUIRED_CAPABILITIES/);
});

test("deployment configuration reference maps have a bounded entry count", () => {
  const references = {};
  for (let index = 0; index < 65; index += 1) {
    references["CONFIG_" + index] = "config://tenant-1/staging/value-" + index;
  }
  assert.throws(() => createDeploymentPlan(input({
    configurationReferences: references,
  }), adapter), /TOO_MANY_CONFIGURATION_REFERENCES/);
});


test("configuration and secret references have bounded canonical path segments", () => {
  assert.throws(() => createDeploymentPlan(input({ configurationReferences: { DATABASE_URL: "secret://tenant-1/staging/" + "x".repeat(513) } }), adapter), /RAW_SECRET_OR_INVALID_REFERENCE/);
  assert.throws(() => createDeploymentPlan(input({ configurationReferences: { APP_ORIGIN: "config://tenant-1/staging/" + "x".repeat(129) } }), adapter), /RAW_SECRET_OR_INVALID_REFERENCE/);
  for (const reference of ["secret://tenant-1/staging/../database-url", "secret://tenant-1/staging//database-url", "secret://tenant-1/staging/" + "x".repeat(129), "secret://tenant-1/staging/" + "x".repeat(513)]) assert.equal(isSecretReference(reference), false);
  assert.equal(isSecretReference("secret://tenant-1/staging/database-url"), true);
  assert.equal(isSecretReference("secret://tenant-1/development/database-url"), true);
  assert.equal(isSecretReference("secret://tenant-1/production/database-url"), true);
  assert.equal(isSecretReference("secret://tenant-1/qa/database-url"), false);
  assert.equal(isSecretReference("secret://tenant-1/unknown/database-url"), false);
  assert.equal(isSecretReference("secret://tenant-1/staging"), false);
  assert.equal(isSecretReference("secret://tenant-1/staging/database-url"), true);
  assert.equal(isSecretReference("secret://tenant one/staging/database-url"), false);
  assert.equal(isSecretReference("secret://tenant-1/staging/database-url/../other"), false);
});

test("secret reference helper requires a resource below tenant and environment scope", () => {
  for (const reference of [
    "secret://tenant-1",
    "secret://tenant-1/staging",
    "secret://tenant-1/staging/",
    "secret://tenant-1/staging/../key",
  ]) {
    assert.equal(isSecretReference(reference), false, reference);
  }
  assert.equal(isSecretReference("secret://tenant-1/staging/database-url"), true);
  assert.equal(isSecretReference("secret://tenant-1/staging/database/primary"), true);
});


test("deployment dry-run plans require an explicit timestamp and are reproducible", () => {
  const fixedContext = { now: "2026-12-27T15:00:00.000Z" };
  const first = createDeploymentPlan(input(), adapter, fixedContext);
  const second = createDeploymentPlan(input(), adapter, fixedContext);
  assert.deepEqual(second, first);
  assert.equal(first.createdAt, fixedContext.now);
  assert.throws(() => createDeploymentPlan(input(), adapter), /DEPLOYMENT_PLAN_TIMESTAMP_REQUIRED/);
});

test("requested deployment capabilities reject duplicates instead of silently normalizing them", () => {
  assert.throws(
    () => createDeploymentPlan(input({ requiredCapabilities: ["deploy", "deploy"] }), adapter, {
      now: "2026-12-27T15:00:00.000Z",
    }),
    /INVALID_REQUIRED_CAPABILITIES/,
  );
});
