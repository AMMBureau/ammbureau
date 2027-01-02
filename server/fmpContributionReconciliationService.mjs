import { createHash } from "node:crypto";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";
import { normalizeTenantScope } from "./tenantScope.mjs";

const KEYS = ["tenantScope", "actorId", "reviewerId", "reconciliationId", "contributionId", "sourceReference",
  "currency", "observedAmountMinor", "evidenceRef", "evidenceVersion", "evidenceSha256", "decision", "reasonCode", "idempotencyKey"];
const DEPENDENCIES = ["connection", "runWithTenant", "AuditLog", "NotificationOutbox",
  "FmpContributionRecord", "FmpContributionReconciliation", "verifyEvidenceReference", "authorizeIndependentReviewer"];
const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const IDEMPOTENCY = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,179}$/;
const SHA256 = /^[a-f0-9]{64}$/;

function snapshot(value, keys, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) throw new Error();
    const own = Reflect.ownKeys(value);
    if (own.length !== keys.length || own.some(k => typeof k !== "string" || !keys.includes(k))) throw new Error();
    const out = Object.create(null);
    for (const key of keys) {
      const d = Object.getOwnPropertyDescriptor(value, key);
      if (!d || !Object.hasOwn(d, "value") || !d.enumerable) throw new Error();
      out[key] = d.value;
    }
    return out;
  } catch {
    throw new TypeError(code);
  }
}

/**
 * Append an independently reviewed ACC reconciliation decision.
 * The original contribution intake remains immutable. Evidence verification and
 * reviewer authorization are injected server-side dependencies and must read
 * tenant-scoped authoritative records using the supplied MongoDB session.
 */
export async function recordFmpContributionReconciliation(input, dependencies) {
  const args = snapshot(input, KEYS, "FMP_ACC_RECONCILIATION_INPUT_INVALID");
  const deps = snapshot(dependencies, DEPENDENCIES, "FMP_ACC_RECONCILIATION_DEPENDENCIES_INVALID");
  if (typeof args.actorId !== "string" || !OBJECT_ID.test(args.actorId) ||
      typeof args.reviewerId !== "string" || !OBJECT_ID.test(args.reviewerId) ||
      args.actorId === args.reviewerId ||
      ![args.reconciliationId, args.contributionId, args.sourceReference, args.evidenceRef, args.reasonCode].every(v => typeof v === "string" && IDENTIFIER.test(v)) ||
      typeof args.idempotencyKey !== "string" || !IDEMPOTENCY.test(args.idempotencyKey) ||
      typeof args.currency !== "string" || !/^[A-Z]{3}$/.test(args.currency) ||
      !Number.isSafeInteger(args.observedAmountMinor) || args.observedAmountMinor < 1 ||
      !Number.isSafeInteger(args.evidenceVersion) || args.evidenceVersion < 1 ||
      typeof args.evidenceSha256 !== "string" || !SHA256.test(args.evidenceSha256) ||
      !["reconciled", "held", "rejected"].includes(args.decision) ||
      typeof deps.FmpContributionRecord?.findOne !== "function" ||
      typeof deps.FmpContributionReconciliation?.findOne !== "function" ||
      typeof deps.verifyEvidenceReference !== "function" ||
      typeof deps.authorizeIndependentReviewer !== "function") {
    throw new TypeError("FMP_ACC_RECONCILIATION_ARGUMENTS_INVALID");
  }
  const scope = normalizeTenantScope(args.tenantScope);
  const canonical = {
    reconciliationId: args.reconciliationId,
    contributionId: args.contributionId,
    sourceReference: args.sourceReference,
    currency: args.currency,
    observedAmountMinor: args.observedAmountMinor,
    evidenceRef: args.evidenceRef,
    evidenceVersion: args.evidenceVersion,
    evidenceSha256: args.evidenceSha256,
    decision: args.decision,
    reasonCode: args.reasonCode,
    reviewerId: args.reviewerId,
  };
  const payloadHash = createHash("sha256").update(JSON.stringify(canonical), "utf8").digest("hex");

  return commitTenantMutation({
    tenantScope: scope,
    actorId: args.actorId,
    action: "finance.contribution.reconciliation_recorded",
    targetType: "FmpContributionReconciliation",
    targetId: args.reconciliationId,
    metadata: {
      reconciliationId: args.reconciliationId,
      contributionId: args.contributionId,
      evidenceRef: args.evidenceRef,
      evidenceVersion: args.evidenceVersion,
      evidenceSha256: args.evidenceSha256,
      decision: args.decision,
      payloadHash,
      outcome: "persisted_or_replayed",
      originalContributionMutated: false,
      receiptIssued: false,
      entitlementCreated: false,
      ledgerPostingCreated: false,
      payoutInstructionCreated: false,
    },
    notifications: [],
    mutate: async ({ session, tenantId, actorId }) => {
      const priorQuery = deps.FmpContributionReconciliation.findOne({ tenantId, idempotencyKey: args.idempotencyKey });
      if (!priorQuery || typeof priorQuery.maxTimeMS !== "function" || typeof priorQuery.session !== "function") {
        throw new TypeError("FMP_ACC_RECONCILIATION_QUERY_INVALID");
      }
      const prior = await priorQuery.maxTimeMS(10_000).session(session);
      if (prior) {
        if (prior.payloadHash !== payloadHash || prior.reconciliationId !== args.reconciliationId) {
          throw new Error("FMP_ACC_RECONCILIATION_IDEMPOTENCY_CONFLICT");
        }
        return Object.freeze({ reconciliationId: args.reconciliationId, persisted: true, duplicate: true,
          decision: prior.decision, originalContributionMutated: false, receiptIssued: false,
          entitlementCreated: false, ledgerPostingCreated: false, payoutInstructionCreated: false });
      }

      const contributionQuery = deps.FmpContributionRecord.findOne({
        tenantId, contributionId: args.contributionId,
      });
      if (!contributionQuery || typeof contributionQuery.maxTimeMS !== "function" || typeof contributionQuery.session !== "function") {
        throw new TypeError("FMP_ACC_CONTRIBUTION_QUERY_INVALID");
      }
      const contribution = await contributionQuery.maxTimeMS(10_000).session(session);
      if (!contribution) throw new Error("FMP_ACC_CONTRIBUTION_NOT_FOUND");
      if (String(contribution.tenantId) !== tenantId || contribution.contributionId !== args.contributionId) {
        throw new Error("FMP_ACC_CONTRIBUTION_SCOPE_MISMATCH");
      }
      if (contribution.status !== "received_unreconciled" || contribution.evidenceVerified !== false ||
          contribution.reconciliationVerified !== false) {
        throw new Error("FMP_ACC_CONTRIBUTION_NOT_ELIGIBLE_FOR_RECONCILIATION");
      }
      if (contribution.sourceReference !== args.sourceReference || contribution.currency !== args.currency) {
        throw new Error("FMP_ACC_SOURCE_OR_CURRENCY_MISMATCH");
      }
      if (args.decision === "reconciled" && contribution.amountMinor !== args.observedAmountMinor) {
        throw new Error("FMP_ACC_AMOUNT_MISMATCH");
      }
      const authorized = await deps.authorizeIndependentReviewer({
        session, tenantId, contributionId: args.contributionId, actorId, reviewerId: args.reviewerId,
      });
      if (authorized !== true) throw new Error("FMP_ACC_INDEPENDENT_REVIEWER_NOT_AUTHORIZED");
      const evidence = await deps.verifyEvidenceReference({
        session, tenantId, contributionId: args.contributionId, evidenceRef: args.evidenceRef,
        version: args.evidenceVersion, sha256: args.evidenceSha256, sourceReference: args.sourceReference,
        currency: args.currency, amountMinor: args.observedAmountMinor,
      });
      if (evidence !== true) throw new Error("FMP_ACC_EVIDENCE_NOT_VERIFIED");

      const document = new deps.FmpContributionReconciliation({
        tenantId,
        ...canonical,
        expectedAmountMinor: contribution.amountMinor,
        recordedBy: actorId,
        reviewedBy: args.reviewerId,
        idempotencyKey: args.idempotencyKey,
        payloadHash,
      });
      await document.save({ session });
      return Object.freeze({ reconciliationId: args.reconciliationId, persisted: true, duplicate: false,
        decision: args.decision, originalContributionMutated: false, receiptIssued: false,
        entitlementCreated: false, ledgerPostingCreated: false, payoutInstructionCreated: false });
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });
}
