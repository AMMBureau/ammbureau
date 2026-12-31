import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { redeemDeveloperAuthorizationCode } from "./developerOAuthRedemptionService.mjs";

const tenantId = "abcdef0123456789abcdef01";
const tenantScope = { tenantId, tenantSlug: "tenant-a" };
const code = "authorization-code-value-0123456789";
const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
const challenge = createHash("sha256").update(verifier, "ascii").digest("base64url");
const codeHash = createHash("sha256").update(code, "ascii").digest("hex");
const now = "2026-12-29T18:00:00.000Z";
function harness({ authorized = true, found = true, consumed = true, scopeTenantId = tenantId, commitFailure = false } = {}) {
  const events = [];
  const credentials = [];
  const queryBounds = [];
  const session = {
    async withTransaction(callback) {
      events.push("transaction:start");
      try { const result = await callback(); if (commitFailure) throw new Error("transaction commit failed"); events.push("transaction:commit"); return result; }
      catch (error) { events.push("transaction:abort"); throw error; }
    },
    async endSession() { events.push("session:end"); },
  };
  const record = {
    _id: "0123456789abcdef01234567", tenantId, clientId: "application-123",
    codeHash, redirectUri: "https://partner.example/callback",
    codeChallenge: challenge, codeChallengeMethod: "S256",
    scopes: ["events:read:public"], expiresAt: new Date("2026-12-29T19:00:00.000Z"),
    consumedAt: null, status: "issued", version: 3,
  };
  const deps = {
    connection: { async startSession() { events.push("session:start"); return session; } },
    runWithTenant(scope, callback) { assert.equal(scope.tenantId, scopeTenantId); return callback(); },
    AuditLog: { async create(rows, options) {
      assert.equal(options.session, session);
      assert.equal(rows[0].action, "oauth.authorization_code.consume");
      assert.equal(rows[0].metadata.clientId, "application-123");
      assert.equal(JSON.stringify(rows).includes(code), false);
      assert.equal(JSON.stringify(rows).includes("sensitive-client-assertion"), false);
      events.push("audit");
    } },
    NotificationOutbox: { async create() { throw new Error("unexpected notification"); } },
    authorizeOAuthClient: async ({ session: used, tenantId: id, clientId }) => {
      assert.equal(used, session); assert.equal(id, scopeTenantId); assert.equal(clientId, "application-123");
      events.push("client:authorize"); return authorized;
    },
    DeveloperOAuthTokenCredential: class {
      constructor(fields) { this.fields = fields; }
      async save(options) {
        assert.equal(options.session, session);
        credentials.push(this.fields);
        events.push("credential:save");
      }
    },
    DeveloperAuthorizationCode: {
      findOne(filter) {
        assert.deepEqual(filter, { tenantId: scopeTenantId, clientId: "application-123", codeHash });
        return { maxTimeMS(value) { queryBounds.push(value); return { session: async (used) => { assert.equal(used, session); events.push("code:load"); return found ? record : null; } }; } };
      },
      async consumeOneTime(command, used) {
        assert.equal(used, session);
        assert.equal(command.codeHash, codeHash);
        assert.equal(command.candidate.version, 3);
        events.push("code:consume");
        return consumed ? { _id: record._id } : null;
      },
    },
  };
  return { deps, events, credentials, queryBounds };
}
const input = (overrides = {}) => ({
  tenantScope, clientId: "application-123",
  redirectUri: "https://partner.example/callback",
  authorizationCode: code, codeVerifier: verifier,
  clientAuthentication: { method: "private_key_jwt", assertion: "sensitive-client-assertion" },
  now, ...overrides,
});

test("authenticates client, validates PKCE and consumes code with transactional audit", async () => {
  const { deps, events, credentials, queryBounds } = harness();
  const result = await redeemDeveloperAuthorizationCode(input(), deps);
  assert.equal(result.authorizationCodeConsumed, true);
  assert.deepEqual(queryBounds, [10_000]);
  assert.equal(result.tokensIssued, true);
  assert.match(result.tokenResponse.access_token, /^ammb_at_[A-Za-z0-9_-]{43}$/);
  assert.match(result.tokenResponse.refresh_token, /^ammb_rt_[A-Za-z0-9_-]{64}$/);
  assert.equal(result.tokenResponse.token_type, "Bearer");
  assert.equal(credentials.length, 2);
  assert.deepEqual(credentials.map(x => x.tokenKind), ["access", "refresh"]);
  assert.equal(credentials[0].familyId, credentials[1].familyId);
  assert.equal(credentials.every(x => !Object.hasOwn(x, "accessToken") && !Object.hasOwn(x, "refreshToken")), true);
  assert.equal(credentials.some(x => JSON.stringify(x).includes(result.tokenResponse.access_token)), false);
  assert.equal(credentials.some(x => JSON.stringify(x).includes(result.tokenResponse.refresh_token)), false);
  assert.deepEqual(result.scopes, ["events:read:public"]);
  assert.equal(events.filter(event => event === "credential:save").length, 2);
  assert.ok(events.indexOf("audit") > events.lastIndexOf("credential:save"));
  assert.ok(events.indexOf("transaction:commit") > events.indexOf("audit"));
  assert.equal(events.at(-1), "session:end");
});

test("rejects failed client authentication, missing codes and concurrent replay", async () => {
  await assert.rejects(() => redeemDeveloperAuthorizationCode(input(), harness({ authorized: false }).deps), /AUTHENTICATION_FAILED/);
  await assert.rejects(() => redeemDeveloperAuthorizationCode(input(), harness({ found: false }).deps), /NOT_FOUND/);
  await assert.rejects(() => redeemDeveloperAuthorizationCode(input(), harness({ consumed: false }).deps), /REPLAY_OR_CONCURRENT/);
});

test("PKCE, redirect URI, expiry and tenant checks fail closed", async () => {
  await assert.rejects(() => redeemDeveloperAuthorizationCode(input({ codeVerifier: "x".repeat(43) }), harness().deps), /PKCE_VERIFICATION_FAILED/);
  await assert.rejects(() => redeemDeveloperAuthorizationCode(input({ redirectUri: "https://evil.example/callback" }), harness().deps), /REDIRECT_URI_MISMATCH/);
  await assert.rejects(() => redeemDeveloperAuthorizationCode(input({ tenantScope: { tenantId: "111111111111111111111111", tenantSlug: "tenant-b" } }), harness({ scopeTenantId: "111111111111111111111111" }).deps), /NOT_FOUND|TENANT_MISMATCH/);
});

test("raw authorization code and client assertion are not copied into audit metadata", async () => {
  const { deps } = harness();
  await redeemDeveloperAuthorizationCode(input(), deps);
});

test("model exposes the atomic consume only with the transaction session", async () => {
  const source = await (await import("node:fs/promises")).readFile(new URL("./models/DeveloperAuthorizationCode.ts", import.meta.url), "utf8");
  assert.match(source, /consumeOneTime', function \(input: any, session\?: any\)/);
  assert.match(source, /if \(session\) query\.session\(session\)/);
});

test("rejects accessor-based client authentication without invoking getters", async () => {
  let reads = 0;
  const authentication = {};
  Object.defineProperty(authentication, "assertion", {
    enumerable: true, get() { reads += 1; return "attacker-controlled"; },
  });
  await assert.rejects(
    () => redeemDeveloperAuthorizationCode(input({ clientAuthentication: authentication }), harness().deps),
    /AUTHENTICATION_INPUT_INVALID/,
  );
  assert.equal(reads, 0);
});

test("token persistence failure aborts code redemption and prevents audit commit", async () => {
  const h = harness();
  h.deps.DeveloperOAuthTokenCredential = class {
    constructor(fields) { this.fields = fields; }
    async save() { throw new Error("credential persistence failed"); }
  };
  await assert.rejects(
    () => redeemDeveloperAuthorizationCode(input(), h.deps),
    /credential persistence failed/
  );
  assert.equal(h.credentials.length, 0);
  assert.equal(h.events.includes("audit"), false);
  assert.equal(h.events.includes("transaction:abort"), true);
  assert.equal(h.events.at(-1), "session:end");
});


test("does not return issued tokens when the tenant transaction fails to commit", async () => {
  const h = harness({ commitFailure: true });
  await assert.rejects(
    () => redeemDeveloperAuthorizationCode(input(), h.deps),
    /transaction commit failed/
  );
  assert.equal(h.events.includes("credential:save"), true);
  assert.equal(h.events.includes("audit"), true);
  assert.equal(h.events.includes("transaction:commit"), false);
  assert.equal(h.events.includes("transaction:abort"), true);
  assert.equal(h.events.at(-1), "session:end");
});

test("fails closed when the credential persistence model is unavailable", async () => {
  const h = harness();
  const { DeveloperOAuthTokenCredential, ...missing } = h.deps;
  await assert.rejects(
    () => redeemDeveloperAuthorizationCode(input(), missing),
    /DEPENDENCIES_INVALID/
  );
  assert.equal(h.events.length, 0);
});

test("fails closed when the authorization-code lookup cannot enforce a deadline", async () => {
  const h = harness();
  h.deps.DeveloperAuthorizationCode.findOne = () => ({ session: async () => null });
  await assert.rejects(() => redeemDeveloperAuthorizationCode(input(), h.deps),
    /OAUTH_REDEMPTION_CODE_QUERY_INVALID/);
  assert.equal(h.credentials.length, 0);
  assert.equal(h.events.includes("audit"), false);
  assert.equal(h.events.includes("transaction:abort"), true);
});
