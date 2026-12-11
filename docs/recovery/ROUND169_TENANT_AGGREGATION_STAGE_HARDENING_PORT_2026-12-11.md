# AMMB Round169 — tenant aggregation stage hardening port

**Date:** 11 December 2026  
**Base candidate:** Round168 isolated candidate  
**Base archive SHA-256:** `f7de5bdcd36b3096af435f471fd5b01f19936320637abb80cb1e24459eeb4a14`  
**Source evidence:** Round38 candidate patch archive; Round38 parent chain is not reconstructed here.  
**Disposition:** independently reviewed behavioral port; candidate-only; no source merged to `main`.

## Scope

Ported the narrow Round38 change to the existing `server/tenantQuerySafety.mjs` helper and its focused tests. The denylist now also rejects aggregation stages that require first-stage placement before the tenant plugin's prepended `$match`, bypass ordinary collection scoping, or expose server/global metadata: `$geoNear`, `$search`, `$vectorSearch`, `$documents`, `$changeStream`, `$currentOp`, `$collStats`, `$indexStats`, `$planCacheStats`, `$listLocalSessions`, and `$listSessions`.

This is a path-level port, not a replay of Round37/Round38 ancestry. No broad `server/index.ts` snapshot replacement was attempted.

## Verification

- Focused tenant-query tests: **6 passed, 0 failed**.
- Full offline contract suite: **258 passed, 0 failed, 0 skipped**.
- JavaScript syntax checks: **73 files passed**.
- Runtime preflight: **0/15 passed; 15 blocked** (project dependencies absent, lockfile absent, Docker/Podman/MongoDB/ClamAV unavailable, npm registry DNS returns `ECONNREFUSED`).
- Build: **blocked** at `TS2688: Cannot find type definition file for 'vite/client'`.
- No live database, API, browser, accessibility, deployment, backup, or restore acceptance is claimed.

## Release gate

**NO-GO for production.** The port improves tenant aggregation rejection coverage but does not resolve source archive lineage gaps, dependency reproducibility, or live runtime acceptance. `main` remains docs-only with no integrated application source.
