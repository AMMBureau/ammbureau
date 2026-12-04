# AMMB Round68 — route inventory freshness and authorization contract

**Date:** 4 December 2026  
**Base:** Exact Round67 candidate ZIP, SHA-256 `ee47a3d6ebac30b5d79368cffa769ffeebcdb6fffa63d72dca1406cec1e527e2`.  
**Disposition:** isolated candidate patch only; not integrated into GitHub application source.

## Findings and changes

A fresh scan of the Round67-derived `server/index.ts` found **106 unique HTTP method/path registrations**. The published route inventory also contained 106 rows, but its source-line references were stale because route declarations had moved since its November generation.

Round68:
- Replaced the loose route-count floor in the authorization contract with an exact 106-route count.
- Added a duplicate method/path registration assertion.
- Refreshed all 106 route source-line references in the candidate inventory and updated its generation date.
- Added a regression test proving every documented route maps to a registered route and each source-line reference matches the current candidate source.

## Verification

- Route authorization audit: **6 passed, 0 failed**.
- Full offline suite: **251 passed, 0 failed, 0 skipped**.
- JavaScript/MJS syntax checks: **71/71 passed**.
- No runtime or build claim: the candidate build remains blocked by missing `vite/client` and Node type definitions; dependencies and lockfile are unavailable; no live MongoDB/API, Mongoose integration test or browser E2E was possible.

## Artifacts

- Candidate patch SHA-256: `8f1dcdc0852b23c58da30fadbadd9d264a4362fef0c068beea25dc3a67ca77d4`.
- Candidate ZIP SHA-256: `11f593da87bc6d4801c1eadcc04e828390297aa6a2d19503827cd35815506741`.
- Evidence bundle SHA-256: `e61b5538bab256eec6579134380201962b558d07bd8b3681f7edf30d0dd2178b`.
- Verification summary SHA-256: `bf3cbb67532bc72fa6534cec0efb061a5029787f692898ed4f951947133b31f2`.

The patch is based only on the exact Round67 candidate. It updates audit tests and documentation; it does not change runtime authorization behavior or integrate the application into `main`.

**Production status remains NO-GO.**
