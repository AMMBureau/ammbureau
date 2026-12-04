# AMMB Round62 — Round61 reproduction and later-candidate lineage audit

**Date:** 4 December 2026  
**Repository:** `https://github.com/AMMBureau/ammbureau`  
**Scope:** fresh isolated-candidate verification, Round42 manifest comparison, and canonical GitHub state recheck.  
**Release decision:** **NO-GO**.

## 1. Round61 candidate reproduction

The exact local candidate ZIP `ROUND61_Round20_with_Iteration16_CSRF_patch_candidate.zip` was extracted into a clean working directory. ZIP integrity check passed (`testzip() == None`; 244 entries).

| Check | Result | Boundary |
|---|---:|---|
| Offline Node test suite | **247 passed, 0 failed, 0 skipped** | Offline source-contract tests only |
| JavaScript/MJS syntax | **71/71 passed** | Does not type-check TypeScript/TSX |
| Runtime preflight | **0/15 passed; 15 blocked** | Dependencies, lockfile, runtime tools and npm registry access unavailable |
| TypeScript/Vite build | **Blocked** | `TS2688: Cannot find type definition file for 'vite/client'` |

Runtime preflight blockers: project-local `vite`, `typescript`, `react`, `react-dom`, `express`, `mongoose`, `vitest`, and `tsx` are absent; no supported dependency lockfile; Docker, Podman, `mongod`, `mongosh`, and ClamAV are absent; npm registry DNS returned `ECONNREFUSED`.

No dependency lockfile was fabricated. No MongoDB/API, live HTTP, browser E2E, deployment, backup/restore or production verification is claimed.

## 2. Round42 manifest lineage comparison

The Library contains `AMMB_Round42_PATCH_MANIFEST.json`, which declares:

- Base: **Round41 isolated full source candidate**.
- Candidate-only status: `true`.
- Offline tests: **300 passed, 0 failed, 0 skipped**.
- Runtime preflight: **0/15 passed; 15 blocked**.
- Build: blocked by the same `TS2688` missing `vite/client` types.
- MAC/MAD environment controls: generation enable/disable is separate from visibility and batch deletion; environment variables are catalogued; no MongoDB Atlas connection or database mutation was performed.

The Round42 manifest lists 29 changed/new files. Hash comparison against the available Round20 source tree found **0 exact matches** among those 29 entries: 23 existing paths had different hashes/sizes and 6 entries were absent from Round20. This does not prove the Round42 candidate is wrong; it proves it is a materially different lineage and cannot safely be overlaid onto Round20 based on filenames or test totals alone.

The manifest's base archive and the Round43 checksum record do not supply the underlying source ZIP bytes in the currently accessible Library inventory. Round43 checksum record lists these SHA-256 values:

- Patch ZIP: `8263a356fe02c789e2ccce2651bc1f60dfbb47588a48eba58f78665724ce9235`
- Full-source candidate ZIP: `ae29f0c0728ba63bba335f9cd84ee2545e2662cdde11d600aaf0e642db5b87ea`
- Verification-evidence ZIP: `9c708e4542e8e15803f3733da14b0d205369452c9fb65e18eb0ba2f1d25ce4f9`
- Patch manifest: `2070a74c23807f9ab620e81e3cb46bdc85156c31567bab2d27960c03b47234a6`

The Round43 payloads/manifest were not available for independent extraction and verification in this pass. Checksums alone do not establish file contents or test results.

## 3. Fresh canonical GitHub check

Repository metadata confirms:

- Default branch: `main`.
- Connected account: write permission available.
- Repository size: 835 KB.
- Open pull requests: **0**.
- `README.md`, `docs/INDEX.md`, and `docs/IMPLEMENTATION_STATUS.md` are present and continue to identify the repository as documentation/recovery-only.
- `package.json`, `server/index.ts`, and `src/App.tsx` are absent from `main` (GitHub contents API returned 404 for each).
- Open issues include #1 (main branch protection), #3 (MAC demo-data lifecycle), #4 (complete demo cleanup/evidence lifecycle), and #6 (reproducible dependencies/build).
- Branch-protection API returned HTTP 403 to the connected integration; no protection change is claimed.

## 4. Decisions and next actions

1. Keep Round20+Round61 as an isolated reproducible baseline, not as canonical source.
2. Do not overlay Round42 onto Round20: its 29 manifest entries show broad divergence and the source ZIP payload is not available for semantic review.
3. Recover the exact Round41/Round42/Round43 ZIP payloads and manifests, verify them against the recorded checksums, and compare complete file inventories before choosing a canonical candidate.
4. Obtain a reproducible dependency install from a trusted registry/cache, generate a reviewed lockfile, then pass clean client/server builds.
5. Import only a provenance-resolved candidate through a dedicated review branch and pull request; require CI, disposable MongoDB/API tests, tenant-boundary negatives, MAC lifecycle tests, moderation/evidence tests, privacy lifecycle tests and browser E2E.
6. Have a repository administrator enable branch protection or an equivalent ruleset on `main`.

**No production data was touched. No database connection, deletion, external API write, source import or deployment was performed.**
