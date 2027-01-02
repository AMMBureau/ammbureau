import test from "node:test";
import assert from "node:assert/strict";
import { recordSyntheticRoiShadowSnapshot } from "./roiShadowSnapshotRecordingService.mjs";

const tenantId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const actorId = "bbbbbbbbbbbbbbbbbbbbbbbb";
const input = (overrides = {}) => ({
  tenantScope: { tenantId, tenantSlug: "tenant-a" },
  actorId,
  scenarioId: "scenario-001",
  formulaVersion: "fmp-shadow-v1",
  currency: "UGX",
  calculationDate: "2026-12-29",
  syntheticOnly: true,
  grossRevenueMinor: 100000,
  refundsMinor: 5000,
  eligibleCostsMinor: 20000,
  feesMinor: 1000,
  withholdingMinor: 0,
  reserveMinor: 4000,
  distributablePoolMinor: 70000,
  partners: [{
    partnerId: "partner-a",
    contractVersion: 1,
    method: "profit_share",
    shareBps: 2500,
    principalOutstandingMinor: 0,
    capRemainingMinor: 100000,
  }],
  ...overrides,
});

function harness(seed = [], { commitFailure = false } = {}) {
  const snapshots = [...seed];
  const audits = [];
  const events = [];
  class RoiShadowSnapshot {
    constructor(value) { Object.assign(this, value); }
    async save({ session }) {
      assert.equal(session.active, true);
      snapshots.push({ ...this });
      events.push("snapshot:save");
      return this;
    }
    static findOne(filter) {
      let sort = null;
      let querySession = null;
      return {
        select(projection) {
          const expected = filter.inputHash === undefined
            ? { snapshotVersion: 1 }
            : { tenantId: 1, scenarioId: 1, formulaVersion: 1, inputHash: 1, resultHash: 1, snapshotVersion: 1 };
          assert.deepEqual(projection, expected);
          return this;
        },
        sort(value) { sort = value; return this; },
        maxTimeMS(ms) { assert.equal(ms, 10_000); return this; },
        session(session) { querySession = session; return this; },
        async lean() {
          assert.equal(querySession?.active, true);
          const matches = snapshots.filter(item =>
            item.tenantId === filter.tenantId &&
            item.scenarioId === filter.scenarioId &&
            item.formulaVersion === filter.formulaVersion &&
            (filter.inputHash === undefined || item.inputHash === filter.inputHash)
          );
          if (sort) matches.sort((a, b) => b.snapshotVersion - a.snapshotVersion);
          return matches[0] ?? null;
        },
      };
    }
  }
  let activeSession;
  const dependencies = {
    connection: {
      async startSession() {
        events.push("session:start");
        activeSession = {
          active: true,
          async withTransaction(callback) {
            events.push("transaction:start");
            const initialSnapshotCount = snapshots.length;
            const initialAuditCount = audits.length;
            try {
              const result = await callback();
              if (commitFailure) throw new Error("transaction commit failed");
              events.push("transaction:commit");
              return result;
            } catch (error) {
              snapshots.splice(initialSnapshotCount);
              audits.splice(initialAuditCount);
              events.push("transaction:abort");
              throw error;
            }
          },
          async endSession() { this.active = false; events.push("session:end"); },
        };
        return activeSession;
      },
    },
    runWithTenant: async (scope, callback) => {
      assert.equal(scope.tenantId, tenantId);
      return callback();
    },
    AuditLog: {
      async create(rows, { session: auditSession }) {
        assert.equal(auditSession, activeSession);
        assert.equal(rows[0].action, "finance.roi.shadow_snapshot_recorded");
        assert.equal(rows[0].metadata.mode, "synthetic_shadow_only");
        audits.push(...rows);
        events.push("audit");
      },
    },
    NotificationOutbox: { async create() { throw new Error("no notification expected"); } },
    RoiShadowSnapshot,
  };
  return { dependencies, snapshots, audits, events };
}

test("persists a tenant-scoped immutable synthetic ROI snapshot with transactional audit", async () => {
  const h = harness();
  const result = await recordSyntheticRoiShadowSnapshot(input(), h.dependencies);
  assert.equal(result.persisted, true);
  assert.equal(result.duplicate, false);
  assert.equal(result.snapshotVersion, 1);
  assert.equal(result.payoutInstructionCreated, false);
  assert.equal(h.snapshots.length, 1);
  assert.equal(h.snapshots[0].tenantId, tenantId);
  assert.equal(h.snapshots[0].createdBy, actorId);
  assert.equal(h.snapshots[0].mode, "synthetic_shadow_only");
  assert.equal(h.snapshots[0].allocatedTotalMinor, 17500);
  assert.equal(h.audits.length, 1);
  assert.deepEqual(h.events.slice(-3), ["audit", "transaction:commit", "session:end"]);
});

test("replays identical inputs without creating a second snapshot", async () => {
  const h = harness();
  const first = await recordSyntheticRoiShadowSnapshot(input(), h.dependencies);
  const second = await recordSyntheticRoiShadowSnapshot(input(), h.dependencies);
  assert.equal(first.snapshotVersion, 1);
  assert.equal(second.snapshotVersion, 1);
  assert.equal(second.duplicate, true);
  assert.equal(second.inputHash, first.inputHash);
  assert.equal(h.snapshots.length, 1);
  assert.equal(h.audits.length, 2);
});

test("creates a new append-only version when the scenario input changes", async () => {
  const h = harness();
  const first = await recordSyntheticRoiShadowSnapshot(input(), h.dependencies);
  const second = await recordSyntheticRoiShadowSnapshot(input({ grossRevenueMinor: 120000 }), h.dependencies);
  assert.equal(first.snapshotVersion, 1);
  assert.equal(second.snapshotVersion, 2);
  assert.equal(h.snapshots.length, 2);
});

test("fails closed on audit persistence errors", async () => {
  const h = harness();
  h.dependencies.AuditLog.create = async () => { throw new Error("audit unavailable"); };
  await assert.rejects(() => recordSyntheticRoiShadowSnapshot(input(), h.dependencies), /audit unavailable/);
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.snapshots.length, 0, "aborted transaction must not leave a persisted snapshot");
  assert.equal(h.audits.length, 0, "aborted transaction must not leave an audit receipt");
  assert.equal(h.events.at(-1), "session:end");
});

test("rejects malformed actor, non-synthetic input and hostile top-level records", async () => {
  const h = harness();
  await assert.rejects(() => recordSyntheticRoiShadowSnapshot(input({ actorId: "not-an-object-id" }), h.dependencies),
    /ARGUMENTS_INVALID/);
  await assert.rejects(() => recordSyntheticRoiShadowSnapshot(input({ syntheticOnly: false }), h.dependencies),
    /SYNTHETIC_ONLY_REQUIRED/);
  const hostile = new Proxy(input(), { ownKeys() { throw new Error("hostile"); } });
  await assert.rejects(() => recordSyntheticRoiShadowSnapshot(hostile, h.dependencies), /INPUT_INVALID/);
});


test("does not return ROI snapshot success when the tenant transaction fails at commit", async () => {
  const h = harness([], { commitFailure: true });
  await assert.rejects(() => recordSyntheticRoiShadowSnapshot(input(), h.dependencies), /transaction commit failed/);
  assert.ok(h.events.includes("snapshot:save"));
  assert.ok(h.events.includes("audit"));
  assert.ok(!h.events.includes("transaction:commit"));
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.snapshots.length, 0, "aborted transaction must not leave a persisted snapshot");
  assert.equal(h.events.at(-1), "session:end");
});


test("fails closed when ROI snapshot replay or version lookup lacks lean query support", async () => {
  const h = harness();
  h.dependencies.RoiShadowSnapshot.findOne = () => ({
    select() { return this; },
    maxTimeMS() { return this; },
    session() { return this; },
  });
  await assert.rejects(() => recordSyntheticRoiShadowSnapshot(input(), h.dependencies), /FMP_ROI_SNAPSHOT_QUERY_INVALID/);
});
