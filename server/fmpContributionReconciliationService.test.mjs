import test from "node:test";
import assert from "node:assert/strict";
import { recordFmpContributionReconciliation } from "./fmpContributionReconciliationService.mjs";

const actorId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const reviewerId = "bbbbbbbbbbbbbbbbbbbbbbbb";
const input = () => ({
  tenantScope: { tenantId: "cccccccccccccccccccccccc" },
  actorId,
  reviewerId,
  reconciliationId: "rec-001",
  contributionId: "con-001",
  sourceReference: "bank-ref-001",
  currency: "USD",
  observedAmountMinor: 12500,
  evidenceRef: "evidence-001",
  evidenceVersion: 1,
  evidenceSha256: "a".repeat(64),
  decision: "reconciled",
  reasonCode: "statement_matched",
  idempotencyKey: "reconciliation-key-001",
});
const dependencies = () => ({
  connection: {},
  runWithTenant() {},
  AuditLog: {},
  NotificationOutbox: {},
  FmpContributionRecord: {},
  FmpContributionReconciliation: {},
  verifyEvidenceReference() {},
  authorizeIndependentReviewer() {},
});

test("rejects self-review before transaction or database access", async () => {
  const args = input();
  args.reviewerId = args.actorId;
  await assert.rejects(
    recordFmpContributionReconciliation(args, dependencies()),
    { code: undefined, message: "FMP_ACC_RECONCILIATION_ARGUMENTS_INVALID" },
  );
});

test("rejects malformed evidence digest before transaction or database access", async () => {
  const args = input();
  args.evidenceSha256 = "not-a-digest";
  await assert.rejects(
    recordFmpContributionReconciliation(args, dependencies()),
    { message: "FMP_ACC_RECONCILIATION_ARGUMENTS_INVALID" },
  );
});

test("rejects unsafe minor-unit amount before transaction or database access", async () => {
  const args = input();
  args.observedAmountMinor = Number.MAX_SAFE_INTEGER + 1;
  await assert.rejects(
    recordFmpContributionReconciliation(args, dependencies()),
    { message: "FMP_ACC_RECONCILIATION_ARGUMENTS_INVALID" },
  );
});

test("rejects dependency objects with unexpected keys", async () => {
  const deps = dependencies();
  deps.untrusted = true;
  await assert.rejects(
    recordFmpContributionReconciliation(input(), deps),
    { message: "FMP_ACC_RECONCILIATION_DEPENDENCIES_INVALID" },
  );
});
