const ALLOWED_SCOPES = new Set([
  "profile:read:public",
  "chapters:read:public",
  "events:read:public",
  "commerce:orders:read",
  "commerce:orders:write",
  "commerce:refunds:create",
  "webhooks:manage",
  "developer:usage:read",
]);
const ALLOWED_GRANTS = new Set(["authorization_code", "refresh_token", "client_credentials"]);
const APPLICATION_KEYS = ["applicationId", "name", "clientType", "environment", "redirectUris", "scopes", "grantTypes", "requirePkce"];
const CONTEXT_KEYS = ["tenantId", "ownerActorId"];

function isPlainRecord(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function readDataRecord(value, allowedKeys) {
  if (!isPlainRecord(value)) return null;
  const keys = Reflect.ownKeys(value);
  if (keys.length !== allowedKeys.length || keys.some((key) => typeof key !== "string" || !allowedKeys.includes(key))) return null;
  const result = Object.create(null);
  for (const key of allowedKeys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return null;
    result[key] = descriptor.value;
  }
  return result;
}

function isIdentifier(value) {
  return typeof value === "string" && value.length <= 128 &&
    value === value.trim() && /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(value);
}

function isName(value) {
  return typeof value === "string" && value.length >= 2 && value.length <= 100 &&
    value === value.trim() && !/[\p{Cc}\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\p{Zl}\p{Zp}]/u.test(value);
}

function readUniqueStringArray(value, allowed, maxItems) {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return null;
  // Read length and elements only from own data descriptors. A Proxy get trap
  // on "length" must not execute merely because a registration is validated.
  const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
  if (!lengthDescriptor || !Object.hasOwn(lengthDescriptor, "value") ||
      !Number.isSafeInteger(lengthDescriptor.value) || lengthDescriptor.value < 0 ||
      lengthDescriptor.value > maxItems) return null;
  const length = lengthDescriptor.value;
  const keys = Reflect.ownKeys(value);
  if (keys.length !== length + 1 ||
      keys.some((key) => key !== "length" &&
        (typeof key !== "string" || !/^(0|[1-9]\d*)$/.test(key) || Number(key) >= length))) return null;
  const result = [];
  for (let index = 0; index < length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return null;
    const item = descriptor.value;
    if (typeof item !== "string" || (allowed && !allowed.has(item)) || result.includes(item)) return null;
    result.push(item);
  }
  return result;
}

function isSafeRedirectUri(value, environment) {
  if (typeof value !== "string" || value.length > 2048 || value !== value.trim() ||
      value.includes("*") || value.includes("\\") || /[\u0000-\u0020\u007f\p{Cc}\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\p{Zl}\p{Zp}]/u.test(value) || /%(?:0[0-9a-f]|1[0-9a-f]|2e|2f|25|5c|7f)/i.test(value)) return false;
  try {
    // URL.username/password are empty for explicit empty user-info such as
    // "https://@host/callback" and "https://:@host/callback". Reject the
    // authority delimiter itself so those ambiguous forms cannot pass.
    const authority = value.match(/^[A-Za-z][A-Za-z0-9+.-]*:\/\/([^/?#]*)/)?.[1];
    if (!authority || authority.includes("@")) return false;
    const url = new URL(value);
    if (url.username || url.password || url.hash || url.search) return false;
    const decodedPath = decodeURIComponent(url.pathname);
    if (/[\u0000-\u0020\u007f\p{Cc}\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\p{Zl}\p{Zp}]/u.test(decodedPath)) return false;
    if (url.protocol === "https:") return url.hostname.length > 0;
    const localHost = url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]";
    return environment === "sandbox" && localHost && url.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Builds a non-persisted developer application registration draft.
 *
 * trustedContext MUST be created by the authenticated server request layer
 * after tenant membership and application-management authorization. This
 * policy does not authenticate callers, persist records, issue credentials,
 * grant scopes, or approve production access.
 */
export function createDeveloperApplicationDraft(input, trustedContext) {
  try {
    const application = readDataRecord(input, APPLICATION_KEYS);
    const context = readDataRecord(trustedContext, CONTEXT_KEYS);
    if (!application || !context) return { ok: false, code: "invalid_record_shape" };
    if (!isIdentifier(context.tenantId) || !isIdentifier(context.ownerActorId) ||
        !isIdentifier(application.applicationId)) {
      return { ok: false, code: "invalid_identity" };
    }
    if (!isName(application.name) ||
        !["public", "confidential"].includes(application.clientType) ||
        !["development", "sandbox", "staging", "production"].includes(application.environment)) {
      return { ok: false, code: "invalid_application_details" };
    }

    const scopes = readUniqueStringArray(application.scopes, ALLOWED_SCOPES, 8);
    const grantTypes = readUniqueStringArray(application.grantTypes, ALLOWED_GRANTS, 3);
    const redirectUris = readUniqueStringArray(application.redirectUris, null, 10);
    if (!scopes || !grantTypes || !redirectUris) {
      return { ok: false, code: "invalid_permissions_or_redirects" };
    }

    const usesAuthorizationCode = grantTypes.includes("authorization_code");
    const usesClientCredentials = grantTypes.includes("client_credentials");
    if (grantTypes.length === 0 ||
        (grantTypes.includes("refresh_token") && !usesAuthorizationCode) ||
        (usesClientCredentials && application.clientType !== "confidential") ||
        (application.clientType === "public" && usesClientCredentials) ||
        (usesAuthorizationCode && application.requirePkce !== true) ||
        (!usesAuthorizationCode && application.requirePkce !== false) ||
        (usesAuthorizationCode && redirectUris.length === 0) ||
        (!usesAuthorizationCode && redirectUris.length !== 0)) {
      return { ok: false, code: "invalid_grant_configuration" };
    }

    if (redirectUris.some((uri) => !isSafeRedirectUri(uri, application.environment))) {
      return { ok: false, code: "invalid_redirect_uri" };
    }

    const draft = Object.freeze({
      schemaVersion: 1,
      applicationId: application.applicationId,
      tenantId: context.tenantId,
      ownerActorId: context.ownerActorId,
      name: application.name,
      clientType: application.clientType,
      environment: application.environment,
      redirectUris: Object.freeze([...redirectUris]),
      scopes: Object.freeze([...scopes]),
      grantTypes: Object.freeze([...grantTypes]),
      pkceRequired: usesAuthorizationCode,
      credentialProvisioning: application.clientType === "confidential" ? "mac_vault_required" : "no_client_secret",
      status: application.environment === "production" ? "pending_security_review" : "draft",
      credentialsIssued: false,
      productionAccessEnabled: false,
    });
    return { ok: true, application: draft };
  } catch {
    return { ok: false, code: "invalid_record_shape" };
  }
}
