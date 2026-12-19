# Round235 — live continuation, merged Discover geography and source-integrity recheck

**Date:** 19 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Canonical branch:** `main`  
**Main commit at audit:** `73cd5d7a41c2239cb5ea7b691d93f01123f882aa`

## 1. Completed change — global Discover geography

PR [#170](https://github.com/AMMBureau/ammbureau/pull/170) was reviewed against its exact three-file patch, made ready after CI passed, and squash-merged.

- Merge commit: `73cd5d7a41c2239cb5ea7b691d93f01123f882aa`.
- Updated `frontend/src/countries.mjs`, `frontend/src/App.tsx`, and `frontend/src/countries.test.mjs`.
- Expanded the Discover geography options from 195 sovereign-state baseline entries to 249 assigned ISO 3166-1 alpha-2 entries, including territories, dependencies and special areas.
- Static fetch-back inspection confirmed 249 entries, 249 unique codes and no duplicate codes.
- Added regression checks for dataset size, uniqueness, name/code search and representative territories.
- Updated the visible labels and explanatory text to say countries and territories.

### CI evidence

All three PR-head workflows passed on `95803b40e8c02c5d2645b5aa15c2a28f7bc7b964`:
- Frontend build and tests: [run 50470394318](https://github.com/AMMBureau/ammbureau/actions/runs/50470394318).
- Frontend navigation tests: [run 50470394306](https://github.com/AMMBureau/ammbureau/actions/runs/50470394306).
- Recovery governance checks: [run 50470394268](https://github.com/AMMBureau/ammbureau/actions/runs/50470394268).

Post-merge main workflows also passed on merge commit `73cd5d7a41c2239cb5ea7b691d93f01123f882aa`:
- Frontend build and tests: [run 50470556777](https://github.com/AMMBureau/ammbureau/actions/runs/50470556777).
- Recovery governance checks: [run 50470556798](https://github.com/AMMBureau/ammbureau/actions/runs/50470556798).

**Scope boundary:** this is a complete static ISO geography dataset in the preview Discover selector. It does not complete live member discovery, API persistence, server-side authorization or the whole recovered frontend.

## 2. Source recovery status — archives are available, semantic reconciliation is not complete

The verified Round231 comparison remains controlling:
- Round20: 233 source files.
- Iteration16: 163 source files.
- Shared normalized paths: 114; 48 byte-identical; 66 byte-divergent.
- Round20-only: 119; Iteration16-only: 49.
- Round23 is a small overlay on Round20 (2 changed existing files, 4 additions, 0 removals), not an independent replacement baseline.

All three preserved ZIPs passed CRC and SHA-256 verification. Archive availability is no longer the immediate blocker. Do not overlay snapshots wholesale; every divergent path and unique security control requires semantic selection, provenance and tests.

## 3. Fresh PR #149 integrity hold

A fresh fetch of the exact PR-head file `recovery/patches/ROUND221_ROUND219_EXPRESS_CSRF_MIDDLEWARE_TESTS.patch` from `recovery/round221-round219-express-csrf-middleware-tests` returned:
- GitHub blob SHA: `8457dd6245cc83f4dc0ba41081559fdc237c2e85`.
- Fetched text length: 6,724 bytes as reported by the connector.

The branch's own correction report declares a different expected artifact: 6,726 bytes and Git blob SHA `a6ff6640abca6a70a9264959730df199e24f6b6a`. The current fetched artifact therefore does not match the declared replay-tested identity. The branch's narrative says the issue was corrected, but the file currently fetched from the branch does not substantiate that claim.

A fresh integrity comment was added to PR #149. **PR #149 remains draft and must not be merged.** Resolve only by restoring the exact replay-tested bytes from a verified original artifact, fetching them back, checking SHA-256 and Git blob SHA, then sequentially replaying Round219 and Round221 on a fresh extraction of the exact Round23 parent and byte-comparing all four changed files. Do not reconstruct the patch from its report.

## 4. Canonical application and release boundary

The current `main` contains a real React/Vite preview workspace, selected server models and security helpers, and recovery/evidence records. It still does not contain the complete recovered product frontend/backend as one coherent runnable application. The preview shell is not authenticated product functionality.

Outstanding blockers:
1. Complete path-by-path Round20/Round23/Iteration16 and later security/MAC reconciliation, including exact patch lineage and all candidate-only work.
2. Recover and verify missing later source/patch payloads (including Round68 and any remaining Round67/68, Round129–131 and Round161–163 artifacts).
3. Integrate the complete frontend and matching backend/API in a dedicated branch with path-level source provenance and fetched-back hashes.
4. Restore the genuine root dependency graph and lockfile using a successful approved-registry clean install; then pass root typecheck and full production builds.
5. Verify disposable MongoDB/API runtime, unique active-request constraints and duplicate preflights, CSRF, proxy trust, tenant isolation, MFA, audit/outbox, erasure, demo-data and moderation flows.
6. Complete authenticated browser E2E for all member, Wali, moderator, tenant admin and platform admin journeys.
7. Complete MAC vault/provider adapters, redacted environment sync, deployment registry, release/rollback, backup/restore and the permissioned autonomous-agent/Telegram lifecycle.
8. Map all 97 requirements and 26 workstreams to exact implementation paths, APIs, permissions, tests and acceptance evidence.

## 5. Release decision

**Production remains NO-GO.** PR #170 is a successful, narrowly scoped frontend increment. Its passing CI must not be misrepresented as a full product build, live API/database acceptance, authenticated staging, or deployment approval.

Never commit credentials, secrets, database URIs, private member data or populated environment values.
