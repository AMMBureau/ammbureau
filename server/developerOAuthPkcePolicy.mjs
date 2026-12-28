import { createHash, timingSafeEqual } from "node:crypto";

const REQUEST_FIELDS = new Set(["clientId", "codeChallenge", "codeChallengeMethod", "state"]);
const VERIFIER_PATTERN = /^[A-Za-z0-9._~-]{43,128}$/;
const CHALLENGE_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const STATE_PATTERN = /^[\x21-\x7e]{16,512}$/;
function isCanonicalChallenge(value) {
  return typeof value === "string" && CHALLENGE_PATTERN.test(value) &&
    Buffer.from(value, "base64url").toString("base64url") === value;
}


function snapshotRequest(value) {
  try {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return null;
    const keys = Reflect.ownKeys(value);
    if (keys.length !== REQUEST_FIELDS.size || keys.some(key => typeof key !== "string" || !REQUEST_FIELDS.has(key))) return null;
    const result = Object.create(null);
    for (const key of REQUEST_FIELDS) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (!descriptor || !Object.hasOwn(descriptor, "value") || !descriptor.enumerable) return null;
      Object.defineProperty(result, key, { value: descriptor.value, enumerable: true, writable: false });
    }
    return result;
  } catch {
    return null;
  }
}

/**
 * Validates the untrusted PKCE portion of an authorization request.
 * This is a pure policy primitive; it does not authenticate a client, resolve
 * registered redirect URIs, persist authorization codes, or issue tokens.
 */
export function assertPkceAuthorizationRequest(input) {
  const request = snapshotRequest(input);
  if (!request) throw new TypeError("OAUTH_PKCE_REQUEST_INVALID");
  if (typeof request.clientId !== "string" ||
      !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(request.clientId)) {
    throw new TypeError("OAUTH_PKCE_CLIENT_ID_INVALID");
  }
  if (request.codeChallengeMethod !== "S256") {
    throw new Error("OAUTH_PKCE_S256_REQUIRED");
  }
  if (!isCanonicalChallenge(request.codeChallenge)) {
    throw new TypeError("OAUTH_PKCE_CHALLENGE_INVALID");
  }
  if (typeof request.state !== "string" || !STATE_PATTERN.test(request.state)) {
    throw new TypeError("OAUTH_STATE_REQUIRED_OR_INVALID");
  }
  return Object.freeze({
    clientId: request.clientId,
    codeChallenge: request.codeChallenge,
    codeChallengeMethod: "S256",
    state: request.state,
  });
}

/** Compare a submitted verifier to a previously stored S256 challenge. */
export function verifyPkceCodeVerifier(verifier, expectedChallenge) {
  if (typeof verifier !== "string" || !VERIFIER_PATTERN.test(verifier) ||
      !isCanonicalChallenge(expectedChallenge)) {
    return false;
  }
  const actual = createHash("sha256").update(verifier, "ascii").digest();
  const expected = Buffer.from(expectedChallenge, "base64url");
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(actual, expected);
}
