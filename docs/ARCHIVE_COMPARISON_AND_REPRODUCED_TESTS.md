# Archive Comparison and Reproduced Offline Verification

**Audit date:** 2 December 2026  
**Repository target:** `AMMBureau/ammbureau`  
**Purpose:** establish what the recovered archives contain, compare overlapping source snapshots and independently reproduce the offline test suite.

## 1. Archives extracted and integrity checked

All five ZIP files below were extracted successfully. Python's ZIP integrity check returned no corrupt member for each archive.

| Archive | Compressed bytes | Files | Uncompressed bytes | SHA-256 |
|---|---:|---:|---:|---|
| `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip` | 1,317,096 | 233 | 2,063,948 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` |
| `AMMBureau_iteration16_recovery_2026-11-29.zip` | 1,700,529 | 163 | 2,229,588 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` |
| `AMMBureau_autonomous_remediation_iteration10_2026-11-28.zip` | 1,460,426 | 147 | 1,935,185 | `561ad725524a71b46c1154927c3e4bb37b0890125abc0224106aa5749f31eb88` |
| `AMMBureau_latest_no_omission_audit_remediation.zip` | 1,114,511 | 121 | 1,514,343 | `afefadc8106f86a062c9f51cc7fc0dcdb71ee339c024fb593f8c216131b9f511` |
| `AMMBureau_autonomous_end_to_end_remediation_2026-11-28.zip` | 1,112,771 | 119 | 1,511,227 | `c2a4edd5ade252c0785280b4059f4140cbfa79ac63475293f68b479033854303` |

The counts above are archive-member counts, not verified GitHub repository counts. They include documentation and test artifacts as well as application source.

## 2. Pairwise source-tree comparison

Archive roots were normalised before comparing relative paths and SHA-256 file hashes.

### Round 20 vs Iteration 16

- Round 20: 233 files.
- Iteration 16: 163 files.
- Shared relative paths: 114.
- Shared paths with different contents: 66.
- Round 20-only paths: 119.
- Iteration 16-only paths: 49.

This is a substantial divergence. It is not a clean superset/subset relationship.

### Iteration 10 vs Iteration 16

- Iteration 10: 147 files.
- Iteration 16: 163 files.
- All 147 Iteration 10 paths are present in Iteration 16.
- 47 shared files have different contents.
- Iteration 16 adds 16 paths.

This supports Iteration 16 as a later evolution of the Iteration 10 package, but does not prove that Iteration 16 contains every Round 17–20 change.

### Latest no-omission archive vs Iteration 16

- All 121 paths from the no-omission archive are present in Iteration 16.
- 57 shared files differ.
- Iteration 16 adds 42 paths.

Again, the later recovery package contains all paths from this archive, but it does not preserve every file's exact contents.

### Round 20 vs other later remediation packages

The Round 20 package has many additional audit, moderation, privacy and security files. It is not safe to discard these simply because the Iteration 16 recovery archive has a later filename/date. Conversely, blindly overlaying all Round 20 files onto Iteration 16 is unsafe because 66 shared paths have divergent contents.

## 3. Source-integrity decision

**Canonical source selection: NOT YET APPROVED.**

Do not:
- Replace Round 20 with Iteration 16 wholesale.
- Replace Iteration 16 with Round 20 wholesale.
- Copy all ZIPs over one another in filename/date order.
- Assume that a larger archive is automatically more correct.
- Report that the GitHub source import is complete.

The next safe operation is a semantic review of all 66 changed shared paths, especially:
- `package.json`
- `server/index.ts`
- `server/authorization.ts`
- `server/tenantContext.ts`
- `server/security.mjs` and its declarations
- `server/models/*`
- `src/App.tsx`
- `src/lib/api.ts`
- tenant, moderation, consent, notification and erasure services
- CI, Docker Compose, Nginx and deployment files
- test manifests and implementation status/backlog documentation.

The Round 20 `server/index.ts` and `src/App.tsx` are materially larger than their Iteration 16 counterparts, but file size alone is not a merge decision. Each changed implementation must be reviewed against its tests, dependencies, API contracts and later fixes.

## 4. Independently reproduced offline suite

Executed from the extracted Round 20 workspace:

```bash
node --version
npm --version
npm run test:offline
```

Environment:
- Node.js v22.16.0
- npm v10.9.2
- No dependency installation was performed for this test run.
- The script uses Node's built-in test runner and source/contract tests.

**Result: 244 passed, 0 failed, 0 skipped.**

This independently reproduces the Round 20 offline suite result on the extracted archive. It confirms the offline source-contract tests can run in this environment. It does not establish that all runtime dependencies are installed or that the service starts.

## 5. Reconfirmed build and runtime blockers

The Round 20 build log reports:

```
TS2688: Cannot find type definition file for 'vite/client'
```

The Round 20 runtime preflight log reports **0/15 passed and 15 blocked**, including:
- Vite, TypeScript, React, React DOM, Express, Mongoose, Vitest and tsx not installed in project `node_modules`.
- No dependency lockfile.
- Docker/Podman, MongoDB server/shell and ClamAV unavailable.
- npm registry DNS connection refused.

These are the archived preflight results. The current container test did not attempt to install dependencies or connect to a registry.

## 6. Important reliability limitations retained

Round 20's report says moderation evidence upload and report/case creation now have compensation helpers and regression tests. It explicitly says compensation is best-effort, not a database transaction or crash-recovery mechanism. A process crash can interrupt a multi-write workflow. Durable evidence reconciliation and a fail-closed audit review remain open.

The release decision remains **NO-GO** until:
- Canonical source is selected and committed to GitHub.
- Lockfile and reproducible dependency installation are restored.
- Full typecheck and production build pass.
- MongoDB runtime and migrations are verified.
- Tenant-boundary, authorization, moderation, evidence and privacy workflows pass live integration tests.
- Browser E2E, accessibility, UAT, backup/restore and operational security gates pass.

## 7. Immediate continuation checklist

- [ ] Generate a complete manifest and hash inventory for every remaining ZIP archive.
- [ ] Compare all numbered rounds and named remediation archives, not only the five sampled here.
- [ ] Review all 66 Round 20/Iteration 16 changed shared paths.
- [ ] Identify the authoritative version of each changed file and document why.
- [ ] Preserve unique audit reports and source files from both lineages.
- [ ] Produce a merged candidate in a separate working tree; do not overwrite either source archive.
- [ ] Run the offline suite against the merged candidate.
- [ ] Run reproducible build, database, API and browser verification once dependencies/runtime are available.
- [ ] Only then approve and import the canonical tree into GitHub.

## 8. GitHub import limitation

The connected GitHub file operations in this work can create or update individual text files, but cannot bulk-upload the extracted 163/233-file source trees or push the ZIP archives as repository contents. Documentation commits are not a substitute for the full application source import. A local Git clone/push or a supported bulk GitHub upload workflow is still required.
