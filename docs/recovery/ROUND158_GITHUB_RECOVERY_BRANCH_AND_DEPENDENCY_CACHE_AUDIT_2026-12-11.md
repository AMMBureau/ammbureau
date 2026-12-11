# Round158 — GitHub recovery-branch payload audit and dependency-cache probe

**Date:** 11 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Disposition:** evidence-only audit; no incomplete source PR merged.

## 1. PR payload inspection

The GitHub Pull Requests API was queried for the complete changed-file list of the open recovery PRs.

| PR | Changed files | Payload classification | Decision |
|---|---:|---|---|
| #37 | 1 | One audit-design Markdown document | Not application source |
| #43 | 4 | README + manifest + two source files under `recovery/partial-source/round29/` | Incomplete evidence only |
| #59 | 2 | Audit-intent documentation and manifest | Not application source |
| #60 | 1 | Audit-lineage reconciliation Markdown document | Not application source |

PR #43's preserved Round29 manifest declares **8 changed files**, but the branch contains only **2 of those 8** executable source/test files, plus a README and the manifest. The two source files are deliberately stored under `recovery/partial-source/round29/`, not their application paths. The manifest names the six unavailable files and records their expected sizes and hashes. Its README explicitly states that the fragment is not runnable or merge-ready and that the test depends on the missing Round28 parent file `server/evidenceStorage.mjs`.

This confirms that none of PRs #37, #43, #59 or #60 contains the missing cumulative Round24–Round30 source chain. All four remain draft/incomplete; no merge was performed.

## 2. Round29 exact file recovery state

The Round29 manifest recovered from PR #43 declares these eight files:

1. `ROUND29_INFECTED_EVIDENCE_RECONCILIATION_2026-12-02.md`
2. `docs/API.md`
3. `docs/DEMO_DATA_AND_AUTONOMOUS_TESTING.md`
4. `docs/IMPLEMENTATION_STATUS.md`
5. `docs/INDEX.md`
6. `docs/ROUND29_INFECTED_EVIDENCE_RECONCILIATION_2026-12-02.md` (same report path content is duplicated in the manifest)
7. `scripts/evidence-storage-reconciliation-tests.mjs`
8. `server/evidenceStorageAudit.mjs`

The manifest lists the report at both repository root and under `docs/`; its declared count is eight. The two executable source/test files in the PR are independently hash-verified in the PR description and remain preserved at evidence-only paths. The remaining six entries are not present in the PR branch.

## 3. Dependency recovery probe

Environment inspected during this pass:

- Node.js: v22.16.0
- npm: 10.9.2
- npm registry configured as `https://registry.npmjs.org/`
- npm cache: approximately 20 KB; zero cached package tarballs found
- `registry.npmjs.org` did not resolve through the environment's system resolver
- Docker, Podman, mongod and ClamAV executables were not available on PATH

No offline npm installation is possible from the currently inspected cache. No guessed lockfile or fake dependency artifacts were created. This is an environment/network constraint, not a verified fix to the package manifests.

## 4. Next recovery steps

1. Restore the original Round24–Round30 patch ZIP payloads, matching their recorded SHA-256 sidecars.
2. Restore the six missing Round29 files and exact Round28 parent archive.
3. Recover the full Round39–Round42 candidate ZIPs if those snapshots are intended to represent cumulative source.
4. Once registry access or a trusted package mirror/cache is available, generate the lockfile from the chosen candidate and perform a clean install/build.
5. Continue source reconciliation in isolated worktrees; do not promote evidence fragments to application paths.

**Production remains NO-GO.** The PR payload audit does not uncover a complete application source candidate, and no recovered application source was merged into `main`.