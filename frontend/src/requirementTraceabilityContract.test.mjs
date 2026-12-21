import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const registerPath = resolve(here, "../../recovery/evidence/AMMB_97_REQUIREMENT_SOURCE_CROSSWALK_ROUND23_2026-12-10.json");
const register = JSON.parse(readFileSync(registerPath, "utf8"));
const expectedArchiveSha256 = "84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471";

test("the canonical traceability crosswalk contains exactly AMMB-001 through AMMB-097 once", () => {
  assert.equal(register.summary.requirements, 97);
  assert.equal(register.requirements.length, 97);
  const ids = register.requirements.map((row) => row.id);
  assert.equal(new Set(ids).size, 97);
  assert.deepEqual(ids, Array.from({ length: 97 }, (_, index) => `AMMB-${String(index + 1).padStart(3, "0")}`));
});

test("the priority, workstream and roadmap totals reconcile with the 97-row register", () => {
  assert.deepEqual(
    { p0: register.summary.p0, p1: register.summary.p1, p2: register.summary.p2 },
    { p0: 26, p1: 56, p2: 15 },
  );
  assert.equal(register.summary.p0 + register.summary.p1 + register.summary.p2, register.requirements.length);
  assert.equal(register.summary.workstreams, 26);
  assert.equal(register.summary.roadmap_phases, 7);
});

test("candidate evidence is never promoted to canonical integration or acceptance", () => {
  assert.equal(register.candidate.sha256, expectedArchiveSha256);
  assert.equal(register.candidate.isolated, true);
  assert.equal(register.canonical_main.application_source_integrated, false);
  assert.equal(register.canonical_main.production_release, "NO-GO");
  assert.equal(register.summary.accepted, 0);
  assert.equal(register.summary.production_certified, 0);
  for (const row of register.requirements) {
    assert.equal(row.current_evidence_state, "UNVERIFIED — NOT ACCEPTED", row.id);
    assert.equal(row.canonical_main_integrated, false, row.id);
  }
});

test("every requirement has explicit source, test, acceptance and gap fields", () => {
  for (const row of register.requirements) {
    assert.ok(row.title.trim(), row.id);
    assert.ok(row.acceptance_criteria.trim(), row.id);
    assert.ok(row.candidate_source_evidence.trim(), row.id);
    assert.ok(row.source_path_mentions.length > 0, row.id);
    assert.ok(row.candidate_test_evidence.trim(), row.id);
    assert.ok(row.test_path_mentions.length > 0, row.id);
    assert.ok(row.assessment_and_gaps.trim(), row.id);
    assert.ok(row.mapping_report.startsWith("docs/"), row.id);
  }
});

test("the Round23 candidate file index has unique paths and well-formed SHA-256 records", () => {
  assert.equal(register.candidate_file_hashes.length, 90);
  const paths = register.candidate_file_hashes.map((entry) => entry.path);
  assert.equal(new Set(paths).size, paths.length);
  for (const entry of register.candidate_file_hashes) {
    assert.ok(entry.path.length > 0);
    assert.ok(Number.isSafeInteger(entry.bytes) && entry.bytes >= 0, entry.path);
    assert.match(entry.sha256, /^[a-f0-9]{64}$/, entry.path);
    assert.equal(entry.candidate, "Round23", entry.path);
  }
});
