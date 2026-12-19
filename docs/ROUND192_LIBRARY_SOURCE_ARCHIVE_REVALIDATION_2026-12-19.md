# Round192 — recovered Library source archive revalidation (19 December 2026)

## Purpose and evidence boundary

This record captures a fresh materialization and independent revalidation of the original Round20, Iteration16 and Round23 ZIP artifacts preserved in the ChatGPT project Library. It is candidate-source evidence only. None of these archive snapshots is being represented as integrated application source on canonical `main`.

## Exact source artifacts

| Candidate | Preserved artifact | Bytes | SHA-256 | ZIP CRC |
|---|---|---:|---|---|
| Round20 | `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip` | 1,317,096 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | PASS |
| Iteration16 | `AMMBureau_iteration16_recovery_2026-11-29.zip` | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | PASS |
| Round23 | `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip` | 1,342,554 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | PASS |

All three files were materialized from Library entries by their exact file IDs, independently SHA-256 hashed, and fully extracted with Python `zipfile`; `ZipFile.testzip()` returned no corrupt member. The archive entry counts were 244 (Round20), 176 (Iteration16), and 250 (Round23).

## Normalized source inventory

File inventories exclude directory entries and normalize each archive's workspace root:

| Candidate | Files |
|---|---:|
| Round20 | 233 |
| Iteration16 | 163 |
| Round23 | 239 |

Round20 versus Iteration16:
- 114 shared paths.
- 48 shared paths byte-identical.
- 66 shared paths divergent.
- 119 Round20-only paths.
- 49 Iteration16-only paths.

Round20 versus Round23:
- 233 shared paths.
- 231 shared paths byte-identical.
- 2 divergent shared paths: `.env.example` and `package.json`.
- 6 Round23-only paths, comprising recovery/manifest/documentation material and the erasure-default regression test.

The Round23 candidate retains the Round20 `src/App.tsx` exactly (101,960 bytes; SHA-256 `e55c5dd16207d0d931abd635fd2d25c27200d5b0d79a2bb7a682205dafa82c3f`) and the same `server/index.ts` (160,340 bytes; SHA-256 `0e00d003725faf2ef461b97b289eb599cade47aba7988dfc9dd16d2eb32eeda0`). Its `package.json` is a declared divergent path and must be reconciled with the patch manifest before promotion.

Iteration16's `src/App.tsx` is 80,969 bytes (SHA-256 `50351a39d68451fefea83a5696edf5a0c8dd45ef45cf1e2fb0e32ab189d6afc6`). Its `server/security.mjs`, `server/authorization.ts`, and `server/tenantContext.ts` also differ from Round20. The 66 divergent shared paths and 49 Iteration16-only paths still require security-aware semantic review; no wholesale overlay is approved.

## Fresh offline candidate test runs

All commands were run from each extracted archive root, without installing project dependencies:

| Candidate | Command | Passed | Failed | Skipped |
|---|---|---:|---:|---:|
| Round20 | `npm run test:offline` | 244 | 0 | 0 |
| Iteration16 | `npm run test:offline` | 126 (102 + 9 + 6 + 9 chained groups) | 0 | 0 |
| Round23 | `npm run test:offline` | 246 | 0 | 0 |

These are archive-local Node contract/unit suites. They do not prove dependency installation, production build, browser execution, MongoDB/API runtime, authenticated authorization, cross-tenant behavior in a running service, or deployment.

## Canonical repository integration boundary

The current canonical repository contains the responsive preview workspace and its isolated frontend lockfile/build workflow, but that is not the recovered full product frontend. The complete Round20/Round23 `src/App.tsx`, root `package.json`, full `server/index.ts` bootstrap/routes and backend dependency graph have not been imported into `main`. The Round20/Iteration16 semantic reconciliation is incomplete. The specifically named 322-file Round68 ZIP was not present in the complete Library listing; do not substitute another archive with a similar name.

## Next controlled integration steps

1. Preserve these exact archive hashes and the normalized inventory as immutable evidence.
2. Finish the 66 divergent shared-path and 49 Iteration16-only semantic decisions, prioritizing authentication/MFA, authorization, tenant scope, privacy/erasure, moderation/evidence, demo-data ownership, audit integrity, dependencies and route registration.
3. Reconcile all later security patches against their exact declared parents; never replay a patch on an unknown base.
4. Create a dedicated application integration branch from current `main`, import the selected complete source tree with a complete path/hash manifest, and fetch it back to verify every uploaded file.
5. Establish the full root/backend dependency graph and authentic lockfile, then run clean frontend/backend builds and the full candidate suites.
6. Run disposable MongoDB/API integration, authenticated browser E2E, cross-tenant negative tests, accessibility/localization checks, and authenticated staging/rollback/restore acceptance.

## Release decision

The preview frontend package build is verified separately by PR #120. The full application remains not integrated and not live-runtime verified. MAC vault/provider adapters, secure provisioning, environment synchronization, release orchestration, the autonomous-agent lifecycle, backup/restore and production deployment are not certified. **Production remains NO-GO.**
