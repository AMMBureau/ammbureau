# Round102 — source candidate reproduction and lineage reconciliation

**Audit date:** 6 December 2026  
**Repository inspected:** `AMMBureau/ammbureau`, branch `main`  
**Production decision:** **NO-GO**  
**Scope:** fresh recovery-artifact verification and offline reproduction. No application source was copied into or merged with `main`.

## 1. Live repository boundary

The latest observed `main` commit before this report was `f0b92165614862b4707b0151b4c9069b82f71f67`. The repository root contains `.github/`, `.gitignore`, `README.md`, `RECOVERY_STATUS.md`, `docs/`, `recovery/` and `scripts/`; it still has no root application `package.json`, `server/` application tree, frontend `src/` tree or dependency lockfile.

The only Actions workflow remains a recovery-governance/documentation validator. Its success is not an application build, offline candidate test, live API test or deployment result.

## 2. Round20 archive and Round23 patch reproduction

The original Round20 archive was recovered from the Library and independently hashed:

- Archive: `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip`
- SHA-256: `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`
- Extracted application files: **233**
- Fresh offline suite: **244 passed, 0 failed, 0 skipped**
- Fresh JavaScript/MJS syntax check: **70 files, 0 errors**

The Round23 candidate patch was also recovered and independently hashed:

- Artifact: `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip`
- SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`
- Base archive SHA matches the Round20 archive above.
- All 234 paths in its preserved source manifest were present and matched either their original source hashes or the two declared patched-file hashes; the third patch-added test file matched its patch-manifest hash. No missing or mismatched manifest path was found.
- Fresh offline suite: **246 passed, 0 failed, 0 skipped**.
- Fresh JavaScript/MJS syntax check: **71 files, 0 errors**.

This establishes a reproducible Round20-derived candidate snapshot and a small Round23 increment. It does not establish that Round23 is the newest or canonical application source.

## 3. Iteration16 lineage remains distinct

The separately preserved Iteration16 archive was independently hashed and retested:

- Archive: `AMMBureau_iteration16_recovery_2026-11-29.zip`
- SHA-256: `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`
- Extracted application files: **163**
- Fresh offline suite: **126 passed, 0 failed, 0 skipped** across its chained test commands.
- Fresh JavaScript/MJS syntax check: **29 files, 0 errors**.

Pairwise file inventory: **114 shared paths**, **66 shared paths with differing bytes**, **119 Round20-only paths**, and **49 Iteration16-only paths**. Of the shared paths, 48 are byte-identical and 66 differ. These counts confirm that a wholesale overlay would discard or replace material from one lineage.

Round20 remains a provisional comparison baseline because of its broader moderation, appeal, MFA, erasure, evidence and lifecycle surface. This is not canonical approval. The 66 shared-file divergences still require semantic review and selective integration.

## 4. Runtime and build gates reproduced

Against the Round23 candidate:

- `npm run runtime:preflight`: **0/15 passed; 15 blocked**.
- `npm run build`: blocked by `TS2688`, missing `vite/client` type definitions.
- No dependency lockfile is present.
- npm registry DNS failed with `ECONNREFUSED`; the dependency installation/lockfile gate cannot be completed in this environment.
- Docker, Podman, MongoDB server/shell and ClamAV are unavailable on PATH.
- No live MongoDB/API, replica-set transaction, browser E2E, accessibility, deployment, monitoring or backup/restore verification is claimed.

The offline test totals above belong to three separate snapshots and must not be added together or represented as tests of GitHub `main`.

## 5. Later Round42 evidence boundary

Round42 checksum and patch-manifest metadata are present in the Library. The manifest reports 300 offline tests, 0/15 runtime preflight and a TS2688 build block, and describes MAC/MAD environment controls. However, the named Round42 full-source and patch ZIP payloads were not present in the current Library ZIP inventory. Their contents and 300-test result could not be independently replayed in this pass; they remain recorded metadata, not fresh verification.

## 6. Disposition and next acceptance gates

1. Preserve Round20 and Iteration16 as separate immutable lineages.
2. Recover the actual Round41/Round42 full-source payload and subsequent candidate patches before treating the Round42 300-test snapshot as reproducible.
3. Complete a provenance-aware semantic review of the 66 divergent shared paths, with route/security regression tests.
4. Select and import the reconciled source on a dedicated review branch first; do not overwrite the governance-only `main` or promote a candidate directly to production.
5. Restore deterministic dependency installation and commit a verified lockfile; then pass clean frontend/backend builds.
6. Run disposable MongoDB replica-set/API, tenant-boundary, authorization, moderation/evidence, privacy-erasure, notification/outbox, MAC demo-data, browser E2E and operational recovery gates.
7. Resolve branch protection under issue #1 before canonical source integration.

**No application source was imported or merged in this round. Production remains NO-GO; 0/97 requirement rows are production-certified.**
