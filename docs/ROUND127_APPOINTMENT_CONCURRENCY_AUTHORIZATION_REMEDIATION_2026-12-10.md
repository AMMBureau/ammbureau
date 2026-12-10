# Round127 — Counseling Appointment Concurrency and Authorization Remediation

**Date:** 10 December 2026  
**Candidate lineage:** Round23 baseline + Round125 + Round126 + Round127  
**Status:** Isolated source candidate; not merged into canonical `main`; not deployed.

## Finding

The counseling appointment PATCH route previously loaded an appointment, checked authorization and state, then mutated and saved the stale document. A member cancellation racing with a counselor confirmation/decline/completion could overwrite a newer status. The same route allowed `admin` and `master_admin` status overrides without a dedicated permission in the deny-by-default permission catalog.

## Changes

- Appointment status changes now use `findOneAndUpdate` with the observed current status in the filter, so only one concurrent transition can win. A stale transition receives HTTP 409 and must reload.
- The conditional write also includes the member/counselor ownership predicate for those actors.
- Administrator override is now gated by the explicit `appointments.manage` permission, added to the tenant `admin` and `master_admin` permission sets. Other roles remain denied.
- Request bodies are strict; unknown fields are rejected.
- Notifications and audit records are emitted only after the conditional update succeeds, using the returned updated document.
- Added an offline contract test for atomic transition and permission-gating expectations.

## Verification

- Focused active-request/appointment contract suite: **12 passed, 0 failed**.
- Full offline suite on the candidate: **258 passed, 0 failed, 0 skipped**.
- JavaScript syntax checks: passed for all repository `.js` and `.mjs` files.
- Patch replay: Round127 patch applied cleanly to a fresh Round125+126 replay; changed files byte-compared with the candidate.
- Reverse patch check: passed.
- Patch SHA-256: `1ee20ab0c2cdd436fac95f9b432b4342a12c0ed0b408935f6b469200a65eb604`.

## Runtime environment recheck

- Runtime preflight: **0/15 passed; 15 blocked**. Project-local Vite, TypeScript, React, React DOM, Express, Mongoose, Vitest and tsx are absent; no dependency lockfile; Docker, Podman, MongoDB server/shell and ClamAV scanner are unavailable; npm registry DNS returned `ECONNREFUSED`.
- Build attempt stops at `TS2688: Cannot find type definition file for 'vite/client'`. This is an environment/dependency blocker; the application build did not complete.

## Limitations and release status

The tests are offline source-contract tests, not live HTTP/database concurrency tests. MongoDB transaction/replica-set behavior, API runtime, dependency installation, TypeScript/Vite build, browser E2E, and deployment remain unverified. The patch is a candidate artifact only. It has not been pushed as source code, merged, or deployed. Production remains **NO-GO** until repository lineage/source integration, dependency/build restoration, live runtime and security verification, and remaining privacy/security release gates are completed.
