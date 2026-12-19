# Round243 — frontend accessibility and source-archive revalidation

**Date:** 19 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Branch:** `main`  
**Verified head:** `cda76f4da897694fa1f7ae57546736f863849e45`

## Changes committed

- `frontend/src/App.tsx`: dynamic workspace notices now use `role="status"` and `aria-live="polite"`; the dismiss control has explicit `type="button"`.
- `frontend/src/countries.test.mjs`: added a regression contract requiring polite announcement semantics for dynamic status notices.
- Existing country-search fixes remain in place: Unicode diacritic normalization and typographic-apostrophe normalization.
- Country dataset remains 249 unique ISO alpha-2 entries.

## Exact CI evidence

Latest workflow runs on the verified head:

- Frontend build and tests: [run 50485304946](https://github.com/AMMBureau/ammbureau/actions/runs/50485304946) — passed.
- Recovery governance checks: [run 50485304949](https://github.com/AMMBureau/ammbureau/actions/runs/50485304949) — passed.
- Frontend job steps all succeeded: lockfile install, TypeScript/Vite build, frontend contract tests.
- Test log: 23 tests, 23 passed, 0 failed.
- Vite transformed 1,581 modules and completed the build.

These checks apply to the frontend workspace and repository governance workflow only. They do not prove complete application integration or live runtime readiness.

## Independent source archive revalidation

The following Library artifacts were materialized and independently checked in the working environment. SHA-256 values below are computed from the exact materialized bytes; ZIP CRC checks returned no failing member.

| Artifact | Size | SHA-256 | ZIP members |
|---|---:|---|---:|
| Round20 source archive | 1,317,096 bytes | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 233 |
| Iteration16 archive | 1,700,529 bytes | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 163 |
| Round23 candidate archive | 1,342,554 bytes | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | 239 |

Round20 SHA-256 matches the Round23 patch manifest's declared parent archive SHA-256. The Round23 patch manifest declares three changes: `.env.example`, `package.json`, and the added `scripts/erasure-env-config-tests.mjs`. The Round23 archive contains the 233 Round20 paths plus six candidate/report/manifest files; only the two existing source paths differ from Round20. This confirms archive lineage for this patch, not production suitability.

Normalized source-path comparison between Round20 and Iteration16:

- Shared paths: 114
- Byte-identical shared paths: 48
- Divergent shared paths: 66
- Round20-only paths: 119
- Iteration16-only paths: 49

Do not wholesale-overlay either archive. Each divergent path still requires semantic review, parent-aware patch replay, dependency compatibility and focused tests.

## Current canonical repository boundary

A fresh recursive GitHub tree query for `main` returned 413 tracked files, of which 49 are under the current frontend/server source directories. No root `package.json`, root `package-lock.json`, or root `tsconfig.json` exists. The committed frontend package builds independently; it is still a preview workspace, not the recovered full application.

The frontend continues to expose preview-only role switching and module placeholders. Those client-side controls are not authentication or authorization. Live profile, discovery, introduction, Wali, verification, moderation, MAC/MAD, audit and tenant workflows remain unconnected or incomplete.

## Remaining P0/P1 work

1. Reconcile all 66 Round20/Iteration16 divergent paths with exact lineage and security review; preserve both source histories.
2. Recover and reconcile all additional archive payloads and sequential patch chains; do not promote PR #149 while its repository patch bytes differ from the replay-tested artifact.
3. Build a review-branch integration plan for the complete application, including root dependency manifests and lockfile, server bootstrap/routes/services, frontend, tests and docs.
4. Restore reproducible full-application dependency installation and clean frontend/backend builds.
5. Verify disposable MongoDB/API runtime, route-level authorization, tenant isolation, privacy/erasure, moderation/evidence, notifications, entitlements and MAC lifecycle.
6. Complete browser E2E, accessibility, backup/restore, deployment and rollback acceptance.
7. Keep production **NO-GO** until all applicable gates pass on one exact integrated commit.

## Release decision

**Production remains NO-GO.** No deployment, authenticated live application, autonomous agent lifecycle or Telegram provisioning is certified by this report. Never commit secrets, credentials or private member data.
