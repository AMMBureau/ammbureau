import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { assertPkceAuthorizationRequest, verifyPkceCodeVerifier } from "./developerOAuthPkcePolicy.mjs";

const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
const challenge = createHash("sha256").update(verifier, "ascii").digest("base64url");
const request = (overrides = {}) => ({
  clientId: "partner-app-1",
  codeChallenge: challenge,
  codeChallengeMethod: "S256",
  state: "csrf-state-0123456789",
  ...overrides,
});

test("accepts RFC 7636 S256 authorization request and returns frozen snapshot", () => {
  const result = assertPkceAuthorizationRequest(request());
  assert.equal(result.codeChallengeMethod, "S256");
  assert.equal(Object.isFrozen(result), true);
  assert.equal(verifyPkceCodeVerifier(verifier, result.codeChallenge), true);
});

test("rejects plain, missing and unsupported PKCE methods", () => {
  for (const method of ["plain", "", null, "s256", "S256 ", undefined]) {
    assert.throws(() => assertPkceAuthorizationRequest(request({ codeChallengeMethod: method })), /S256_REQUIRED/);
  }
});

test("rejects malformed and noncanonical challenges and missing or weak state", () => {
  for (const value of ["", "abc", "x".repeat(42), "x".repeat(44), "a".repeat(43) + "=", "a".repeat(42) + "+"]) {
    assert.throws(() => assertPkceAuthorizationRequest(request({ codeChallenge: value })), /CHALLENGE_INVALID/);
  }
  const nonCanonical = challenge.slice(0, -1) + "N";
  assert.notEqual(Buffer.from(nonCanonical, "base64url").toString("base64url"), nonCanonical);
  assert.throws(() => assertPkceAuthorizationRequest(request({ codeChallenge: nonCanonical })), /CHALLENGE_INVALID/);
  for (const state of ["", "short", "has space in it!!", "line\nbreak-state", "x".repeat(513)]) {
    assert.throws(() => assertPkceAuthorizationRequest(request({ state })), /STATE_REQUIRED_OR_INVALID/);
  }
});

test("rejects malformed client identifiers", () => {
  for (const clientId of ["", " partner", "a".repeat(129), "partner/id", "partner?x"]) {
    assert.throws(() => assertPkceAuthorizationRequest(request({ clientId })), /CLIENT_ID_INVALID/);
  }
});

test("rejects unknown, missing, inherited and accessor-backed request fields without getter execution", () => {
  assert.throws(() => assertPkceAuthorizationRequest({ ...request(), tenantId: "attacker" }), /REQUEST_INVALID/);
  const missing = request();
  delete missing.state;
  assert.throws(() => assertPkceAuthorizationRequest(missing), /REQUEST_INVALID/);
  const inherited = Object.assign(Object.create({ elevated: true }), request());
  assert.throws(() => assertPkceAuthorizationRequest(inherited), /REQUEST_INVALID/);
  let getterCalls = 0;
  const accessor = request();
  Object.defineProperty(accessor, "codeChallenge", { enumerable: true, get() { getterCalls += 1; return challenge; } });
  assert.throws(() => assertPkceAuthorizationRequest(accessor), /REQUEST_INVALID/);
  assert.equal(getterCalls, 0);
});

test("normalizes hostile and revoked request proxies", () => {
  for (const trap of ["getPrototypeOf", "ownKeys", "getOwnPropertyDescriptor"]) {
    const hostile = new Proxy(request(), { [trap]() { throw new Error("hostile"); } });
    assert.throws(() => assertPkceAuthorizationRequest(hostile), /REQUEST_INVALID/);
  }
  const revoked = Proxy.revocable(request(), {});
  revoked.revoke();
  assert.throws(() => assertPkceAuthorizationRequest(revoked.proxy), /REQUEST_INVALID/);
});

test("verifies the exact S256 verifier and rejects wrong or malformed verifiers", () => {
  assert.equal(verifyPkceCodeVerifier(verifier, challenge), true);
  assert.equal(verifyPkceCodeVerifier(verifier + "x", challenge), false);
  assert.equal(verifyPkceCodeVerifier("a".repeat(42), challenge), false);
  assert.equal(verifyPkceCodeVerifier("a".repeat(129), challenge), false);
  assert.equal(verifyPkceCodeVerifier(verifier, "x".repeat(42)), false);
  assert.equal(verifyPkceCodeVerifier(verifier, "x".repeat(43)), false);
  assert.equal(verifyPkceCodeVerifier(verifier, challenge.slice(0, -1) + "N"), false);
  assert.equal(verifyPkceCodeVerifier(null, challenge), false);
});


test("normalizes hostile thrown Proxy values from request reflection traps without inspecting them", () => {
  let prototypeReads = 0;
  let propertyReads = 0;
  const hostileThrown = new Proxy(new TypeError("attacker-controlled"), {
    getPrototypeOf() {
      prototypeReads += 1;
      throw new Error("hostile thrown-object prototype trap");
    },
    get() {
      propertyReads += 1;
      throw new Error("hostile thrown-object property trap");
    },
  });

  for (const trap of ["getPrototypeOf", "ownKeys", "getOwnPropertyDescriptor"]) {
    const input = new Proxy(request(), {
      [trap]() { throw hostileThrown; },
    });
    assert.throws(
      () => assertPkceAuthorizationRequest(input),
      (error) => error instanceof TypeError &&
        error.message === "OAUTH_PKCE_REQUEST_INVALID",
      `expected ${trap} failures to normalize safely`,
    );
  }

  assert.equal(prototypeReads, 0);
  assert.equal(propertyReads, 0);
});
