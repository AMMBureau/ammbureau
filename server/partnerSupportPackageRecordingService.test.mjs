import test from "node:test";
import assert from "node:assert/strict";
import { recordPartnerSupportPackageDefinition } from "./partnerSupportPackageRecordingService.mjs";

const tenantId = "111111111111111111111111";
const actorId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const baseInput = (overrides = {}) => ({
  tenantScope: { tenantId, tenantSlug: "tenant-a" },
  actorId,
  packageId: "community-supporter",
  expectedVersion: 0,
  category: "donation",
  title: "Community Supporter",
  deliverables: ["Optional acknowledgement", "Programme impact update"],
  restriction: null,
  expiresAt: null,
  receiptRequired: true,
  reportingCadence: "quarterly",
  financialReturnPromised: false,
  repaymentTermsDocumented: false,
  memberDataAccess: false,
  safetyInfluence: false,
  moderationInfluence: false,
  verificationInfluence: false,
  matchingInfluence: false,
  ...overrides,
});

function harness({ seed = [], authorized = true, auditFailure = false, commitFailure = false } = {}) {
  const packages = seed.map(item => ({ ...item }));
  const audits = [];
  const events = [];
  let activeSession;
  class PartnerSupportPackage {
    constructor(value) { Object.assign(this, value); }
    async save({ session }) {
      assert.equal(session, activeSession);
      packages.push({ ...this });
      events.push("package:save");
      return this;
    }
    static findOne(filter) {
      let sortSpec = null;
      return {
        sort(value) { sortSpec = value; return this; },
        maxTimeMS(ms) { assert.equal(ms, 10_000); return this; },
        async session(session) {
          assert.equal(session, activeSession);
          let found = packages.filter(item => item.tenantId === filter.tenantId && item.packageId === filter.packageId);
          if (sortSpec?.version === -1) found = found.sort((a, b) => b.version - a.version);
          events.push("package:load");
          return found[0] ?? null;
        },
      };
    }
  }
  const session = {
    async withTransaction(callback) {
      const packageCount = packages.length;
      const auditCount = audits.length;
      events.push("transaction:start");
      try {
        const result = await callback();
        if (commitFailure) throw new Error("transaction commit failed");
        events.push("transaction:commit");
        return result;
      } catch (error) {
        packages.splice(packageCount);
        audits.splice(auditCount);
        events.push("transaction:abort");
        throw error;
      }
    },
    async endSession() { this.active = false; events.push("session:end"); },
  };
  activeSession = session;
  const dependencies = {
    connection: { async startSession() { events.push("session:start"); return session; } },
    runWithTenant: async (scope, callback) => {
      assert.equal(scope.tenantId, tenantId);
      events.push("tenant:scope");
      return callback();
    },
    AuditLog: {
      async create(rows, { session: used }) {
        assert.equal(used, session);
        assert.equal(rows[0].action, "finance.support_package.version_recorded");
        assert.equal(rows[0].metadata.published, false);
        if (auditFailure) throw new Error("audit unavailable");
        audits.push(...rows);
        events.push("audit");
      },
    },
    NotificationOutbox: { async create() { throw new Error("unexpected notification"); } },
    PartnerSupportPackage,
    async authorizePackageManagement(context) {
      assert.equal(context.session, session);
      assert.equal(context.tenantId, tenantId);
      assert.equal(context.actorId, actorId);
      assert.equal(context.packageId, "community-supporter");
      assert.equal(context.action, "record_version");
      events.push("authorize");
      return authorized;
    },
  };
  return { dependencies, packages, audits, events };
}

test("rejects a pre-aborted package recording before opening a database session", async () => {
  const h = harness();
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    () => recordPartnerSupportPackageDefinition(baseInput({ signal: controller.signal }), h.dependencies),
    error => error?.name === "AbortError",
  );
  assert.equal(h.events.includes("session:start"), false);
});

test("caller cancellation aborts package authorization before package query or persistence", async () => {
  const h = harness();
  const controller = new AbortController();
  let authorizationSignal;
  h.dependencies.authorizePackageManagement = async ({ signal }) => new Promise((resolve, reject) => {
    authorizationSignal = signal;
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    controller.abort();
  });
  await assert.rejects(
    () => recordPartnerSupportPackageDefinition(baseInput({ signal: controller.signal }), h.dependencies),
    error => error?.name === "AbortError",
  );
  assert.equal(authorizationSignal, controller.signal);
  assert.equal(authorizationSignal.aborted, true);
  assert.equal(h.events.includes("package:load"), false);
  assert.equal(h.packages.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("rejects malformed package-recording cancellation signals before opening a session", async () => {
  const h = harness();
  await assert.rejects(
    () => recordPartnerSupportPackageDefinition(baseInput({ signal: {} }), h.dependencies),
    /FMP_SUPPORT_PACKAGE_RECORD_ARGUMENTS_INVALID/,
  );
  assert.equal(h.events.includes("session:start"), false);
});

test("records an immutable tenant-scoped version with transactional audit and no public or financial side effects", async () => {
  const h = harness();
  const result = await recordPartnerSupportPackageDefinition(baseInput(), h.dependencies);
  assert.equal(result.version, 1);
  assert.equal(result.persisted, true);
  assert.equal(result.published, false);
  assert.equal(result.fundsAccepted, false);
  assert.equal(result.receiptIssued, false);
  assert.equal(result.partnerEntitlementCreated, false);
  assert.equal(result.ledgerPostingCreated, false);
  assert.equal(result.payoutInstructionCreated, false);
  assert.equal(h.packages.length, 1);
  assert.equal(h.packages[0].tenantId, tenantId);
  assert.equal(h.packages[0].createdBy, actorId);
  assert.equal(h.packages[0].financialReturnPromised, false);
  assert.equal(h.audits.length, 1);
  assert.deepEqual(h.events.slice(-3), ["audit", "transaction:commit", "session:end"]);
});

test("appends a new version without changing historical package definitions", async () => {
  const first = { tenantId, createdBy: actorId, packageId: "community-supporter", version: 1, title: "Original" };
  const h = harness({ seed: [first] });
  const result = await recordPartnerSupportPackageDefinition(baseInput({
    expectedVersion: 1,
    title: "Community Supporter — revised",
  }), h.dependencies);
  assert.equal(result.version, 2);
  assert.equal(h.packages.length, 2);
  assert.equal(h.packages[0].title, "Original");
  assert.equal(h.packages[1].title, "Community Supporter — revised");
});

test("rejects stale expected versions without writing a package or audit", async () => {
  const h = harness({ seed: [{ tenantId, packageId: "community-supporter", version: 1 }] });
  await assert.rejects(
    () => recordPartnerSupportPackageDefinition(baseInput(), h.dependencies),
    /FMP_SUPPORT_PACKAGE_VERSION_CONFLICT/,
  );
  assert.equal(h.packages.length, 1);
  assert.equal(h.audits.length, 0);
});

test("rejects unauthorized package managers before loading or writing package records", async () => {
  const h = harness({ authorized: false });
  await assert.rejects(
    () => recordPartnerSupportPackageDefinition(baseInput(), h.dependencies),
    /FMP_SUPPORT_PACKAGE_NOT_AUTHORIZED/,
  );
  assert.ok(!h.events.includes("package:load"));
  assert.equal(h.packages.length, 0);
  assert.equal(h.audits.length, 0);
});

test("fails closed and rolls back package creation when audit persistence fails", async () => {
  const h = harness({ auditFailure: true });
  await assert.rejects(
    () => recordPartnerSupportPackageDefinition(baseInput(), h.dependencies),
    /audit unavailable/,
  );
  assert.equal(h.packages.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
});

test("does not report success when the MongoDB transaction fails at commit", async () => {
  const h = harness({ commitFailure: true });
  await assert.rejects(
    () => recordPartnerSupportPackageDefinition(baseInput(), h.dependencies),
    /transaction commit failed/,
  );
  assert.equal(h.packages.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
});

test("rejects prohibited return and member privilege flags", async () => {
  const h = harness();
  await assert.rejects(
    () => recordPartnerSupportPackageDefinition(baseInput({ financialReturnPromised: true }), h.dependencies),
    /FMP_SUPPORT_RETURN_PROHIBITED/,
  );
  await assert.rejects(
    () => recordPartnerSupportPackageDefinition(baseInput({ memberDataAccess: true }), h.dependencies),
    /FMP_SUPPORT_PRIVILEGE_PROHIBITED/,
  );
  assert.equal(h.packages.length, 0);
});

test("rejects malformed, inherited and hostile top-level inputs before opening a transaction", async () => {
  const h = harness();
  const inherited = Object.create({ packageId: "inherited" });
  Object.assign(inherited, baseInput());
  const hostile = new Proxy(baseInput(), { ownKeys() { throw new Error("hostile"); } });
  await assert.rejects(() => recordPartnerSupportPackageDefinition(inherited, h.dependencies), /INPUT_INVALID/);
  await assert.rejects(() => recordPartnerSupportPackageDefinition(hostile, h.dependencies), /INPUT_INVALID/);
  assert.equal(h.events.filter(item => item === "session:start").length, 0);
});
