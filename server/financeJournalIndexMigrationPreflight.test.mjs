import test from "node:test";
import assert from "node:assert/strict";
import {
  buildFinanceJournalDuplicatePreflightPipelines,
  evaluateFinanceJournalIndexMigrationPreflight,
} from "./financeJournalIndexMigrationPreflight.mjs";

const clean = (overrides = {}) => ({
  journalIdDuplicateGroups: 0,
  idempotencyKeyDuplicateGroups: 0,
  reversalDuplicateGroups: 0,
  documentsMissingTenantId: 0,
  existingIndexDefinitionsVerified: true,
  backupVerified: true,
  ...overrides,
});

test("builds tenant-scoped duplicate checks and excludes reversal rows without string references", () => {
  const checks = buildFinanceJournalDuplicatePreflightPipelines();
  assert.deepEqual(checks.map(item => item.check), ["journalId", "idempotencyKey", "reversalOfJournalId"]);
  for (const item of checks) {
    assert.deepEqual(item.pipeline[1].$group._id, { tenantId: "$tenantId", value: "$" + item.check });
    assert.deepEqual(item.pipeline[2].$match, { duplicateCount: { $gt: 1 } });
    assert.deepEqual(item.pipeline[3].$project, { _id: 0, duplicateGroup: { $literal: true } });
  }
  assert.deepEqual(checks[2].pipeline[0].$match, { reversalOfJournalId: { $type: "string" } });
  assert.deepEqual(checks[0].pipeline[0].$match, {});
});

test("clears preflight only when duplicate, tenant coverage, index-definition and backup gates all pass", () => {
  const report = evaluateFinanceJournalIndexMigrationPreflight(clean());
  assert.equal(report.status, "preflight_clear");
  assert.equal(report.migrationEligible, true);
  assert.equal(report.indexCreationAuthorized, false);
  assert.equal(report.dataMutationPerformed, false);
  assert.equal(report.replicaSetConcurrencyVerificationRequired, true);
  assert.equal(report.explicitOperatorApprovalRequired, true);
});

test("fails closed for every duplicate class, missing tenant scope, unverified indexes or backup", () => {
  const cases = [
    [{ journalIdDuplicateGroups: 1 }, "journal_id_duplicates"],
    [{ idempotencyKeyDuplicateGroups: 2 }, "idempotency_key_duplicates"],
    [{ reversalDuplicateGroups: 1 }, "reversal_duplicates"],
    [{ documentsMissingTenantId: 1 }, "documents_missing_tenant_id"],
    [{ existingIndexDefinitionsVerified: false }, "existing_index_definitions_unverified"],
    [{ backupVerified: false }, "verified_backup_missing"],
  ];
  for (const [overrides, blocker] of cases) {
    const report = evaluateFinanceJournalIndexMigrationPreflight(clean(overrides));
    assert.equal(report.status, "blocked");
    assert.equal(report.migrationEligible, false);
    assert.ok(report.blockers.includes(blocker));
    assert.equal(report.indexCreationAuthorized, false);
    assert.equal(report.dataMutationPerformed, false);
  }
});

test("rejects malformed counts, missing fields, unknown keys and accessor properties without invoking getters", () => {
  assert.throws(() => evaluateFinanceJournalIndexMigrationPreflight(clean({ journalIdDuplicateGroups: -1 })), /INPUT_INVALID/);
  assert.throws(() => evaluateFinanceJournalIndexMigrationPreflight(clean({ reversalDuplicateGroups: 1.5 })), /INPUT_INVALID/);
  assert.throws(() => evaluateFinanceJournalIndexMigrationPreflight({}), /INPUT_INVALID/);
  assert.throws(() => evaluateFinanceJournalIndexMigrationPreflight(clean({ extra: true })), /INPUT_INVALID/);
  let reads = 0;
  const hostile = clean();
  Object.defineProperty(hostile, "backupVerified", {
    enumerable: true, get() { reads += 1; return true; },
  });
  assert.throws(() => evaluateFinanceJournalIndexMigrationPreflight(hostile), /INPUT_INVALID/);
  assert.equal(reads, 0);
});
