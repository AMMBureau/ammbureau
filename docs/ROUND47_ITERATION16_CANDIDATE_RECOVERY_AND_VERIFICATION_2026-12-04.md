# Round 47 — preserved Iteration 16 source-candidate recovery and verification

**Date:** 4 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Candidate:** `AMMBureau_iteration16_recovery_2026-11-29.zip`, nested in the preserved 2 December handoff bundle  
**Production decision:** **NO-GO**

## Executive result

The preserved handoff bundle was re-opened and its archive manifest was used to locate a complete historical application workspace. The Iteration 16 ZIP was extracted into an isolated candidate directory; it was not overlaid onto other snapshots and was not imported into `main`.

The nested ZIP passed CRC validation, and its SHA-256 and byte size exactly matched the handoff's `evidence/archive_manifest.csv` entry:

- Archive count in handoff manifest: **85**
- Candidate archive entries: **176**
- Candidate archive size: **1,700,529 bytes**
- Expected SHA-256: `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`
- Computed SHA-256: `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`
- SHA-256 match: **PASS**
- ZIP CRC/integrity: **PASS**

## Reproduced candidate checks

All commands below ran in the isolated Iteration 16 workspace, not against GitHub `main`.

| Check | Result | Scope |
|---|---:|---|
| Offline contract/security/privacy/tenant/demo suites | **126 passed, 0 failed, 0 skipped** | 102 + 9 + 6 + 9 tests across the four test command groups |
| JavaScript syntax | **29/29 passed** | `.mjs` and `.js` files under scripts/server/src |
| Source audit | **79 Express routes inventoried** | Static source inventory |
| Source audit server files | 34 | Static inventory |
| Source audit server model files | 20 | Static inventory |
| Source audit frontend files | 12 | Static inventory |
| Source audit scripts | 28 | Static inventory |
| Source audit documentation files | 78 | Static inventory |

The candidate contains a Vite/React/TypeScript client, an Express/Mongoose API, Docker/Compose configuration, security and privacy contract tests, tenant controls, and MAC demo-data lifecycle code. Its README explicitly describes it as an MVP under development and records important unfinished capabilities.

## Remaining blockers and limits

- `node_modules` is absent. No clean dependency install was completed in this pass.
- No supported dependency lockfile was present in this candidate workspace.
- No frontend/backend production build or TypeScript project type-check is claimed.
- No MongoDB process or disposable database was started; no API/database integration, migration, or live tenant-boundary test was run.
- No browser E2E, accessibility, deployment, TLS, monitoring, backup/restore, or production security verification was performed.
- This archive is one historical snapshot. It does not resolve the 143 divergent normalized paths across the full archive collection.
- The Round43 candidate ZIP payloads remain separately unavailable in the inspected handoff; this report does not claim to verify them.
- GitHub `main` remains documentation-only. No application source has been imported or merged.

## Module and release accounting

The previous 97-row requirements classification is not changed by this candidate-only verification:

| Classification | Rows |
|---|---:|
| Source implemented, runtime unverified | 15 |
| Foundation | 12 |
| Partial | 25 |
| Planned | 40 |
| Release gates | 2 |
| Prototype/concept/metadata | 3 |
| **Total** | **97** |

**Production-certified: 0/97.** The 79 Express routes are a route inventory, not a product-module count. Do not substitute route counts or archive entry counts for the requirements/module catalog.

## Next controlled steps

1. Compare Iteration16 against the other 84 preserved archives using path-normalized manifests and content hashes; record all conflicts and security-sensitive decisions.
2. Select a canonical source snapshot by evidence, not filename or recency alone; retain the original archives and manifest.
3. Reconcile the 143 divergent normalized paths and generate a complete source-file manifest.
4. Restore dependencies using an available registry or verified offline cache; generate and review a genuine lockfile.
5. Pass frontend/backend type-check and build, then run the combined candidate suite.
6. Import the reconciled source through a dedicated pull request after branch protection is enabled.
7. Execute disposable MongoDB/API, cross-tenant, authorization, MFA/step-up, moderation/evidence, erasure, MAC demo-data cleanup, browser E2E and operational recovery tests.

## Release decision

This is a meaningful source-recovery and offline-verification milestone, but it is not application integration or runtime certification. Production remains **NO-GO** until all release gates have evidence.


## Round 47 continuation — independent recheck

The preserved bundle and candidate were re-opened in the recovery workspace on 4 December 2026.

- Re-ran the full `npm run test:offline` command: **126 passed, 0 failed, 0 skipped** across its four test groups (102 + 9 + 6 + 9).
- Re-ran Node syntax checks across `scripts`, `server` and `src`: **29/29 passed**.
- Re-ran `node scripts/source-audit.mjs docs/SOURCE_AUDIT_INVENTORY.json`: **79 Express routes**. Route groups: admin 15, auth 9, chapters 1, config 1, events 2, health 1, introductions 4, members 8, notifications 5, platform 7, privacy 6, ready 1, reports 1, services 9, tenant 3, verification 2, Wali 4.
- Attempted dependency installation with scripts disabled, no audit/funding requests, and a 15-second fetch timeout. The command did not complete before the 60-second execution limit; no `node_modules` or `package-lock.json` was produced.
- Attempted `npm run build`. It exited with TypeScript error TS2688: cannot find type definition file for `vite/client`. The missing dependency prevents build verification.
- No database/runtime test was attempted because dependencies and a disposable MongoDB service are not available in this environment.

This recheck confirms the candidate-only offline result but also confirms the build blocker. Do not interpret the 126 offline tests as build, integration, or release certification.
