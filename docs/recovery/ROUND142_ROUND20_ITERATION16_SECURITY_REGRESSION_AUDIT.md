# Round142 — Round20 versus Iteration16 security regression audit

**Date:** 10 December 2026  
**Scope:** Read-only source comparison of the preserved Round20 candidate against Iteration16. No candidate code was changed and no application source was imported into `main`.

## Executive decision

**Do not select Round20 as the canonical successor without security remediation.** Round20 adds substantial later functionality, but targeted comparison found security controls present in Iteration16 that are absent or weaker in Round20. This is not a cosmetic divergence: at least one bootstrap privilege-elevation path is materially unsafe.

## Confirmed high-priority findings

### P0 — Existing account can be elevated to platform administrator without proving the configured bootstrap password

Round20's `bootstrapAdmin` queries an existing account by email and immediately sets `platformRole='platform_admin'` and `role='master_admin'`. It does not select the password hash or verify the supplied `BOOTSTRAP_ADMIN_PASSWORD`. If bootstrap is configured and an account with that email already exists, the startup path can elevate that account without matching the configured password.

Iteration16 explicitly selects `+passwordHash`, refuses inactive accounts, verifies the supplied password with `verifyPassword`, and throws on mismatch before changing privileges. Restore that guard and add a regression test before any deployment or merge.

### P1 — Cookie-authenticated mutation CSRF guard removed

Iteration16 checks POST/PUT/PATCH/DELETE requests carrying the `ammb_session` cookie and requires a matching Origin or Referer. Round20 has an origin rejection middleware, but no equivalent session-cookie-specific mutation guard. An absent Origin header is not rejected by Round20's generic middleware. Restore the explicit CSRF guard and keep bearer-only non-cookie clients working.

### P1 — Reverse-proxy and client-IP trust configuration drift

Iteration16 enables Express proxy trust only when `TRUST_PROXY=1`, and the Nginx configuration overwrites `X-Forwarded-For` with `$remote_addr`. Round20 hard-codes one trusted proxy hop and uses `$proxy_add_x_forwarded_for`. Compose currently binds the API to loopback, which is a mitigating deployment constraint, but the trust contract is less explicit and must be reconciled with every supported deployment topology before relying on `req.ip` for audit and throttling.

### P1 — Frontend Content Security Policy weakened

Iteration16 Nginx CSP uses `style-src 'self'`, restricts image sources to same-origin/data/blob, and includes `upgrade-insecure-requests`. Round20 permits `style-src 'unsafe-inline'` and `img-src ... https:`, broadening the browser policy. Round20 also removed the API-side CSP response header. Reconcile the actual frontend asset requirements and restore the strictest compatible policy; do not blindly copy a policy that breaks the app.

### P1 — Production signing-secret placeholder rejection removed

Iteration16 rejects known default/placeholder JWT secrets even if their length meets the minimum. Round20 only checks for a non-empty secret of at least 32 characters. A sufficiently long placeholder can therefore satisfy the Round20 startup check. Restore the denylist/pattern rejection and add a startup contract test.

## Reproduction

Copied the three Iteration16 contract test files into an isolated copy of Round20 and ran them from the Round20 workspace:

- CSRF contracts
- Proxy-hardening contracts
- Bootstrap/registration security contracts

Result: **1 passed, 13 failed**. Failures are source-contract regressions and not a live exploit demonstration. The test run did not start an API or database. The observed source differences independently confirm the CSRF guard omission, fixed proxy trust, CSP weakening, missing placeholder-secret rejection, and unverified bootstrap elevation.

## Additional notes

- Round20's `package.json` no longer includes the Iteration16 CSRF, source-audit, proxy-hardening, tenant-aggregation guard, public-discovery projection, and member-discovery privacy tests in its main offline test command. Their removal from the test command is not evidence those protections are no longer needed.
- Round20 adds MFA, moderation evidence/appeals, erasure, rate-limiting, and compensation workflows. These are valuable additions and should be preserved through a deliberate merge, not discarded by reverting wholesale to Iteration16.
- The comparison was limited to named source paths and contract checks. It is not a complete security audit or runtime penetration test.

## Required remediation sequence

1. Fix bootstrap elevation: verify existing account is active and the configured password matches its stored password hash before granting platform privileges; refuse mismatch.
2. Restore cookie-session CSRF Origin/Referer validation for mutating methods.
3. Restore explicit opt-in proxy trust and enforce the proxy's forwarded-header overwrite contract for each deployment topology.
4. Restore placeholder/default JWT secret rejection.
5. Reconcile strict CSP with actual UI needs and restore CSP/security-header tests.
6. Re-add retained Iteration16 security, privacy, discovery and tenant-aggregation tests to the candidate test matrix.
7. Run the combined Round20 + Iteration16 offline suite, then dependency install/build, disposable MongoDB/API, cross-tenant negative tests and browser E2E.
8. Only then create a reviewed canonical source candidate and propose it for integration.

**No Round20 or Iteration16 source was imported into canonical `main`. Production remains NO-GO.**


## Round142 isolated remediation experiment — 10 December 2026

A separate working copy of Round20 was patched without touching canonical `main`. The patch preserves the later Round20 feature set and restores the following Iteration16 controls: password verification before existing-account bootstrap elevation; cookie-session CSRF Origin/Referer validation; opt-in one-hop proxy trust; Nginx forwarded-for overwrite; placeholder JWT-secret rejection; restrictive API and frontend CSP; private Compose API; explicit deployment docs; non-production opt-in safeguards for the tenant-isolation smoke script; and registration setup compensation/token invalidation. The related contract tests were restored to the candidate offline test command. Two existing contracts were reconciled to assert the stronger private API and explicit opt-in proxy design.

Verification in the isolated candidate after remediation:
- Focused security contracts: **16/16 passed**.
- Combined offline suite: **260/260 passed**.
- Node syntax checks: **74/74 passed**.
- Runtime preflight remains **0/15 passed; 15 blocked** (no installed dependencies/lockfile; Docker/Podman/MongoDB/ClamAV unavailable; npm registry DNS `ECONNREFUSED`). No API/DB/build/E2E/deployment proof is claimed.
- Created a fresh manifest for 239 files and packaged the candidate into `AMMB_Round142_Security_Reconciled_Source_Candidate.zip`; the archive has 240 entries, passes ZIP CRC validation, and has SHA-256 `ca109ab665ad6fab616eec27a6bd537024d6f717eca9c422455b0f6b11768a6e`.

This remains an isolated candidate. The archive has not been imported into canonical `main`; full reconciliation of the remaining 66 divergent shared files and unique files is still required. See the candidate's `docs/ROUND142_SECURITY_RECONCILIATION.md` for scope and limits.


## Complete path-level reconciliation inventory

A new `ROUND20_ITERATION16_FILE_RECONCILIATION.csv` is included in the isolated candidate archive. It records normalized path, status, byte count and SHA-256 for both snapshots across the full union: 233 Round20 files, 163 Iteration16 files, 114 shared paths (48 byte-identical, 66 divergent), 119 Round20-only and 49 Iteration16-only. This is a complete path/hash inventory, not a substitute for reviewing each divergent file's semantics.

The refreshed candidate archive has 241 ZIP entries and 240 manifest-verified files; ZIP CRC validation passed. SHA-256: `8f36b599bd87eebc378c0190af13c1e8c21c64ecfc8f6a66a4fc72466984b50b`.
