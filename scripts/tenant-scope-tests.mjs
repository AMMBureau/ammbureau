import test from "node:test";
import assert from "node:assert/strict";
import { normalizeTenantScope } from "../server/tenantScope.mjs";

test("normalizes valid tenant scope into an immutable snapshot", () => {
  const input = { tenantId: "tenant-1", tenantSlug: "nansana-bureau", demoBatchId: "demo-1" };
  const scope = normalizeTenantScope(input);
  assert.deepEqual(scope, input);
  assert.equal(Object.isFrozen(scope), true);
  input.tenantId = "tenant-2";
  input.demoBatchId = "demo-2";
  assert.equal(scope.tenantId, "tenant-1");
  assert.equal(scope.demoBatchId, "demo-1");
});

test("rejects inherited tenant identity and slug", () => {
  const inherited = Object.assign(Object.create({ tenantId: "tenant-1" }), { tenantSlug: "bureau" });
  assert.throws(() => normalizeTenantScope(inherited), /INVALID_TENANT_SCOPE/);
  const inheritedSlug = Object.assign(Object.create({ tenantSlug: "bureau" }), { tenantId: "tenant-1" });
  assert.throws(() => normalizeTenantScope(inheritedSlug), /INVALID_TENANT_SCOPE/);
});

test("rejects accessor-backed tenant fields without invoking getters", () => {
  let calls = 0;
  const scope = { tenantSlug: "bureau" };
  Object.defineProperty(scope, "tenantId", {
    enumerable: true,
    get() { calls += 1; return "tenant-1"; },
  });
  assert.throws(() => normalizeTenantScope(scope), /INVALID_TENANT_SCOPE/);
  assert.equal(calls, 0);
});

test("rejects class instances, arrays, unknown keys and invalid demo batch identifiers", () => {
  class TenantContext {
    constructor() { this.tenantId = "tenant-1"; this.tenantSlug = "bureau"; }
  }
  assert.throws(() => normalizeTenantScope(new TenantContext()), /INVALID_TENANT_SCOPE/);
  assert.throws(() => normalizeTenantScope([]), /INVALID_TENANT_SCOPE/);
  assert.throws(() => normalizeTenantScope({ tenantId: "tenant-1", tenantSlug: "bureau", admin: true }), /INVALID_TENANT_SCOPE/);
  assert.throws(() => normalizeTenantScope({ tenantId: "tenant-1", tenantSlug: "bureau", demoBatchId: "" }), /INVALID_TENANT_SCOPE/);
  assert.throws(() => normalizeTenantScope({ tenantId: " ", tenantSlug: "bureau" }), /INVALID_TENANT_SCOPE/);
  assert.throws(() => normalizeTenantScope({ tenantId: "tenant-1", tenantSlug: 1 }), /INVALID_TENANT_SCOPE/);
});

test("accepts null-prototype tenant scopes with explicit own data properties", () => {
  const scope = Object.assign(Object.create(null), { tenantId: "tenant-1", tenantSlug: "bureau" });
  assert.deepEqual(normalizeTenantScope(scope), { tenantId: "tenant-1", tenantSlug: "bureau" });
});


test("rejects non-enumerable tenant authority fields", () => {
  const hiddenTenant = { tenantSlug: "bureau" };
  Object.defineProperty(hiddenTenant, "tenantId", {
    value: "tenant-1", enumerable: false, configurable: true,
  });
  assert.throws(() => normalizeTenantScope(hiddenTenant), /INVALID_TENANT_SCOPE/);

  const hiddenSlug = { tenantId: "tenant-1" };
  Object.defineProperty(hiddenSlug, "tenantSlug", {
    value: "bureau", enumerable: false, configurable: true,
  });
  assert.throws(() => normalizeTenantScope(hiddenSlug), /INVALID_TENANT_SCOPE/);

  const hiddenOptional = { tenantId: "tenant-1", tenantSlug: "bureau" };
  Object.defineProperty(hiddenOptional, "demoBatchId", {
    value: "demo-1", enumerable: false, configurable: true,
  });
  assert.throws(() => normalizeTenantScope(hiddenOptional), /INVALID_TENANT_SCOPE/);
});
