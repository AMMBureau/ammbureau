# AMMB Round71 — archive integrity and Round20 baseline reproduction

**Date:** 4 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Branch:** `docs/round71-archive-integrity-baseline-reproduction`  
**Scope:** independently verify the preserved 85-archive handoff bundle, exact Round20 and Iteration16 source inputs, pairwise path inventory, and fresh Round20 offline/build preflight.  
**Disposition:** verification/evidence only. No application source, archive contents, dependencies, database, credentials or deployment were modified.

## 1. Handoff bundle and archive integrity

Recovered the complete Library handoff package:

| Artifact | Size | SHA-256 |
|---|---:|---|
| `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip` | 88,704,592 bytes | `86a89c83fd876396d5eadb708fc816469b84731081b740684976225f20d29171` |

- Outer bundle ZIP: 89 entries; CRC/integrity check passed.
- Archive manifest: **85** source ZIP entries.
- Independently recomputed every nested archive's byte size and SHA-256 against the manifest.
- Independently opened and ran ZIP integrity checks for every nested source archive.
- Result: **85/85 archives matched; 0 missing; 0 checksum/size mismatches; 0 corrupt ZIPs**.
- Total nested source archive bytes verified: 90,086,297.

## 2. Exact candidate inputs

| Candidate | Bytes | SHA-256 | ZIP entries | ZIP integrity |
|---|---:|---|---:|---|
| Round20 source recovery candidate | 1,311,792 | `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e` | 235 | PASS |
| Iteration16 recovery candidate | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 176 | PASS |

Both source ZIP hashes match the previously documented provenance. They remain separate candidate lineages.

## 3. Independent Round20 / Iteration16 path comparison

After normalizing the Iteration16 workspace root:

| Measure | Count |
|---|---:|
| Round20 ZIP file entries | 235 |
| Iteration16 ZIP file entries | 163 |
| Shared normalized paths | 114 |
| Shared byte-identical paths | 48 |
| Shared paths with divergent contents | 66 |
| Round20-only entries including two archive metadata files | 121 |
| Round20-only project/source paths excluding those two metadata files | 119 |
| Iteration16-only project/source paths | 49 |

The independent result matches the Round66 pairwise project-path accounting. The 66 conflicts include high-risk server, authorization, session security, tenant context, frontend, API client, deployment, package and documentation files. Neither candidate is a safe whole-tree overlay.

## 4. Fresh Round20 baseline reproduction

The exact Round20 archive was extracted into an isolated workspace and tested with the environment's installed Node/npm versions.

| Check | Result |
|---|---|
| Node | `v22.16.0` |
| npm | `10.9.2` |
| `npm run test:offline` | **244 passed, 0 failed, 0 skipped** |
| JavaScript/MJS syntax scan | **70/70 passed** |
| `package.json` parse | PASS |
| Supported dependency lockfile | Absent |
| `npm run runtime:preflight` | **0/15 passed; 15 blocked** |
| `npm run build` | BLOCKED |

### Exact runtime/build blockers reproduced

The runtime preflight reports:

- Project-local `vite`, `typescript`, `react`, `react-dom`, `express`, `mongoose`, `vitest` and `tsx` packages are not installed.
- No `package-lock.json`, `npm-shrinkwrap.json`, `pnpm-lock.yaml` or `yarn.lock` is present.
- Docker, Podman, MongoDB server/shell and ClamAV tools are unavailable.
- npm registry DNS/network attempt returns `ECONNREFUSED`.

The production build stops at:

```text
error TS2688: Cannot find type definition file for 'vite/client'.
```

No dependency lockfile was fabricated and no package versions were guessed. This is an environment/dependency blocker, not evidence that the app successfully builds.

## 5. Source-control and release boundary

- The repository's canonical `main` remains documentation-only; the application source tree is not integrated.
- Round20 remains the provisional feature-complete integration base, not canonically approved.
- Iteration16's security/privacy improvements require selective semantic porting and retesting.
- The 66 divergent shared paths remain subject to provenance-based resolution.
- No live MongoDB/API, Mongoose integration, tenant/chapter negative tests, browser E2E, evidence storage, privacy erasure, deployment or restore verification was performed in this round.
- The connected environment's inability to install dependencies prevents a trustworthy build/runtime acceptance decision.

## 6. Next execution sequence

1. Keep all 85 original archives immutable and retain their manifest/checksum provenance.
2. Resolve all 66 Round20/Iteration16 shared-path conflicts with a documented file-level decision and test rationale.
3. Reconstruct the exact Round61/63/67 candidate lineage only from patches whose base hashes match; never apply a candidate patch to a different base without a three-way review.
4. Restore registry access or a verified offline npm cache; install dependencies and generate a real lockfile.
5. Pass frontend/backend typecheck and build, then run the candidate offline suite.
6. Start disposable MongoDB/API and verify tenant/chapter boundaries, MAC demo lifecycle, moderation/evidence, erasure/backup receipts, browser E2E and deployment operations.
7. Import the reconciled source only to a review branch and preserve the documentation-only `main` until acceptance.

**Production status: NO-GO.** The Round20 offline suite and source archive integrity are verified; application build, runtime and production readiness are not.
