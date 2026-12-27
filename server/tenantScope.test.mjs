import test from "node:test";
import assert from "node:assert/strict";
import { normalizeTenantScope } from "./tenantScope.mjs";

test("normalizes and freezes a valid tenant scope", () => {
  const input = { tenantId: "tenant-1", tenantSlug: "alpha", demoBatchId: "batch-1" };
  const result = normalizeTenantScope(input);
  assert.deepEqual(result, input);
  assert.equal(Object.isFrozen(result), true);
  input.tenantId = "tenant-2";
  assert.equal(result.tenantId, "tenant-1");
});

test("rejects malformed, inherited, accessor-backed and unknown scope data", () => {
  assert.throws(() => normalizeTenantScope(null), { name: "TypeError", message: "INVALID_TENANT_SCOPE" });
  assert.throws(() => normalizeTenantScope({ tenantId: "tenant-1" }), { name: "TypeError", message: "INVALID_TENANT_SCOPE" });
  assert.throws(() => normalizeTenantScope({ tenantId: "tenant-1", tenantSlug: "alpha", extra: true }), { name: "TypeError", message: "INVALID_TENANT_SCOPE" });
  const inherited = Object.assign(Object.create({ tenantId: "tenant-1" }), { tenantSlug: "alpha" });
  assert.throws(() => normalizeTenantScope(inherited), { name: "TypeError", message: "INVALID_TENANT_SCOPE" });
  const accessor = { tenantId: "tenant-1", tenantSlug: "alpha" };
  Object.defineProperty(accessor, "demoBatchId", { enumerable: true, get() { throw new Error("must not execute"); } });
  assert.throws(() => normalizeTenantScope(accessor), { name: "TypeError", message: "INVALID_TENANT_SCOPE" });
});

test("normalizes hostile Proxy reflection traps to a fail-closed tenant denial", () => {
  const handlers = [
    { getPrototypeOf() { throw new Error("proxy trap"); } },
    { ownKeys() { throw new Error("proxy trap"); } },
    { getOwnPropertyDescriptor() { throw new Error("proxy trap"); } },
  ];
  for (const handler of handlers) {
    const input = new Proxy({ tenantId: "tenant-1", tenantSlug: "alpha" }, handler);
    assert.throws(() => normalizeTenantScope(input), {
      name: "TypeError", message: "INVALID_TENANT_SCOPE",
    });
  }
});

test("rejects revoked Proxy scopes with the stable denial", () => {
  const revoked = Proxy.revocable({ tenantId: "tenant-1", tenantSlug: "alpha" }, {});
  revoked.revoke();
  assert.throws(() => normalizeTenantScope(revoked.proxy), {
    name: "TypeError", message: "INVALID_TENANT_SCOPE",
  });
});

test("rejects non-canonical tenant IDs, malformed slugs and unsafe demo batch IDs", () => {
  for (const tenantId of [" tenant-1", "tenant-1 ", "tenant/1", "tenant\\n1", "x".repeat(129)]) {
    assert.throws(() => normalizeTenantScope({ tenantId, tenantSlug: "alpha" }), {
      name: "TypeError", message: "INVALID_TENANT_SCOPE",
    });
  }
  for (const tenantSlug of ["Alpha", "a", "alpha/", "-alpha", "alpha-", "x".repeat(49)]) {
    assert.throws(() => normalizeTenantScope({ tenantId: "tenant-1", tenantSlug }), {
      name: "TypeError", message: "INVALID_TENANT_SCOPE",
    });
  }
  for (const demoBatchId of [" batch-1", "batch-1 ", "../batch", "x".repeat(129)]) {
    assert.throws(() => normalizeTenantScope({
      tenantId: "tenant-1", tenantSlug: "alpha", demoBatchId,
    }), { name: "TypeError", message: "INVALID_TENANT_SCOPE" });
  }
});
