import { hashDeveloperOAuthToken, mintDeveloperOAuthTokenPair } from "./developerOAuthTokenCredentialPolicy.mjs";
import { evaluateDeveloperOAuthRefreshRotation } from "./developerOAuthRefreshRotationPolicy.mjs";
import { commitTenantMutation } from "./tenantMutationTransaction.mjs";

const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const OAUTH_CREDENTIAL_QUERY_MAX_TIME_MS = 10_000;
const INPUT_KEYS = ["tenantScope", "clientId", "refreshToken", "clientAuthentication", "now"];
const DEPENDENCY_KEYS = [
  "connection", "runWithTenant", "AuditLog", "NotificationOutbox",
  "DeveloperOAuthTokenCredential", "authorizeOAuthClient", "authorizeRefreshScopes",
];

function snapshot(value, allowed, required, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error();
    const keys = Reflect.ownKeys(value);
    if (keys.some(key => typeof key !== "string" || !allowed.includes(key)) ||
        required.some(key => !keys.includes(key))) throw new Error();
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
  if (typeof value !== "string") throw new TypeError("OAUTH_REFRESH_TIME_INVALID");
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== value) {
    throw new TypeError("OAUTH_REFRESH_TIME_INVALID");
  }
  return value;
}
function resultReject(reasonCode) {
  return Object.freeze({
    decision: "reject",
    reasonCode,
    tokensIssued: false,
    familyRevoked: false,
    revokedCredentialCount: 0,
  });
}

/**
 * Rotate a one-time refresh token inside the tenant transaction boundary.
 * Only the token hash is looked up/persisted; a new raw pair is returned only
 * after commit. Reuse and CAS races revoke every active credential in the family.
 * Client authentication and current scope authorization are injected and mandatory.
 */
export async function rotateDeveloperOAuthRefreshToken(input, dependencies) {
  const args = snapshot(input, INPUT_KEYS, INPUT_KEYS, "OAUTH_REFRESH_SERVICE_INPUT_INVALID");
  const deps = snapshot(dependencies, DEPENDENCY_KEYS, DEPENDENCY_KEYS, "OAUTH_REFRESH_SERVICE_DEPENDENCIES_INVALID");
  if (typeof args.clientId !== "string" || !ID.test(args.clientId) ||
      typeof deps.DeveloperOAuthTokenCredential !== "function" ||
      typeof deps.DeveloperOAuthTokenCredential.findOne !== "function" ||
      typeof deps.DeveloperOAuthTokenCredential.consumeOneTime !== "function" ||
      typeof deps.DeveloperOAuthTokenCredential.revokeFamily !== "function" ||
      typeof deps.authorizeOAuthClient !== "function" ||
      typeof deps.authorizeRefreshScopes !== "function") {
    throw new TypeError("OAUTH_REFRESH_SERVICE_ARGUMENTS_INVALID");
  }
  const clientAuthentication = snapshotClientAuthentication(args.clientAuthentication);
  const now = canonicalNow(args.now);
  const nowSeconds = Math.floor(Date.parse(now) / 1000);
  const tokenHash = hashDeveloperOAuthToken("refresh", args.refreshToken);

  return commitTenantMutation({
    tenantScope: args.tenantScope,
    actorType: "application",
    action: "oauth.refresh.rotate_or_revoke",
    targetType: "DeveloperOAuthTokenCredential",
    targetId: tokenHash,
    metadata: {
      clientId: args.clientId,
      grantType: "refresh_token",
      operation: "one_time_rotation",
      rawValueStored: false,
    },
    notifications: [],
    mutate: async ({ session, tenantId }) => {
      const authorized = await deps.authorizeOAuthClient({
        session, tenantId, clientId: args.clientId, authentication: clientAuthentication,
      });
      if (authorized !== true) throw new Error("OAUTH_CLIENT_AUTHENTICATION_FAILED");

      const query = deps.DeveloperOAuthTokenCredential.findOne({
        tenantId, clientId: args.clientId, tokenHash, tokenKind: "refresh",
      });
      if (!query || typeof query.maxTimeMS !== "function") {
        throw new TypeError("OAUTH_REFRESH_CREDENTIAL_QUERY_INVALID");
      }
      const boundedQuery = query.maxTimeMS(OAUTH_CREDENTIAL_QUERY_MAX_TIME_MS);
      if (!boundedQuery || typeof boundedQuery.session !== "function") {
        throw new TypeError("OAUTH_REFRESH_CREDENTIAL_QUERY_INVALID");
      }
      const record = await boundedQuery.session(session);
      if (!record) return resultReject("refresh_token_invalid");

      const candidate = evaluateDeveloperOAuthRefreshRotation({
        tenantId,
        clientId: args.clientId,
        presentedTokenHash: tokenHash,
        nowSeconds,
        record: {
          tenantId: String(record.tenantId),
          clientId: String(record.clientId),
          familyId: String(record.familyId),
          tokenHash: String(record.tokenHash),
          scopes: Array.from(record.scopes ?? []),
          issuedAtSeconds: record.issuedAtSeconds,
          expiresAtSeconds: record.expiresAtSeconds,
          consumedAtSeconds: record.consumedAtSeconds ?? null,
          revokedAtSeconds: record.revokedAtSeconds ?? null,
          rotationCounter: record.rotationCounter,
          status: record.status,
        },
      });

      if (candidate.decision === "reject") return resultReject(candidate.reason);
      if (candidate.decision === "revoke_family") {
        const revokedCredentialCount = await deps.DeveloperOAuthTokenCredential.revokeFamily({
          tenantId, clientId: args.clientId, familyId: candidate.familyId, nowSeconds,
        }, session);
        return Object.freeze({
          decision: "revoke_family",
          reasonCode: candidate.reason,
          tokensIssued: false,
          familyRevoked: true,
          revokedCredentialCount,
        });
      }

      if (!Number.isSafeInteger(record.version) || record.version < 0) {
        throw new Error("OAUTH_REFRESH_CREDENTIAL_VERSION_INVALID");
      }
      const scopesAuthorized = await deps.authorizeRefreshScopes({
        session, tenantId, clientId: args.clientId, scopes: candidate.scopes,
      });
      if (scopesAuthorized !== true) return resultReject("scope_authorization_changed");

      const consumed = await deps.DeveloperOAuthTokenCredential.consumeOneTime({
        tenantId,
        clientId: args.clientId,
        familyId: candidate.familyId,
        tokenHash: candidate.expectedTokenHash,
        expectedRotationCounter: candidate.expectedRotationCounter,
        expectedVersion: record.version,
        nowSeconds,
      }, session);
      if (!consumed) {
        const revokedCredentialCount = await deps.DeveloperOAuthTokenCredential.revokeFamily({
          tenantId, clientId: args.clientId, familyId: candidate.familyId, nowSeconds,
        }, session);
        return Object.freeze({
          decision: "revoke_family",
          reasonCode: "refresh_token_rotation_race",
          tokensIssued: false,
          familyRevoked: true,
          revokedCredentialCount,
        });
      }

      const issued = mintDeveloperOAuthTokenPair({
        tenantId, clientId: args.clientId, scopes: candidate.scopes, nowSeconds,
      });
      const persistence = issued.persistence;
      const credentials = [
        {
          tenantId, clientId: args.clientId, familyId: candidate.familyId,
          tokenHash: persistence.accessTokenHash, tokenKind: "access",
          scopes: persistence.scopes, issuedAtSeconds: persistence.issuedAtSeconds,
          expiresAtSeconds: persistence.accessExpiresAtSeconds, consumedAtSeconds: null,
          revokedAtSeconds: null, rotationCounter: 0, status: "active",
        },
        {
          tenantId, clientId: args.clientId, familyId: candidate.familyId,
          tokenHash: persistence.refreshTokenHash, tokenKind: "refresh",
          scopes: persistence.scopes, issuedAtSeconds: persistence.issuedAtSeconds,
          expiresAtSeconds: persistence.refreshExpiresAtSeconds, consumedAtSeconds: null,
          revokedAtSeconds: null, rotationCounter: candidate.nextRotationCounter, status: "active",
        },
      ];
      for (const credential of credentials) {
        await new deps.DeveloperOAuthTokenCredential(credential).save({ session });
      }
      return Object.freeze({
        decision: "rotate",
        familyId: candidate.familyId,
        rotationCounter: candidate.nextRotationCounter,
        tokensIssued: true,
        familyRevoked: false,
        revokedCredentialCount: 0,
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
