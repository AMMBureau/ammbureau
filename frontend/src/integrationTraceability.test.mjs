import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const frontendRoot = resolve(here, "..");
const registry = JSON.parse(readFileSync(resolve(here, "integrationTraceability.json"), "utf8"));
const appSource = readFileSync(resolve(here, "App.tsx"), "utf8");
const allowedStates = new Set([
  "preview_only",
  "client_lifecycle_contract_only",
  "policy_and_model_foundations_only",
  "policy_foundations_only",
]);

test("every current preview navigation area has exactly one traceability record", () => {
  const labels = [...appSource.matchAll(/label:\s*"([^"]+)"/g)].map((match) => match[1]);
  const registered = registry.navigation_areas.map((entry) => entry.label);
  assert.deepEqual(registered, labels);
  assert.equal(new Set(registered).size, registered.length);
});

test("all traceability states remain explicitly non-production", () => {
  for (const entry of [...registry.navigation_areas, ...registry.adjacent_ecosystem_surfaces]) {
    assert.ok(allowedStates.has(entry.integration_state), entry.label ?? entry.name);
    assert.ok(Array.isArray(entry.frontend_contracts));
    assert.ok(Array.isArray(entry.server_evidence));
    assert.ok(Array.isArray(entry.missing_acceptance));
    assert.ok(entry.missing_acceptance.length > 0, entry.label ?? entry.name);
  }
  assert.equal(registry.global_gates.production_release, "NO-GO");
});

test("every referenced frontend and server artifact exists in the canonical tree", () => {
  for (const entry of [...registry.navigation_areas, ...registry.adjacent_ecosystem_surfaces]) {
    for (const relativePath of entry.frontend_contracts) {
      assert.ok(existsSync(resolve(frontendRoot, relativePath)), relativePath);
      assert.ok(existsSync(resolve(frontendRoot, relativePath.replace(/\.mjs$/, ".test.mjs"))), relativePath);
    }
    for (const relativePath of entry.server_evidence) {
      assert.ok(existsSync(resolve(frontendRoot, "../server", relativePath)), relativePath);
    }
  }
});

test("the inventory records missing global runtime gates rather than claiming integration", () => {
  assert.equal(registry.global_gates.authenticated_api_bootstrap, "NOT_ESTABLISHED");
  assert.equal(registry.global_gates.server_route_registration_graph, "NOT_ESTABLISHED");
  assert.equal(registry.global_gates.authenticated_browser_session, "NOT_CONNECTED_IN_PREVIEW");
  assert.equal(registry.global_gates.persisted_end_to_end_workflows, "NOT_ESTABLISHED");
  assert.equal(registry.navigation_areas.length, 17);
  assert.equal(registry.adjacent_ecosystem_surfaces.length, 4);
});
