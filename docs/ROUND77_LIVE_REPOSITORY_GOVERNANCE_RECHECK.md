# AMMB Round77 — Live Repository and Governance Recheck

**Scope:** fresh read-only audit of the live GitHub repository after the Round76 documentation merge, plus an independent reproduction of the immutable Round20 offline test suite.  
**Repository:** `AMMBureau/ammbureau`  
**Base commit audited:** `754a940583c8e4b68132dd0e8d5044aad8a52e90`  
**Disposition:** documentation/governance evidence only. No application source, database, credentials, archive or deployment was changed.

## 1. Live repository state

- Default branch: `main`; repository is public and writable by the connected AMMBureau account.
- The repository API reports administrator, maintain and push permissions.
- `main` points to `754a940583c8e4b68132dd0e8d5044aad8a52e90`.
- The recursive Git tree contains recovery documentation, `recovery/patches/`, scripts and the documentation-only governance workflow. It does not contain the canonical application tree: no root `package.json`, `server/` or `src/` application directories.
- Branch inventory: **24 branches**. The GitHub branches API reports `protected: false` for `main` (and for all 24 listed branches). A separate branch-protection endpoint request returned HTTP 403 from the connected integration, so detailed rule configuration could not be inspected.
- Pull requests: **0 open**; **23 merged** in the retrieved repository PR collection. Latest PR #27 (Round76 documentation) is merged.
- Open repository issues: **4** — #1 main-branch protection, #3 MAC demo-data controls, #4 complete/fail-closed demo cleanup, and #6 reproducible dependency installation/build.
- Latest Actions run observed: run #90, `recovery-governance.yml`, conclusion `success`. This workflow validates recovery-documentation invariants; it is not an application install, typecheck, build, integration or E2E pipeline.

## 2. Recovery archive and baseline reproduction

- The Library handoff contains 85 distinct original AMMB project archives; the recorded archive-family comparison identifies 143 normalized paths with divergent contents.
- The materialized Round20 candidate SHA-256 is `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`, matching its recorded checksum.
- The candidate ZIP contains 244 entries and passed ZIP CRC validation.
- Independently reran `npm run test:offline` from a fresh extraction of that exact Round20 archive: **244 passed, 0 failed, 0 skipped**.
- This is Round20 archive-specific offline contract evidence only. It is not evidence that the Round20 tree is canonical, integrated, built, running or production-ready.
- Round72–76 reports describe later isolated candidate patches and higher test counts. Those changes remain explicitly outside `main`; their reported results must not be attributed to the Round20 baseline or to the GitHub default branch.

## 3. Release and governance findings

| Gate | Current evidence | Disposition |
|---|---|---|
| Canonical source in `main` | Application source directories absent | **BLOCKED** |
| Archive provenance | 85 preserved archives; 143 divergent paths | **BLOCKED** |
| Branch protection | `main.protected=false` | **BLOCKED — P0** |
| Documentation governance CI | Latest run #90 succeeded | PASS for documentation invariants only |
| Dependency install / lockfile | No verified successful clean install or lockfile | **BLOCKED** |
| Frontend/backend build | Prior evidence: missing `vite/client` type definitions | **BLOCKED** |
| MongoDB/API runtime | No live runtime evidence | **NOT VERIFIED** |
| Tenant/security/privacy runtime | Offline candidate contracts only | **NOT VERIFIED** |
| Browser E2E/accessibility | No verified run | **NOT VERIFIED** |
| Production | Required gates incomplete | **NO-GO** |

## 4. Required next actions

1. Protect `main` with pull-request review and required passing checks before any application-source integration. The current branch API state is unprotected; the connected integration could not read detailed branch-protection settings.
2. Preserve all 85 archives and complete provenance-based reconciliation of the 143 divergent normalized paths. Do not overlay by filename or timestamp.
3. Reconstruct and independently verify the exact incremental candidate chain (Round72 → Round73 → Round74 → Round75 → Round76) against the identified Round20 baseline; retain patch hashes, application order and per-file provenance.
4. Keep the candidate on a dedicated review branch. Do not merge it until the selected source tree, dependencies, lockfile, builds and security-sensitive diffs are independently verified.
5. Restore a trusted npm registry or verified offline cache; install from the selected manifest, generate a lockfile only after successful installation, and add application CI for typecheck, build and tests.
6. Run disposable MongoDB/API integration tests, cross-tenant/chapter negative tests, CSRF/MFA/step-up authorization tests, MAC demo-data lifecycle tests, evidence-storage cleanup tests, privacy/erasure and backup-propagation tests.
7. Complete browser E2E, accessibility, deployment, monitoring, incident response and backup/restore evidence.
8. Keep the 97-row requirement inventory and its existing status classifications explicitly separate from runtime verification and production certification; do not recalculate implementation completion from this documentation-only repository tree.

## 5. Safety and release decision

No credentials were read or changed. No production database was contacted. No demo data was created or deleted. No application patch was merged.

**Production status: NO-GO.** The Round20 offline test reproduction is a verified baseline result, not a release approval. The canonical application source tree is still not present in `main`.
