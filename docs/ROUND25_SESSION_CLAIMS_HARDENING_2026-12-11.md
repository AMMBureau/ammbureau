# AMMB Round25 — Session Claim Integrity Hardening

Date: 2026-12-11  
Status: isolated candidate remediation; not integrated into application source on `main`.

## Finding

The recovered Round23 `server/security.mjs` implementation of `signSession(account, secret, now, additionalClaims)` spread `additionalClaims` after the reserved JWT claims. As written, a caller could override `sub`, `tenantId`, `role`, `platformRole`, `sessionVersion`, `iss`, `aud`, `iat`, or `exp`.

The current application call sites pass server-constructed MFA claims, so this review has **not established an HTTP-exploitable path**. The helper nevertheless exposed an unsafe extension point: a future or unintended caller passing untrusted values could mint a correctly signed token with forged identity or tenant context.

## Remediation in the isolated Round24 replay

- Allowlist only `mfaVerifiedAt`, `mfaSetupOnly`, and `stepUpUntil` as additional claims.
- Reject arrays, null/non-object values, unknown claim names, invalid timestamps, and non-boolean setup flags.
- Place approved additional claims before reserved identity, tenant, issuer, audience, issued-at, and expiry claims, ensuring reserved claims remain authoritative.
- Add tests for attempts to override identity, tenant, role, platform role, session version, issuer, audience, expiry, and arbitrary privilege flags.
- Add type/range validation tests for approved claims.

## Verification

- Patch applies cleanly to a fresh copy of the preserved Round23 source snapshot.
- Replayed `scripts/security-tests.mjs`: **7 passed, 0 failed**.
- Full Round24 offline suite after this change: **248 passed, 0 failed**.
- Dedicated member-discovery privacy suite: **7 passed, 0 failed**.

Patch SHA-256: `ccfbde2681c4cdf8d99456b88645695736d60146c0b6c80297fead3eea89b68b`.

## Limits and release status

This is candidate-only source evidence. It has not been integrated into `main`, and no dependency-backed TypeScript/Vite build, live HTTP/API test, MongoDB runtime test, or browser test is claimed. The repository currently has no integrated application source roots. Production remains **NO-GO** pending canonical source reconciliation, branch protection, reproducible builds, and runtime verification.

No secrets or credentials are included.
