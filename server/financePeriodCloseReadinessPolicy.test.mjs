import test from "node:test";
import assert from "node:assert/strict";
import { evaluateFinancePeriodCloseReadiness } from "./financePeriodCloseReadinessPolicy.mjs";

const input = (overrides = {}) => ({
  tenantId: "tenant-a",
  periodStart: "2026-01-01T00:00:00.000Z",
  periodEnd: "2026-02-01T00:00:00.000Z",
  openJournalCount: 0,
  unbalancedJournalCount: 0,
  pendingReversalCount: 0,
  unreconciledStatementLineCount: 0,
  unresolvedDisputeCount: 0,
  unapprovedEntryCount: 0,
  backupVerified: true,
  restoreRehearsalVerified: true,
  auditChainVerified: true,
  tenantIsolationVerified: true,
  accountingApprovalVerified: true,
  complianceApprovalVerified: true,
  approvalActorIds: ["finance-approver-a", "finance-approver-b"],
  ...overrides,
});

test("marks a period eligible only when every reconciliation, control and dual-approval gate passes", () => {
  const result = evaluateFinancePeriodCloseReadiness(input());
  assert.equal(result.eligibleForControlledClose, true);
  assert.deepEqual(result.blockers, []);
  assert.equal(result.distinctApprovalCount, 2);
  assert.equal(result.periodClosed, false);
  assert.equal(result.journalMutationPerformed, false);
  assert.equal(result.balanceMutationPerformed, false);
  assert.equal(result.fundMovementPerformed, false);
  assert.equal(result.explicitCloseCommandRequired, true);
});

test("reports all unresolved accounting and evidence blockers without leaking ledger records", () => {
  const result = evaluateFinancePeriodCloseReadiness(input({
    openJournalCount: 2,
    unbalancedJournalCount: 1,
    pendingReversalCount: 1,
    unreconciledStatementLineCount: 3,
    unresolvedDisputeCount: 1,
    unapprovedEntryCount: 2,
    backupVerified: false,
    restoreRehearsalVerified: false,
    auditChainVerified: false,
    tenantIsolationVerified: false,
    accountingApprovalVerified: false,
    complianceApprovalVerified: false,
    approvalActorIds: ["finance-approver-a"],
  }));
  assert.equal(result.eligibleForControlledClose, false);
  assert.ok(result.blockers.includes("open_journals"));
  assert.ok(result.blockers.includes("unbalanced_journals"));
  assert.ok(result.blockers.includes("pending_reversals"));
  assert.ok(result.blockers.includes("unreconciled_statement_lines"));
  assert.ok(result.blockers.includes("unresolved_disputes"));
  assert.ok(result.blockers.includes("unapproved_entries"));
  assert.ok(result.blockers.includes("backup_verified"));
  assert.ok(result.blockers.includes("restore_rehearsal_verified"));
  assert.ok(result.blockers.includes("dual_control_missing"));
  assert.equal(Object.hasOwn(result, "journalIds"), false);
  assert.equal(Object.hasOwn(result, "accountNumbers"), false);
});

test("rejects invalid period ranges, counts, evidence and duplicate approvers", () => {
  assert.throws(() => evaluateFinancePeriodCloseReadiness(input({
    periodEnd: "2025-12-31T00:00:00.000Z",
  })), /PERIOD_INVALID/);
  assert.throws(() => evaluateFinancePeriodCloseReadiness(input({ openJournalCount: -1 })), /COUNT_INVALID/);
  assert.throws(() => evaluateFinancePeriodCloseReadiness(input({ openJournalCount: 1.5 })), /COUNT_INVALID/);
  assert.throws(() => evaluateFinancePeriodCloseReadiness(input({ backupVerified: "yes" })), /EVIDENCE_INVALID/);
  const duplicateApprovers = evaluateFinancePeriodCloseReadiness(input({
    approvalActorIds: ["same-actor", "same-actor"],
  }));
  assert.equal(duplicateApprovers.eligibleForControlledClose, false);
  assert.ok(duplicateApprovers.blockers.includes("dual_control_missing"));
});

test("rejects unknown fields and accessor properties without invoking getters", () => {
  assert.throws(() => evaluateFinancePeriodCloseReadiness(input({ extra: true })), /INPUT_INVALID/);
  const hostile = input();
  let reads = 0;
  Object.defineProperty(hostile, "accountingApprovalVerified", {
    enumerable: true, get() { reads += 1; return true; },
  });
  assert.throws(() => evaluateFinancePeriodCloseReadiness(hostile), /INPUT_INVALID/);
  assert.equal(reads, 0);
});
