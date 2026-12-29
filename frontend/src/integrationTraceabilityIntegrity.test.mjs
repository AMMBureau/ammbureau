import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const registry = JSON.parse(readFileSync(resolve(here, "integrationTraceability.json"), "utf8"));
const entries = [...registry.navigation_areas, ...registry.adjacent_ecosystem_surfaces];

function assertSafeRelativeArtifactPath(value, root, label) {
  assert.equal(typeof value, "string", label);
  assert.ok(value.length > 0, label);
  assert.equal(isAbsolute(value), false, label);
  assert.equal(value.includes("\\"), false, label);
  assert.equal(value.split("/").includes(".."), false, label);
  const target = resolve(root, value);
  const fromRoot = relative(root, target);
  assert.ok(fromRoot !== ".." && !fromRoot.startsWith(".." + sep) && !isAbsolute(fromRoot), label);
}

test("traceability registry schema and baseline identity are explicit", () => {
  assert.equal(registry.schema_version, 1);
  assert.match(registry.baseline_commit, /^[a-f0-9]{40}$/);
  assert.ok(registry.purpose.includes("Presence is not operational integration"));
  assert.ok(registry.interpretation.includes("non-production"));
});

test("all global runtime and release gates remain present and fail closed", () => {
  const expected = {
    authenticated_api_bootstrap: "NOT_ESTABLISHED",
    server_route_registration_graph: "NOT_ESTABLISHED",
    authenticated_browser_session: "NOT_CONNECTED_IN_PREVIEW",
    server_authoritative_tenant_role_chapter_scope: "REQUIRES_RUNTIME_VERIFICATION",
    consent_and_object_level_authorization: "REQUIRES_ROUTE_LEVEL_VERIFICATION",
    persisted_end_to_end_workflows: "NOT_ESTABLISHED",
    production_release: "NO-GO",
  };
  for (const [key, value] of Object.entries(expected)) {
    assert.equal(registry.global_gates[key], value, key);
  }
});

test("every surface has a unique identity and explicit unresolved acceptance", () => {
  const identities = entries.map((entry) => entry.label ?? entry.name);
  assert.equal(identities.every((value) => typeof value === "string" && value.trim().length > 0), true);
  assert.equal(new Set(identities).size, identities.length, "surface identities must not collide");

  for (const entry of entries) {
    assert.ok(Array.isArray(entry.frontend_contracts));
    assert.ok(Array.isArray(entry.server_evidence));
    assert.ok(Array.isArray(entry.missing_acceptance));
    assert.ok(entry.missing_acceptance.length > 0, entry.label ?? entry.name);
    for (const gap of entry.missing_acceptance) {
      assert.equal(typeof gap, "string");
      assert.ok(gap.trim().length > 0, entry.label ?? entry.name);
    }
  }
});

test("frontend and server evidence paths are relative, contained and unique per surface", () => {
  const frontendRoot = resolve(here);
  const serverRoot = resolve(here, "../../server");

  for (const entry of entries) {
    for (const [field, root] of [
      ["frontend_contracts", frontendRoot],
      ["server_evidence", serverRoot],
    ]) {
      const paths = entry[field];
      assert.equal(new Set(paths).size, paths.length, `${entry.label ?? entry.name}: duplicate ${field}`);
      for (const artifactPath of paths) {
        assertSafeRelativeArtifactPath(artifactPath, root, `${entry.label ?? entry.name}: ${artifactPath}`);
      }
    }
  }
});

test("all surfaces remain in declared non-production integration states", () => {
  const allowedStates = new Set([
    "preview_only",
    "client_lifecycle_contract_only",
    "policy_and_model_foundations_only",
    "policy_foundations_only",
  ]);
  for (const entry of entries) {
    assert.ok(allowedStates.has(entry.integration_state), entry.label ?? entry.name);
    assert.notEqual(entry.integration_state, "operational");
    assert.notEqual(entry.integration_state, "production_ready");
  }
});


test("every declared frontend and server evidence reference resolves to a tracked file", () => {
  const frontendRoot = resolve(here);
  const serverRoot = resolve(here, "../../server");

  for (const entry of entries) {
    for (const [field, root] of [
      ["frontend_contracts", frontendRoot],
      ["server_evidence", serverRoot],
    ]) {
      for (const artifactPath of entry[field]) {
        const target = resolve(root, artifactPath);
        assert.equal(existsSync(target), true, `${entry.label ?? entry.name}: missing ${field} artifact ${artifactPath}`);
        assert.equal(statSync(target).isFile(), true, `${entry.label ?? entry.name}: non-file ${field} artifact ${artifactPath}`);
      }
    }
  }
});
