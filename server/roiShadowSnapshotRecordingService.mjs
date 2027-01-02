import { createHash } from "node:crypto";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";
import { calculateSyntheticRoiShadow } from "./roiShadowCalculator.mjs";

const INPUT_KEYS = [
  "tenantScope", "actorId", "scenarioId", "formulaVersion", "currency",
  "calculationDate", "syntheticOnly", "grossRevenueMinor", "refundsMinor",
  "eligibleCostsMinor", "feesMinor", "withholdingMinor", "reserveMinor",
  "distributablePoolMinor", "partners",
];
const DEPENDENCY_KEYS = [
  "connection", "runWithTenant", "AuditLog", "NotificationOutbox", "RoiShadowSnapshot",
];
const OBJECT_ID = /^[a-fA-F0-9]{24}$/;

function snapshotRecord(value, keys, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const ownKeys = Reflect.ownKeys(value);
    if (ownKeys.length !== keys.length || ownKeys.some(key =>
      typeof key !== "string" || !keys.includes(key))) throw new Error();
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      Object.defineProperty(output, key, { value: descriptor.value, enumerable: true });
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}

/**
 * Persist an immutable, tenant-scoped synthetic ROI calculation snapshot.
 * The calculation, version lookup, snapshot insert and audit receipt share one
 * tenant transaction. This service cannot create a payable entitlement or payout.
 *
 * The caller must derive tenantScope and actorId from authenticated server context.
 * The injected connection must support MongoDB transactions; the unique snapshot
 * version index remains the final concurrent-writer guard.
 */
export async function recordSyntheticRoiShadowSnapshot(input, dependencies) {
  const args = snapshotRecord(input, INPUT_KEYS, "FMP_ROI_SNAPSHOT_INPUT_INVALID");
  const deps = snapshotRecord(dependencies, DEPENDENCY_KEYS, "FMP_ROI_SNAPSHOT_DEPENDENCIES_INVALID");
  if (typeof args.actorId !== "string" || !OBJECT_ID.test(args.actorId) ||
      typeof deps.RoiShadowSnapshot?.findOne !== "function" ||
      typeof deps.RoiShadowSnapshot?.prototype?.save !== "function") {
    throw new TypeError("FMP_ROI_SNAPSHOT_ARGUMENTS_INVALID");
  }

  const scenario = {
    scenarioId: args.scenarioId,
    formulaVersion: args.formulaVersion,
    currency: args.currency,
    calculationDate: args.calculationDate,
    syntheticOnly: args.syntheticOnly,
    grossRevenueMinor: args.grossRevenueMinor,
    refundsMinor: args.refundsMinor,
    eligibleCostsMinor: args.eligibleCostsMinor,
    feesMinor: args.feesMinor,
    withholdingMinor: args.withholdingMinor,
    reserveMinor: args.reserveMinor,
    distributablePoolMinor: args.distributablePoolMinor,
    partners: args.partners,
  };
  const result = calculateSyntheticRoiShadow(scenario);
  const inputHash = createHash("sha256").update(JSON.stringify(scenario), "utf8").digest("hex");
  const resultHash = createHash("sha256").update(JSON.stringify(result), "utf8").digest("hex");
  const inputs = {
    grossRevenueMinor: scenario.grossRevenueMinor,
    refundsMinor: scenario.refundsMinor,
    eligibleCostsMinor: scenario.eligibleCostsMinor,
    feesMinor: scenario.feesMinor,
    withholdingMinor: scenario.withholdingMinor,
    reserveMinor: scenario.reserveMinor,
    distributablePoolMinor: scenario.distributablePoolMinor,
    partners: scenario.partners,
  };

  return commitTenantMutation({
    tenantScope: args.tenantScope,
    actorType: "user",
    actorId: args.actorId,
    action: "finance.roi.shadow_snapshot_recorded",
    targetType: "RoiShadowSnapshot",
    targetId: args.scenarioId,
    metadata: {
      formulaVersion: result.formulaVersion,
      inputHash,
      resultHash,
      mode: result.mode,
      outcome: "persisted_or_replayed",
    },
    notifications: [],
    mutate: async ({ session, tenantId, actorId }) => {
      const filter = {
        tenantId,
        scenarioId: result.scenarioId,
        formulaVersion: result.formulaVersion,
        inputHash,
      };
      const replayQuery = deps.RoiShadowSnapshot.findOne(filter);
      if (!replayQuery || typeof replayQuery.select !== "function" ||
          typeof replayQuery.maxTimeMS !== "function" ||
          typeof replayQuery.session !== "function" ||
          typeof replayQuery.lean !== "function") {
        throw new TypeError("FMP_ROI_SNAPSHOT_QUERY_INVALID");
      }
      const replay = await replayQuery
        .select({ tenantId: 1, scenarioId: 1, formulaVersion: 1, inputHash: 1, resultHash: 1, snapshotVersion: 1 })
        .maxTimeMS(10_000)
        .session(session)
        .lean();
      if (replay) {
        if (replay.resultHash !== resultHash) throw new Error("FMP_ROI_SNAPSHOT_HASH_CONFLICT");
        return Object.freeze({
          scenarioId: result.scenarioId,
          snapshotVersion: replay.snapshotVersion,
          inputHash,
          resultHash,
          persisted: true,
          duplicate: true,
          mode: "synthetic_shadow_only",
          payoutInstructionCreated: false,
        });
      }

      const latestQuery = deps.RoiShadowSnapshot.findOne({
        tenantId,
        scenarioId: result.scenarioId,
        formulaVersion: result.formulaVersion,
      });
      if (!latestQuery || typeof latestQuery.select !== "function" ||
          typeof latestQuery.sort !== "function" ||
          typeof latestQuery.maxTimeMS !== "function" ||
          typeof latestQuery.session !== "function" ||
          typeof latestQuery.lean !== "function") {
        throw new TypeError("FMP_ROI_SNAPSHOT_QUERY_INVALID");
      }
      const latest = await latestQuery
        .select({ snapshotVersion: 1 })
        .sort({ snapshotVersion: -1 })
        .maxTimeMS(10_000)
        .session(session)
        .lean();
      const snapshotVersion = (latest?.snapshotVersion ?? 0) + 1;
      if (!Number.isSafeInteger(snapshotVersion) || snapshotVersion < 1) {
        throw new RangeError("FMP_ROI_SNAPSHOT_VERSION_OVERFLOW");
      }
      const document = new deps.RoiShadowSnapshot({
        tenantId,
        scenarioId: result.scenarioId,
        snapshotVersion,
        formulaVersion: result.formulaVersion,
        currency: result.currency,
        calculationDate: new Date(result.calculationDate + "T00:00:00.000Z"),
        syntheticOnly: true,
        mode: result.mode,
        inputHash,
        resultHash,
        inputs,
        revenueShareBaseMinor: result.revenueShareBaseMinor,
        profitBaseMinor: result.profitBaseMinor,
        availablePoolMinor: result.availablePoolMinor,
        requestedTotalMinor: result.requestedTotalMinor,
        allocatedTotalMinor: result.allocatedTotalMinor,
        unallocatedPoolMinor: result.unallocatedPoolMinor,
        allocations: result.allocations.map(item => ({ ...item })),
        createdBy: actorId,
      });
      await document.save({ session });
      return Object.freeze({
        scenarioId: result.scenarioId,
        snapshotVersion,
        inputHash,
        resultHash,
        persisted: true,
        duplicate: false,
        mode: "synthetic_shadow_only",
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
