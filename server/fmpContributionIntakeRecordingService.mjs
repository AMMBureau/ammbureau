import { createHash } from "node:crypto";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";
import { assertContributionIntakeSnapshot } from "./fmpContributionIntakePolicy.mjs";
import { normalizeTenantScope } from "./tenantScope.mjs";

const INPUT_KEYS = [
  "tenantScope", "actorId", "contributionId", "partnerId", "agreementId", "packageId",
  "packageVersion", "contributionType", "currency", "amountMinor", "status",
  "sourceReference", "receivedAt", "evidenceRefs", "restrictionCode", "idempotencyKey", "signal",
];
const DEPENDENCY_KEYS = ["connection", "runWithTenant", "AuditLog", "NotificationOutbox", "FmpContributionRecord"];
const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
const IDENTIFIER = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const IDEMPOTENCY = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,179}$/;

function throwIfAborted(signal) {
  if (signal?.aborted) {
    throw signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
  }
}

function snapshotRecord(value, keys, code, optionalKeys = []) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const ownKeys = Reflect.ownKeys(value);
    const requiredKeys = keys.filter(key => !optionalKeys.includes(key));
    if (ownKeys.some(key => typeof key !== "string" || !keys.includes(key)) ||
        requiredKeys.some(key => !ownKeys.includes(key))) throw new Error();
    const result = Object.create(null);
    for (const key of keys) {
      if (optionalKeys.includes(key) && !ownKeys.includes(key)) continue;
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    throw new TypeError(code);
  }
}

/**
 * Persist one immutable tenant-scoped ACC intake record with transactional audit.
 * This records a submitted claim and its evidence references only; it does not
 * authenticate a bank/provider event, reconcile funds, issue a receipt, create
 * an entitlement, post a ledger entry or initiate a payout.
 */
export async function recordFmpContributionIntake(input, dependencies) {
  const args = snapshotRecord(input, INPUT_KEYS, "FMP_ACC_RECORD_INPUT_INVALID", ["signal"]);
  const deps = snapshotRecord(dependencies, DEPENDENCY_KEYS, "FMP_ACC_RECORD_DEPENDENCIES_INVALID");
  if ((args.signal !== undefined && !(args.signal instanceof AbortSignal)) ||
      typeof args.actorId !== "string" || !OBJECT_ID.test(args.actorId) ||
      typeof args.contributionId !== "string" || !IDENTIFIER.test(args.contributionId) ||
      typeof args.idempotencyKey !== "string" || !IDEMPOTENCY.test(args.idempotencyKey) ||
      !["proposed", "evidence_pending", "received_unreconciled"].includes(args.status) ||
      typeof deps.FmpContributionRecord !== "function" ||
      typeof deps.FmpContributionRecord.findOne !== "function") {
    throw new TypeError("FMP_ACC_RECORD_ARGUMENTS_INVALID");
  }
  const scope = normalizeTenantScope(args.tenantScope);
  const intake = assertContributionIntakeSnapshot({
    contributionId: args.contributionId,
    tenantId: scope.tenantId,
    partnerId: args.partnerId,
    agreementId: args.agreementId,
    packageId: args.packageId,
    packageVersion: args.packageVersion,
    contributionType: args.contributionType,
    currency: args.currency,
    amountMinor: args.amountMinor,
    status: args.status,
    sourceReference: args.sourceReference,
    receivedAt: args.receivedAt,
    evidenceRefs: args.evidenceRefs,
    restrictionCode: args.restrictionCode,
    recordedBy: args.actorId,
  });
  const canonical = {
    contributionId: intake.contributionId,
    partnerId: intake.partnerId,
    agreementId: intake.agreementId,
    packageId: intake.packageId,
    packageVersion: intake.packageVersion,
    contributionType: intake.contributionType,
    currency: intake.currency,
    amountMinor: intake.amountMinor,
    status: intake.status,
    sourceReference: intake.sourceReference,
    receivedAt: intake.receivedAt,
    evidenceRefs: intake.evidenceRefs,
    restrictionCode: intake.restrictionCode,
  };
  const payloadHash = createHash("sha256").update(JSON.stringify(canonical), "utf8").digest("hex");

  return commitTenantMutation({
    tenantScope: scope,
    actorId: args.actorId,
    action: "finance.contribution.intake_recorded",
    targetType: "FmpContributionRecord",
    targetId: args.contributionId,
    metadata: {
      contributionId: args.contributionId,
      partnerId: args.partnerId,
      packageId: args.packageId,
      packageVersion: args.packageVersion,
      contributionType: args.contributionType,
      currency: args.currency,
      amountMinor: args.amountMinor,
      payloadHash,
      outcome: "persisted_or_replayed",
      evidenceVerified: false,
      reconciliationVerified: false,
    },
    notifications: [],
    signal: args.signal,
    mutate: async ({ session, tenantId, actorId, signal }) => {
      throwIfAborted(signal);
      const query = deps.FmpContributionRecord.findOne({
        tenantId,
        $or: [{ idempotencyKey: args.idempotencyKey }, { contributionId: args.contributionId }],
      });
      if (!query || typeof query.select !== "function" || typeof query.maxTimeMS !== "function" || typeof query.session !== "function" || typeof query.lean !== "function") {
        throw new TypeError("FMP_ACC_RECORD_QUERY_INVALID");
      }
      const existing = await query
        .select({ tenantId: 1, idempotencyKey: 1, contributionId: 1, payloadHash: 1 })
        .maxTimeMS(10_000).session(session).lean();
      // Stop before conflict processing or persistence if the request was cancelled
      // while the bounded tenant-scoped lookup was in flight.
      throwIfAborted(signal);
      if (existing) {
        if (existing.idempotencyKey !== args.idempotencyKey ||
            existing.contributionId !== args.contributionId ||
            existing.payloadHash !== payloadHash) {
          throw new Error("FMP_ACC_IDEMPOTENCY_CONFLICT");
        }
        return Object.freeze({
          contributionId: args.contributionId,
          payloadHash,
          persisted: true,
          duplicate: true,
          evidenceVerified: false,
          reconciliationVerified: false,
          liveFundsAcceptanceEnabled: false,
          receiptIssued: false,
          entitlementCreated: false,
          ledgerPostingCreated: false,
          payoutInstructionCreated: false,
        });
      }
      throwIfAborted(signal);
      const document = new deps.FmpContributionRecord({
        tenantId,
        ...canonical,
        idempotencyKey: args.idempotencyKey,
        payloadHash,
        evidenceVerified: false,
        reconciliationVerified: false,
        createdBy: actorId,
      });
      await document.save({ session });
      // If cancellation arrives during the write, reject the callback so the
      // enclosing transaction rolls back both the intake record and its audit.
      throwIfAborted(signal);
      return Object.freeze({
        contributionId: args.contributionId,
        payloadHash,
        persisted: true,
        duplicate: false,
        evidenceVerified: false,
        reconciliationVerified: false,
        liveFundsAcceptanceEnabled: false,
        receiptIssued: false,
        entitlementCreated: false,
        ledgerPostingCreated: false,
        payoutInstructionCreated: false,
      });
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });
}
