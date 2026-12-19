# AMMB Whole-Project Frontend — Round39 Source Reconciliation Checkpoint

**Date:** 14 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Canonical branch inspected:** `main`  
**Purpose:** Record a fresh, reproducible source-level comparison before selecting or integrating the complete frontend. This is not an application integration or deployment claim.

## 1. Canonical repository state

The GitHub API recursive tree for `main` returned tree SHA `a9d8f273260ea52da46850465aaee31b15b2552d`, 221 entries, and `truncated=false`.

The top-level tree contains `.github`, `.gitignore`, `README.md`, `RECOVERY_STATUS.md`, `docs/`, `recovery/` and `scripts/`. It contains no `frontend/`, `src/`, `server/`, `client/`, `api/`, `apps/` or `packages/` application source root. The complete product frontend is therefore not integrated into canonical `main`.

## 2. Recovered source material inspected in this checkpoint

The Library copy of `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip` was materialized and independently checked:
- Size: 1,311,792 bytes.
- SHA-256: `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`.
- ZIP integrity: `unzip -t` passed with no errors.
- Extracted tree: 235 files.
- `src/App.tsx`: 101,960 bytes; SHA-256 `e55c5dd16207d0d931abd635fd2d25c27200d5b0d79a2bb7a682205dafa82c3f`.

The separately maintained local Round23/Round38 candidate workspace was inspected:
- Extracted working tree: 249 files.
- `src/App.tsx`: SHA-256 `df121bef4310a6e1d7675798aa9768dd877aa2ce3b0938247a098b5aabba4761`.
- `src/components/NotificationInboxPanel.tsx` exists in this later candidate but not Round20.
- A file-by-file SHA-256 comparison found 14 paths present only in the later candidate and five shared paths with different bytes.

### Shared paths with differing bytes

| Path | Round20 SHA-256 | Round23/Round38 candidate SHA-256 |
|---|---|---|
| `.env.example` | `01494b157821921610535145cf5555ed1096385f8e10dd0e504957ad243d0a83` | `056964bd1b3681ceb28d65342ab7f618d9c17d6248e371e3438a35e306d83887` |
| `package.json` | `c7e174233111d3342ee8dac83200e2b5976f4562146d9762c3f5136ee93e77f5` | `0cb53e68d90d50f28a0be5f625b0f11bb3cfd8e9c9e94571e6da7972e6776525` |
| `scripts/notification-dispatcher-contract-tests.mjs` | `e5382c8f2eb2e56fcf4e68c963a10aca44ca9dc1e278ac41fe0ace7771903faf` | `8a7e06f948c9c2d827da6dfbf7f242da22a49087e5ba13b40c47d660623331a9` |
| `src/App.tsx` | `e55c5dd16207d0d931abd635fd2d25c27200d5b0d79a2bb7a682205dafa82c3f` | `df121bef4310a6e1d7675798aa9768dd877aa2ce3b0938247a098b5aabba4761` |
| `src/styles.css` | `2a525b951c678d42767f54ab7271f01d463b83e56a5e04cdf03eed0333339a68` | `2652461de4c7eca569fe66471cadccf15e1fcab28ff214fa61bbe75587b064b0` |

The later candidate's 14 additional files include notification inbox UI, frontend role/mobile-navigation regression tests, button-semantics tests, registration password-policy tests, mobile-navigation source/test files, Round37/Round38 audit reports and patch evidence. These are candidate deltas, not proof that all historic Round24–Round38 patch lineage is fully replayed and reconciled.

The Round23 base `SOURCE_FILE_MANIFEST.json` identifies its original source archive as `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip` with SHA-256 `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`. The Round23 environment-default patch has its own `ROUND23_PATCH_MANIFEST.json`. Later local changes must retain their individual evidence and must not be misrepresented as part of that original Round23 patch manifest.

## 3. Existing PR scope checked

- PR #85 changes 15 files, including a small `frontend/` React/Vite workspace shell. Its own description explicitly says module entry points are placeholders and the role selector is preview-only, not authentication or authorization.
- PR #96 changes 19 files, adding hash navigation, browser history and accessibility semantics to that same shell. It explicitly does not integrate the recovered full product frontend.
- PR #87 contains tenant query/model safety primitives, but not the complete backend bootstrap, all route integration or a full application.
- PR #88 contains member-discovery privacy primitives, but its own acceptance notes leave API route/bootstrap integration, audit/outbox integration, counselor integration and frontend consent controls outstanding.

None of these PRs alone is a complete operational product frontend.

## 4. Candidate-local verification boundary

The current local Round23/Round38 candidate's latest reported offline suite is 260 passed, 0 failed, 0 skipped. The production build remains blocked before compilation by `TS2688: Cannot find type definition file for 'vite/client'`.

These results apply to the isolated candidate workspace only. They are not a build or test result for canonical `main`, and they do not establish browser E2E, live API/MongoDB, authenticated staging, provider delivery, tenant-boundary runtime isolation or production operation.

## 5. Integration decision and next work

1. Preserve Round20, Iteration16, Round23 and all later patch artifacts independently with archive and per-file hashes.
2. Recover and replay the complete missing patch chain in parent order; do not treat the latest working directory as a proven linear history where parent artifacts are missing.
3. Reconcile every changed shared file, beginning with `src/App.tsx`, styles, `package.json`, environment configuration and notification dispatch.
4. Produce a canonical file-level manifest that maps each route/workflow to frontend component, API endpoint, DTO, model, authenticated role, tenant/chapter scope, consent gate and acceptance test.
5. Integrate only after route/API/security reconciliation on a dedicated application integration branch.
6. Restore dependencies from authentic manifests/lockfiles, resolve the `vite/client` blocker, and run clean frontend/backend builds.
7. Verify the complete authenticated lifecycle in disposable staging: browser E2E, tenant/chapter negative tests, MFA/step-up, member/Wali journeys, discovery/introductions, messaging/media, verification/moderation/appeals, chapters/events/services, billing/entitlements, notifications, privacy/export/erasure, MAC/MAD/demo-data controls, agent workspace, monitoring and backup/restore.
8. Keep production NO-GO until all release gates have passing evidence.

**Status:** Fresh source reconciliation evidence recorded. Complete application integration and live authenticated deployment remain outstanding.