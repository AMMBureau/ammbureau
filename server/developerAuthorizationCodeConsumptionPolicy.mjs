import { isAuthorizationCodeRedemptionCandidate } from "./developerAuthorizationCodePolicy.mjs";

const OBJECT_ID = /^[a-fA-F0-9]{24}$/;
function snapshot(value, allowed, code) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(code);
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) throw new Error(code);
    const keys = Reflect.ownKeys(value);
    if (keys.length !== allowed.length || keys.some((key) => typeof key !== "string" || !allowed.includes(key))) throw new Error(code);
    const result = Object.create(null);
    for (const key of allowed) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) throw new Error(code);
      result[key] = descriptor.value;
    }
    return result;
  } catch {
    throw new TypeError(code);
  }
}
function validDate(value) {
  try { return Number.isFinite(Date.prototype.getTime.call(value)); } catch { return false; }
}

/** Build the exact one-time consume CAS from a PKCE-validated candidate and trusted tenant. */
export function buildAuthorizationCodeConsumption(input, trustedTenantId) {
  const value = snapshot(input, ["candidate", "codeHash", "now"], "OAUTH_CODE_CONSUMPTION_INPUT_INVALID");
  const candidate = value.candidate;
  if (!isAuthorizationCodeRedemptionCandidate(candidate) ||
      typeof trustedTenantId !== "string" || !OBJECT_ID.test(trustedTenantId) ||
      candidate.tenantId !== trustedTenantId ||
      typeof candidate.authorizationCodeId !== "string" || !OBJECT_ID.test(candidate.authorizationCodeId) ||
      typeof candidate.clientId !== "string" || candidate.clientId.length < 1 || candidate.clientId.length > 128 ||
      typeof candidate.redirectUri !== "string" || candidate.redirectUri.length < 1 || candidate.redirectUri.length > 2048 ||
      typeof value.codeHash !== "string" || !/^[a-f0-9]{64}$/.test(value.codeHash) ||
      !Number.isSafeInteger(candidate.version) || candidate.version < 0 || !validDate(value.now)) {
    throw new TypeError("OAUTH_CODE_CONSUMPTION_INPUT_INVALID");
  }
  const now = new Date(Date.prototype.getTime.call(value.now));
  const expiresAt = Date.parse(candidate.expiresAt);
  if (!Number.isFinite(expiresAt) || Date.prototype.getTime.call(now) >= expiresAt) {
    throw new Error("OAUTH_CODE_EXPIRED");
  }
  return Object.freeze({
    filter: Object.freeze({
      _id: candidate.authorizationCodeId,
      tenantId: trustedTenantId,
      clientId: candidate.clientId,
      redirectUri: candidate.redirectUri,
      codeHash: value.codeHash,
      status: "issued",
      consumedAt: null,
      expiresAt: Object.freeze({ $gt: now }),
      version: candidate.version,
    }),
    update: Object.freeze({
      $set: Object.freeze({ status: "consumed", consumedAt: now }),
      $inc: Object.freeze({ version: 1 }),
    }),
  });
}

/** Allow only the exact single-record, version-conditional consumption transition. */
export function assertSafeAuthorizationCodeConsumptionQuery(filterInput, updateInput) {
  const filter = snapshot(filterInput, ["_id", "tenantId", "clientId", "redirectUri", "codeHash", "status", "consumedAt", "expiresAt", "version"], "OAUTH_CODE_CONSUMPTION_FILTER_INVALID");
  const update = snapshot(updateInput, ["$set", "$inc"], "OAUTH_CODE_CONSUMPTION_UPDATE_INVALID");
  const expiry = snapshot(filter.expiresAt, ["$gt"], "OAUTH_CODE_CONSUMPTION_FILTER_INVALID");
  const set = snapshot(update.$set, ["status", "consumedAt"], "OAUTH_CODE_CONSUMPTION_UPDATE_INVALID");
  const inc = snapshot(update.$inc, ["version"], "OAUTH_CODE_CONSUMPTION_UPDATE_INVALID");
  if (!OBJECT_ID.test(String(filter._id)) || !OBJECT_ID.test(String(filter.tenantId)) ||
      typeof filter.clientId !== "string" || filter.clientId.length < 1 || filter.clientId.length > 128 ||
      typeof filter.redirectUri !== "string" || filter.redirectUri.length < 1 || filter.redirectUri.length > 2048 ||
      typeof filter.codeHash !== "string" || !/^[a-f0-9]{64}$/.test(filter.codeHash) ||
      filter.status !== "issued" || filter.consumedAt !== null ||
      !validDate(expiry.$gt) || !Number.isSafeInteger(filter.version) || filter.version < 0 ||
      set.status !== "consumed" || !validDate(set.consumedAt) ||
      Date.prototype.getTime.call(set.consumedAt) !== Date.prototype.getTime.call(expiry.$gt) ||
      inc.version !== 1) {
    throw new Error("OAUTH_CODE_CONSUMPTION_QUERY_FORBIDDEN");
  }
  return true;
}
