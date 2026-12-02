# Archive Lineage: Iterations 6–9

**Audit date:** 2 December 2026  
**Source:** Four user-library ZIP archives, independently materialized and extracted in this audit pass.  
**Scope:** ZIP integrity, normalized file manifests, sequential hash comparisons, targeted semantic review of Iteration 8 → 9, and an independent Iteration 9 offline test run.

## Archive integrity and manifests

| Snapshot | ZIP SHA-256 | Files | Uncompressed bytes | Integrity |
|---|---|---:|---:|---|
| Iteration 6 | `a31d2cf6f18726db902c55368574cef09e41d8c8689f7121d7268050c4979413` | 137 | 1,749,304 | PASS |
| Iteration 7 | `9d75431fa34dcd6dea2d23476c0ee09b9628d1065ff17542eda734b65a89364d` | 139 | 1,794,599 | PASS |
| Iteration 8 | `a3560a0aa5410617076a9a767cfb95d79a9d6018d607452a26b8a80eb6efd68b` | 141 | 1,837,430 | PASS |
| Iteration 9 | `96e386e43a87f9148363602f5973caf093980bfe60ee5ae3321a0e663ce8b56c` | 144 | 1,882,301 | PASS |

All four ZIPs passed `ZipFile.testzip()`. Counts are archive file entries extracted as regular files; byte totals are uncompressed regular-file sizes.

## Sequential normalized-manifest comparisons

| Transition | Shared paths | Changed shared files | Added | Removed |
|---|---:|---:|---:|---:|
| 6 → 7 | 137 | 36 | 2 | 0 |
| 7 → 8 | 139 | 36 | 2 | 0 |
| 8 → 9 | 141 | 38 | 3 | 0 |

The snapshots are cumulative by path in these transitions, but many documents and implementation files change in each snapshot. Do not assume that the newest archive is semantically safe to overlay without reviewing the diffs.

## Targeted semantic findings: Iteration 8 → 9

Three material source changes were reviewed:

1. **Public chapter projection:** `GET /api/chapters` now selects only `name country region languages currency description active`.
2. **Public event projection:** `GET /api/events` now selects only `title description location country startsAt endsAt eventType capacity chapterId active`, excluding registration and organizer identifiers as well as unselected tenant/demo metadata.
3. **Regression coverage:** a new `scripts/public-discovery-projection-contract-tests.mjs` file is added and included in `test:offline`.

The Iteration 9 implementation status and release-gate documents record these changes and preserve the distinction between source-contract checks and runtime verification. The source change is a privacy/data-minimization improvement; the contract tests do not replace live API authorization and tenant-boundary tests.

## Independent test reproduction

Command: `npm run test:offline`  
Environment: Node.js v22.16.0, npm 10.9.2.  
Result: **111 passed, 0 failed, 0 skipped**, comprising:
- 87 core checks (including public chapter/event projection checks)
- 9 proxy-hardening and tenant-aggregation checks
- 6 bootstrap/registration/test-safety checks
- 9 member-discovery privacy checks

This is a fresh offline source/contract run. It does **not** prove a successful dependency installation, full TypeScript/Vite production build, MongoDB/API runtime, browser E2E, Docker deployment, or production readiness.

## Continuity and remaining audit scope

- Iterations 6–9 are now extracted and compared.
- Iterations 10–16 have separate lineage records; Round 20 and Iteration 16 were previously found to be divergent rather than a simple superset/subset pair.
- The Library inventory previously contained 85 ZIP archives; this pass does not claim all archives have been extracted or audited. Remaining earlier snapshots and focused remediation archives must still be inventoried and compared.
- Preserve archive provenance and unique files. Do not replace the candidate tree with Iteration 9 or another single snapshot.
- Production status remains **NO-GO** until the complete candidate source is reconciled, imported to GitHub, dependencies install reproducibly, builds pass, and database/API/security/browser/operational release gates are evidenced.
