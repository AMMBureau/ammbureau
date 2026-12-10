# Round122 — Round23-derived candidate validation rerun

**Date:** 10 December 2026  
**Candidate archive:** `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip`  
**Archive SHA-256:** `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`  
**Disposition:** OFFLINE VALIDATION PASS; BUILD/RUNTIME BLOCKED.  
**Canonical integration:** NOT INTEGRATED.  
**Release decision:** PRODUCTION NO-GO.

## 1. Archive and patch integrity

- The Round23 patch manifest declares the Round20 archive SHA-256 `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` as its parent.
- The preserved source manifest contains 234 entries: 232 unchanged entries match; the two expected overlay targets are `.env.example` and `package.json`.
- The Round23 patch manifest records three changes: `.env.example`, `package.json`, and `scripts/erasure-env-config-tests.mjs`. All three match their recorded byte sizes and SHA-256 hashes.
- The two additional Round23 documentation files and the recovery manifests/notices remain separate from the original source-file manifest.

## 2. Fresh offline validation

| Check | Result | Interpretation |
|---|---|---|
| `npm run test:offline` | **246 passed, 0 failed, 0 skipped** | Offline contract/security suite |
| Node `--check` across discovered `.js` / `.mjs` files | **71/71 passed** | JavaScript syntax only; not TypeScript/TSX type checking |
| `npm run build` | **BLOCKED** | TS2688: cannot find type definition file for `vite/client` |
| `npm run runtime:preflight` | **0/15 passed; 15 blocked** | Required packages and runtime infrastructure unavailable |
| Offline lockfile generation | **BLOCKED** | `ENOTCACHED` for `@types/cors`; no lockfile was created |

## 3. Runtime preflight blockers

The candidate's preflight reported:

- Project-local packages absent: Vite, TypeScript, React, React DOM, Express, Mongoose, Vitest and tsx.
- No dependency lockfile.
- Docker, Podman, `mongod`, `mongosh` and ClamAV `clamscan` unavailable on PATH.
- npm registry DNS returned `ECONNREFUSED`.

A fresh `npm install --package-lock-only --offline --ignore-scripts` attempt failed with `ENOTCACHED` for `@types/cors`. No `package-lock.json` was produced; no dependency installation is claimed.

## 4. What these results do not establish

- No TypeScript/Vite production build or distributable application artifact.
- No live MongoDB, replica-set transaction, schema/index migration or tenant-isolation verification.
- No API startup or live HTTP security test.
- No browser E2E, accessibility or real-device test.
- No ClamAV runtime, encrypted evidence storage or cleanup runtime test.
- No backup/restore, TLS, deployment, monitoring or disaster-recovery drill.
- No application source integration into canonical GitHub `main`.

## 5. Required next actions

1. Restore access to the trusted npm registry or provide a verified offline package cache.
2. Record Node/npm versions and dependency source; generate and review a reproducible lockfile.
3. Perform a clean dependency install and pass client/server type-check plus production build.
4. Run disposable MongoDB replica-set tests, including tenant isolation, active-request uniqueness, MAC demo lifecycle, moderation evidence and privacy lifecycle.
5. Run API security negatives and browser E2E on the exact candidate commit.
6. Complete Round20/Iteration16 and Round72–Round76 provenance reconciliation before any application-source integration.

**Status:** The 246 offline tests and 71 JavaScript syntax checks pass. Build and runtime remain blocked. The candidate is not canonical application source and remains **PRODUCTION NO-GO**.
