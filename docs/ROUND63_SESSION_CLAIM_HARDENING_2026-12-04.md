# AMMB Round63 — Session claim boundary hardening

**Date:** 4 December 2026  
**Base:** isolated Round61 candidate  
**Status:** isolated recovery candidate only; not canonical application source  
**Release decision:** **NO-GO**

## Finding

`server/security.mjs::signSession()` accepted an arbitrary `additionalClaims` object and spread it after mandatory session claims. Current application call sites supplied only MFA-related claims, but the helper did not enforce that boundary. An unsafe future caller could replace account ID, tenant, role, platform role, session version, issuer, audience, issued-at or expiry claims.

## Remediation

- Require optional claims to be a plain object.
- Allow only `mfaSetupOnly`, `mfaVerifiedAt`, and `stepUpUntil`.
- Validate the boolean and timestamp claim types.
- Keep identity, tenant, role, platform role, session version, issuer, audience, issued-at and expiry under the signer’s control.
- Add regression tests for reserved-claim override, arbitrary-claim injection, invalid types, and legitimate MFA claim handling.

## Verification

| Check | Result | Scope |
|---|---:|---|
| Focused security tests | **7 passed, 0 failed** | Includes 2 new tests |
| Full offline suite | **249 passed, 0 failed, 0 skipped** | Source-contract and isolated helper tests |
| JS/MJS syntax checks | **71/71 passed** | Does not type-check TypeScript/TSX |
| Patch dry-run and reapplication | **PASS** | Exact Round61 candidate |
| Production build | **BLOCKED** | `TS2688: Cannot find type definition file for 'vite/client'` |
| Runtime preflight | **0/15 passed; 15 blocked** | Missing dependencies/lockfile, runtime tools and npm registry access |

## Candidate artifacts

- Patch: [`recovery/patches/ROUND63_SESSION_CLAIM_HARDENING.diff`](../recovery/patches/ROUND63_SESSION_CLAIM_HARDENING.diff)
- Full isolated candidate and evidence ZIPs remain local recovery artifacts; they are not canonical source imports.

The patch preserves the Round61 source lineage and changes only the session helper and its focused tests. It is not the complete canonical repository source tree and has not been imported into GitHub `main`.

## Remaining release gates

- Recover and independently verify Round41–43 full-source ZIP payloads; checksums/manifests alone do not supply source bytes.
- Resolve competing archive lineages and review the known Round20/Iteration16 conflicts.
- Restore reproducible dependency installation and a reviewed lockfile, then pass clean frontend/backend builds.
- Run disposable MongoDB/API, cross-tenant authorization, CSRF, MFA/step-up, moderation/evidence, privacy lifecycle, MAC demo-data lifecycle, browser E2E, accessibility and backup/restore tests.
- Integrate only a provenance-resolved candidate through a dedicated review PR. Do not deploy until all release gates pass.

**No database was connected, no production data was touched, and no deployment or live HTTP verification is claimed.**
