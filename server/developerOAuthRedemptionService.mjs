import { createHash } from "node:crypto";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";
import { assertAuthorizationCodeRedemption } from "./developerAuthorizationCodePolicy.mjs";
import { mintDeveloperOAuthTokenPair } from "./developerOAuthTokenCredentialPolicy.mjs";

const CODE = /^[A-Za-z0-9_-]{32,512}$/;
const OAUTH_CREDENTIAL_QUERY_MAX_TIME_MS = 10_000;
function snapshot(value, allowed, required, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some((key) => typeof key !== "string" || !allowed.includes(key)) ||
        required.some((key) => !keys.includes(key))) throw new Error();
    const output = Object.create(null);
    for (const key of keys) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error();
      output[key] = descriptor.value;
    }
    return output;
  } catch {
    throw new TypeError(code);
  }
}
function snapshotClientAuthentication(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.length < 1 || keys.length > 8) throw new Error();
    const output = Object.create(null);
    for (const key of keys) {
      if (typeof key !== "string" || !/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(key)) throw new Error();
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable ||
          typeof descriptor.value !== "string" || descriptor.value.length > 8192) throw new Error();
      output[key] = descriptor.value;
    }
    return Object.freeze(output);
  } catch {
    throw new TypeError("OAUTH_CLIENT_AUTHENTICATION_INPUT_INVALID");
  }
}
function canonicalNow(value) {
  if (typeof value !== "string") throw new TypeError("OAUTH_REDEMPTION_TIME_INVALID");
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== value) {
    throw new TypeError("OAUTH_REDEMPTION_TIME_INVALID");
  }
  return value;
}

/**
 * Atomically consume one tenant-owned authorization code, persist hash-only access
 * and refresh credentials, and append audit evidence. Client authentication and PKCE
 * validation precede the one-time CAS. Raw tokens are returned only after the tenant
 * transaction commits successfully; they are never persisted or included in audit data.
 */
export async function redeemDeveloperAuthorizationCode(input, dependencies) {
  const args = snapshot(input, [
    "tenantScope", "clientId", "redirectUri", "authorizationCode",
    "codeVerifier", "clientAuthentication", "now",
  ], [
    "tenantScope", "clientId", "redirectUri", "authorizationCode",
    "codeVerifier", "clientAuthentication", "now",
  ], "OAUTH_REDEMPTION_INPUT_INVALID");
  const deps = snapshot(dependencies, [
    "connection", "runWithTenant", "AuditLog", "NotificationOutbox",
    "DeveloperAuthorizationCode", "DeveloperOAuthTokenCredential", "authorizeOAuthClient",
  ], [
    "connection", "runWithTenant", "AuditLog", "NotificationOutbox",
    "DeveloperAuthorizationCode", "authorizeOAuthClient",
  ], "OAUTH_REDEMPTION_DEPENDENCIES_INVALID");
  if (typeof args.clientId !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(args.clientId) ||
      typeof args.redirectUri !== "string" || args.redirectUri.length < 1 || args.redirectUri.length > 2048 ||
      typeof args.authorizationCode !== "string" || !CODE.test(args.authorizationCode) ||
      typeof args.codeVerifier !== "string" || args.codeVerifier.length < 43 || args.codeVerifier.length > 128 ||
      typeof deps.authorizeOAuthClient !== "function" ||
      typeof deps.DeveloperAuthorizationCode?.findOne !== "function" ||
      typeof deps.DeveloperAuthorizationCode?.consumeOneTime !== "function") {
    throw new TypeError("OAUTH_REDEMPTION_ARGUMENTS_INVALID");
  }
  if (typeof deps.DeveloperOAuthTokenCredential !== "function") {
    throw new TypeError("OAUTH_REDEMPTION_DEPENDENCIES_INVALID");
  }
  const clientAuthentication = snapshotClientAuthentication(args.clientAuthentication);
  const now = canonicalNow(args.now);
  const codeHash = createHash("sha256").update(args.authorizationCode, "ascii").digest("hex");
  const targetId = codeHash;
  return commitTenantMutation({
    tenantScope: args.tenantScope,
    actorType: "application",
    action: "oauth.authorization_code.consume",
    targetType: "DeveloperAuthorizationCode",
    targetId,
    metadata: { clientId: args.clientId, outcome: "consumed" },
    notifications: [],
    mutate: async ({ session, tenantId }) => {
      const authorized = await deps.authorizeOAuthClient({
        session, tenantId, clientId: args.clientId,
        authentication: clientAuthentication,
      });
      if (authorized !== true) throw new Error("OAUTH_CLIENT_AUTHENTICATION_FAILED");
      const codeQuery = deps.DeveloperAuthorizationCode.findOne({
        tenantId, clientId: args.clientId, codeHash,
      });
      if (!codeQuery || typeof codeQuery.maxTimeMS !== "function") {
        throw new TypeError("OAUTH_REDEMPTION_CODE_QUERY_INVALID");
      }
      const boundedCodeQuery = codeQuery.maxTimeMS(OAUTH_CREDENTIAL_QUERY_MAX_TIME_MS);
      if (!boundedCodeQuery || typeof boundedCodeQuery.session !== "function") {
        throw new TypeError("OAUTH_REDEMPTION_CODE_QUERY_INVALID");
      }
      const record = await boundedCodeQuery.session(session);
      if (!record) throw new Error("OAUTH_CODE_NOT_FOUND_OR_ALREADY_CONSUMED");
      const candidate = assertAuthorizationCodeRedemption({
        authorizationCodeId: String(record._id),
        clientId: record.clientId,
        tenantId: String(record.tenantId),
        redirectUri: record.redirectUri,
        codeChallenge: record.codeChallenge,
        codeChallengeMethod: record.codeChallengeMethod,
        scopes: record.scopes,
        expiresAt: record.expiresAt.toISOString(),
        consumedAt: record.consumedAt ?? null,
        status: record.status,
        version: record.version,
      }, {
        clientId: args.clientId,
        tenantId,
        redirectUri: args.redirectUri,
        codeVerifier: args.codeVerifier,
        now,
      });
      const consumed = await deps.DeveloperAuthorizationCode.consumeOneTime({
        candidate, codeHash, now: new Date(now),
      }, session);
      if (!consumed) throw new Error("OAUTH_CODE_REPLAY_OR_CONCURRENT_REDEMPTION");
      const nowSeconds = Math.floor(Date.parse(now) / 1000);
      const issued = mintDeveloperOAuthTokenPair({
        tenantId,
        clientId: args.clientId,
        scopes: candidate.scopes,
        nowSeconds,
      });
      const persistence = issued.persistence;
      const credentials = [
        {
          tenantId, clientId: args.clientId, familyId: persistence.familyId,
          tokenHash: persistence.accessTokenHash, tokenKind: "access",
          scopes: persistence.scopes, issuedAtSeconds: persistence.issuedAtSeconds,
          expiresAtSeconds: persistence.accessExpiresAtSeconds, consumedAtSeconds: null,
          revokedAtSeconds: null, rotationCounter: 0, status: "active",
        },
        {
          tenantId, clientId: args.clientId, familyId: persistence.familyId,
          tokenHash: persistence.refreshTokenHash, tokenKind: "refresh",
          scopes: persistence.scopes, issuedAtSeconds: persistence.issuedAtSeconds,
          expiresAtSeconds: persistence.refreshExpiresAtSeconds, consumedAtSeconds: null,
          revokedAtSeconds: null, rotationCounter: 0, status: "active",
        },
      ];
      for (const credential of credentials) {
        await new deps.DeveloperOAuthTokenCredential(credential).save({ session });
      }
      return Object.freeze({
        authorizationCodeId: String(consumed._id),
        clientId: args.clientId,
        tenantId,
        scopes: Object.freeze([...candidate.scopes]),
        authorizationCodeConsumed: true,
        tokensIssued: true,
        tokenResponse: issued.tokenResponse,
      });
    },
  }, {
    connection: deps.connection,
    runWithTenant: deps.runWithTenant,
    AuditLog: deps.AuditLog,
    NotificationOutbox: deps.NotificationOutbox,
  });
}
