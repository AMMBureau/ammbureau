# Round 48 — compare complete archive snapshots (4 December 2026)

**Repository:** https://github.com/AMMBureau/ammbureau  
**Comparison:** `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip` versus `AMMBureau_iteration16_recovery_2026-11-29.zip`  
**Decision:** retain both as competing candidates; do not overlay or designate either canonical.

## Scope and reproducibility

Both nested ZIPs were read from the preserved 85-archive handoff. The comparison excluded directory entries, normalized the Round20 `AMMBureau_app/` wrapper and the Iteration16 `AMMBureau_iteration16_recovery_2026-11-29/AMMBureau_iteration16_workspace/` wrapper, then compared SHA-256 hashes for same normalized file paths. Original archives were not modified.

## File comparison

| Measure | Result |
|---|---:|
| Round20 files | 233 |
| Iteration16 files | 163 |
| Shared normalized paths | 114 |
| Shared paths with identical bytes | 48 |
| Shared paths with different bytes | 66 |
| Round20-only paths | 119 |
| Iteration16-only paths | 49 |

The two archives are not simple successive snapshots with a safe "latest wins" relationship. Iteration16 has additional audit/source-audit and security contract files, while Round20 contains a broader set of earlier source and test files. The 66 divergent shared files include high-impact files such as `package.json`, `server/index.ts`, tenant/auth models and middleware, `src/App.tsx`, environment configuration and privacy/notification tests. Selecting winners requires per-file provenance and compatibility review.

## Candidate-only verification

| Check | Round20 | Iteration16 |
|---|---:|---:|
| Offline Node test suite | **244 passed, 0 failed** | **126 passed, 0 failed** |
| JavaScript syntax checks | **70/70 passed** | **29/29 passed** |
| Build | Blocked | Blocked |

Round20's `npm run test:offline` completed with 244 passing tests and no failures. Syntax checks over `.js` and `.mjs` under `scripts`, `server` and `src` passed 70/70.

Round20's `npm run build` failed at TypeScript TS2688 because `vite/client` type definitions are unavailable. No dependency installation, lockfile creation, MongoDB/API runtime, browser E2E or deployment test was completed. These are archive-local checks, not checks against GitHub `main`.

## Integration decision

- Do not select Round20 solely because it has more files or more offline tests.
- Do not select Iteration16 solely because it is the later archive.
- Keep both archives and their SHA-256 provenance intact.
- Next, resolve the 66 shared-path divergences by dependency groups and security-critical source lineage; separately account for the 119/49 unique-file sets.
- Package manifests, TypeScript configs, runtime JS modules, Docker/Compose and matching tests must be reviewed as coherent sets before constructing an integration candidate.

## Release and module accounting

The requirements inventory remains **97 rows** (15 source-implemented/runtime-unverified, 12 foundation, 25 partial, 40 planned, 2 release gates, 3 prototype/concept/metadata). Production-certified remains **0/97**. These two archive test runs do not change module completion status. Production remains **NO-GO**.


## Dependency provenance scan across all 85 archives

A separate inventory pass inspected every file entry in all 85 nested source ZIPs for supported npm lockfile names: `package-lock.json`, `npm-shrinkwrap.json`, `pnpm-lock.yaml`, `yarn.lock`, `bun.lock` and `bun.lockb`.

- Lockfiles found: **0**
- The Round20 and Iteration16 package manifests declare the same direct dependency and dev-dependency version ranges, but their npm scripts differ.
- No lockfile should be fabricated from a partial or guessed dependency tree. Select and validate the manifest/config set, then generate a lockfile from a successful clean install against the intended registry/cache.
