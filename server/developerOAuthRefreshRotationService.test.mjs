import test from "node:test";
import assert from "node:assert/strict";
import { rotateDeveloperOAuthRefreshToken } from "./developerOAuthRefreshRotationService.mjs";
import { hashDeveloperOAuthToken } from "./developerOAuthTokenCredentialPolicy.mjs";

const tenantId = "111111111111111111111111";
const tenantScope = Object.freeze({ tenantId, tenantSlug: "alpha" });
const clientId = "application-123";
const familyId = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const now = "2026-12-29T18:00:00.000Z";
const nowSeconds = Math.floor(Date.parse(now) / 1000);
const refreshToken = "ammb_rt_" + "R".repeat(64);
const tokenHash = hashDeveloperOAuthToken("refresh", refreshToken);
const scopes = ["events:read:public", "profile:read:public"];

const input = (overrides = {}) => ({
  tenantScope,
  clientId,
  refreshToken,
  clientAuthentication: { clientSecret: "client-secret-test-value" },
  now,
  ...overrides,
});

function harness({
  authorized = true,
  scopesAuthorized = true,
  recordFound = true,
  expired = false,
  consumed = false,
  compareAndSetFails = false,
  commitFailure = false,
} = {}) {
  const events = [];
  const queryBounds = [];
  const audits = [];
  const credentials = [];
  const records = [
    {
      tenantId, clientId, familyId, tokenHash, tokenKind: "refresh", scopes: [...scopes],
      issuedAtSeconds: nowSeconds - 60,
      expiresAtSeconds: expired ? nowSeconds - 1 : nowSeconds + 3600,
      consumedAtSeconds: consumed ? nowSeconds - 10 : null,
      revokedAtSeconds: null,
      rotationCounter: 0,
      status: consumed ? "consumed" : "active",
      version: 0,
    },
    {
      tenantId, clientId, familyId, tokenHash: "b".repeat(64), tokenKind: "access", scopes: [...scopes],
      issuedAtSeconds: nowSeconds - 60, expiresAtSeconds: nowSeconds + 600,
      consumedAtSeconds: null, revokedAtSeconds: null, rotationCounter: 0, status: "active", version: 0,
    },
  ];
  let sessions = 0;
  const session = {
    async withTransaction(callback) {
      const snapshots = records.map(row => ({ ...row, scopes: [...row.scopes] }));
      const credentialCount = credentials.length;
      const auditCount = audits.length;
      events.push("transaction:start");
      try {
        const result = await callback();
        if (commitFailure) throw new Error("transaction commit failed");
        events.push("transaction:commit");
        return result;
      } catch (error) {
        for (let i = 0; i < records.length; i++) Object.assign(records[i], snapshots[i]);
        credentials.splice(credentialCount);
        audits.splice(auditCount);
        events.push("transaction:abort");
        throw error;
      }
    },
    async endSession() { events.push("session:end"); },
  };
  class DeveloperOAuthTokenCredential {
    constructor(value) { this.value = value; }
    async save({ session: usedSession }) {
      assert.equal(usedSession, session);
      credentials.push({ ...this.value, scopes: [...this.value.scopes] });
      events.push("credential:save");
    }
    static findOne(filter) {
      assert.deepEqual(filter, { tenantId, clientId, tokenHash, tokenKind: "refresh" });
      events.push("credential:lookup");
      return { maxTimeMS(value) { queryBounds.push(value); return { session: async usedSession => {
        assert.equal(usedSession, session);
        return recordFound ? records[0] : null;
      } }; } };
    }
    static async consumeOneTime(command, usedSession) {
      assert.equal(usedSession, session);
      assert.equal(command.expectedRotationCounter, 0);
      assert.equal(command.expectedVersion, 0);
      events.push("credential:consume-cas");
      if (compareAndSetFails || records[0].status !== "active") return null;
      records[0].status = "consumed";
      records[0].consumedAtSeconds = command.nowSeconds;
      records[0].version += 1;
      return { ...records[0] };
    }
    static async revokeFamily(command, usedSession) {
      assert.equal(usedSession, session);
      assert.equal(command.familyId, familyId);
      events.push("family:revoke");
      let count = 0;
      for (const record of records) {
        if (record.tenantId === tenantId && record.clientId === clientId &&
            record.familyId === familyId && record.status === "active") {
          record.status = "revoked";
          record.revokedAtSeconds = command.nowSeconds;
          record.version += 1;
          count += 1;
        }
      }
      return count;
    }
  }
  const deps = {
    connection: { async startSession() { sessions += 1; events.push("session:start"); return session; } },
    runWithTenant(scope, callback) {
      assert.equal(scope.tenantId, tenantId);
      assert.equal(scope.tenantSlug, "alpha");
      events.push("tenant:scope");
      return callback();
    },
    AuditLog: { async create(rows, options) {
      assert.equal(options.session, session);
      audits.push(...rows);
      events.push("audit");
    } },
    NotificationOutbox: { async create() { throw new Error("no notification expected"); } },
    DeveloperOAuthTokenCredential,
    async authorizeOAuthClient(context) {
      assert.equal(context.tenantId, tenantId);
      assert.equal(context.clientId, clientId);
      assert.equal(context.authentication.clientSecret, "client-secret-test-value");
      events.push("client:authorize");
      return authorized;
    },
    async authorizeRefreshScopes(context) {
      assert.deepEqual(context.scopes, scopes);
      events.push("scopes:authorize");
      return scopesAuthorized;
    },
  };
  return { deps, events, audits, credentials, records, queryBounds, get sessions() { return sessions; } };
}

test("rotates an active one-time refresh credential and persists only new hashes in the same family", async () => {
  const h = harness();
  const result = await rotateDeveloperOAuthRefreshToken(input(), h.deps);
  assert.equal(result.decision, "rotate");
  assert.deepEqual(h.queryBounds, [10_000]);
  assert.equal(result.tokensIssued, true);
  assert.equal(result.familyId, familyId);
  assert.equal(result.rotationCounter, 1);
  assert.match(result.tokenResponse.access_token, /^ammb_at_[A-Za-z0-9_-]{43}$/);
  assert.match(result.tokenResponse.refresh_token, /^ammb_rt_[A-Za-z0-9_-]{64}$/);
  assert.equal(h.records[0].status, "consumed");
  assert.equal(h.credentials.length, 2);
  assert.equal(h.credentials[0].familyId, familyId);
  assert.equal(h.credentials[1].familyId, familyId);
  assert.equal(h.credentials[0].tokenKind, "access");
  assert.equal(h.credentials[1].tokenKind, "refresh");
  assert.equal(h.credentials[1].rotationCounter, 1);
  assert.equal(h.credentials.some(row => "accessToken" in row || "refreshToken" in row), false);
  assert.equal(JSON.stringify(h.audits).includes(refreshToken), false);
  assert.ok(h.events.indexOf("credential:consume-cas") < h.events.indexOf("credential:save"));
  assert.ok(h.events.indexOf("credential:save") < h.events.indexOf("audit"));
  assert.ok(h.events.includes("transaction:commit"));
  assert.equal(h.events.at(-1), "session:end");
});

test("reused consumed refresh credentials revoke every active credential in the family", async () => {
  const h = harness({ consumed: true });
  const result = await rotateDeveloperOAuthRefreshToken(input(), h.deps);
  assert.equal(result.decision, "revoke_family");
  assert.equal(result.reasonCode, "refresh_token_reuse_detected");
  assert.equal(result.tokensIssued, false);
  assert.equal(result.familyRevoked, true);
  assert.equal(result.revokedCredentialCount, 1);
  assert.equal(h.records[0].status, "consumed");
  assert.equal(h.records[1].status, "revoked");
  assert.equal(h.credentials.length, 0);
  assert.ok(h.events.includes("family:revoke"));
});

test("a one-time CAS race fails closed by revoking the active token family", async () => {
  const h = harness({ compareAndSetFails: true });
  const result = await rotateDeveloperOAuthRefreshToken(input(), h.deps);
  assert.equal(result.decision, "revoke_family");
  assert.equal(result.reasonCode, "refresh_token_rotation_race");
  assert.equal(result.tokensIssued, false);
  assert.equal(h.records[0].status, "revoked");
  assert.equal(h.records[1].status, "revoked");
  assert.equal(h.credentials.length, 0);
});

test("expired refresh credentials are rejected without rotation or family mutation", async () => {
  const h = harness({ expired: true });
  const result = await rotateDeveloperOAuthRefreshToken(input(), h.deps);
  assert.equal(result.decision, "reject");
  assert.equal(result.reasonCode, "refresh_token_expired");
  assert.equal(result.tokensIssued, false);
  assert.equal(h.records[0].status, "active");
  assert.equal(h.records[1].status, "active");
  assert.equal(h.credentials.length, 0);
});

test("current grant-scope authorization is required before consuming a refresh token", async () => {
  const h = harness({ scopesAuthorized: false });
  const result = await rotateDeveloperOAuthRefreshToken(input(), h.deps);
  assert.equal(result.decision, "reject");
  assert.equal(result.reasonCode, "scope_authorization_changed");
  assert.equal(h.records[0].status, "active");
  assert.equal(h.credentials.length, 0);
  assert.ok(h.events.includes("scopes:authorize"));
  assert.ok(!h.events.includes("credential:consume-cas"));
});

test("client authentication is required before token lookup", async () => {
  const h = harness({ authorized: false });
  await assert.rejects(() => rotateDeveloperOAuthRefreshToken(input(), h.deps), /OAUTH_CLIENT_AUTHENTICATION_FAILED/);
  assert.ok(!h.events.includes("credential:lookup"));
  assert.equal(h.credentials.length, 0);
});

test("an unknown refresh token is rejected without issuing credentials", async () => {
  const h = harness({ recordFound: false });
  const result = await rotateDeveloperOAuthRefreshToken(input(), h.deps);
  assert.equal(result.decision, "reject");
  assert.equal(result.reasonCode, "refresh_token_invalid");
  assert.equal(result.tokensIssued, false);
  assert.equal(h.credentials.length, 0);
});

test("a transaction commit failure rolls back token consumption, new credentials and audit", async () => {
  const h = harness({ commitFailure: true });
  await assert.rejects(() => rotateDeveloperOAuthRefreshToken(input(), h.deps), /transaction commit failed/);
  assert.equal(h.records[0].status, "active");
  assert.equal(h.records[0].consumedAtSeconds, null);
  assert.equal(h.records[1].status, "active");
  assert.equal(h.credentials.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("credential:consume-cas"));
  assert.ok(h.events.includes("audit"));
  assert.ok(h.events.includes("transaction:abort"));
  assert.equal(h.events.at(-1), "session:end");
});

test("rejects accessor-backed inputs without invoking getters or opening a session", async () => {
  const h = harness();
  const bad = input();
  let reads = 0;
  Object.defineProperty(bad, "refreshToken", {
    enumerable: true, get() { reads += 1; return refreshToken; },
  });
  await assert.rejects(() => rotateDeveloperOAuthRefreshToken(bad, h.deps), /OAUTH_REFRESH_SERVICE_INPUT_INVALID/);
  assert.equal(reads, 0);
  assert.equal(h.sessions, 0);
});

test("fails closed when the refresh credential lookup cannot enforce a deadline", async () => {
  const h = harness();
  h.deps.DeveloperOAuthTokenCredential.findOne = () => ({ session: async () => null });
  await assert.rejects(() => rotateDeveloperOAuthRefreshToken(input(), h.deps),
    /OAUTH_REFRESH_CREDENTIAL_QUERY_INVALID/);
  assert.equal(h.credentials.length, 0);
  assert.equal(h.audits.length, 0);
  assert.ok(h.events.includes("transaction:abort"));
});
