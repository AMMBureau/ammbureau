# Round246 — isolated recovery-candidate offline re-verification (19 December 2026)

## Purpose

Re-run the preserved source-candidate offline contract suites from fresh archive extractions, independently of the earlier Round240/244 reports. This is candidate verification only; it is not an integrated build or a source merge.

## Exact archive identity

| Candidate | Bytes | SHA-256 | ZIP CRC |
|---|---:|---|---|
| Round20 | 1,317,096 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | Passed |
| Iteration16 | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | Passed |
| Round23 overlay | 1,342,554 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | Passed |

## Round23 overlay integrity

Applied only the three manifest-declared Round23 files onto a fresh Round20 extraction. Each resulting file exactly matched the manifest size and SHA-256:

- `.env.example`: 2,282 bytes; `056964bd1b3681ceb28d65342ab7f618d9c17d6248e371e3438a35e306d83887`.
- `package.json`: 5,639 bytes; `c4f2e5cfe6db76febd08e7997fcd0f68a4c850efe7785e254eb151c8bcbdd500`.
- `scripts/erasure-env-config-tests.mjs`: 1,003 bytes; `5cf77d67d8373171d7893e3706cee2e72fddd873a65f878d5d77a1f64fba7872`.

No other Round23 files were overlaid. The Round23 manifest declares Round20 as its exact parent archive.

## Test execution and results

Runtime: Node.js v22.16.0; npm scripts executed locally from each isolated extraction. No live database, network service, production environment or member data was used.

| Extraction | Command | Result |
|---|---|---:|
| Round20, unmodified | `npm run test:offline` | **244 passed, 0 failed** |
| Iteration16, unmodified | `npm run test:offline` | **126 passed, 0 failed** |
| Round20 + exact Round23 three-file overlay | `npm run test:offline` | **246 passed, 0 failed** |

The 246-test result includes the two additional Round23 erasure-environment configuration assertions. The candidate suites were run separately; the totals must not be added and represented as one integrated application suite.

## Interpretation and constraints

- The Round20 + Round23 product baseline remains the preferred recovery baseline.
- Iteration16 remains a selective security-hardening source, not a replacement archive. Its smaller route/model surface and known losses in MFA/session, authorization, notification concurrency and other workflows still require semantic reconciliation.
- Passing offline contract tests does not prove that the two codebases compile together, that a lockfile is reproducible, or that a live MongoDB/API/browser runtime works.
- No dependency installation, full TypeScript/Vite production build, authenticated live HTTP journey, tenant-isolation database test, browser E2E, MAC provisioning, Telegram integration or autonomous-agent lifecycle test was run in this round.
- No application source was copied into canonical `main` by this verification. This report is evidence only.

## Next implementation gates

1. Reconcile all 66 divergent shared paths with per-path keep/port/adapt/reject decisions.
2. Selectively port Iteration16 aggregation and member-privacy protections into the Round20 + Round23 baseline, preserving Round20 feature and security behavior.
3. Add adversarial tests for nested aggregation stages, query operators, bulk writes, tenant ownership mutation, and member discovery projections.
4. Restore the complete app source into a dedicated integration branch, including backend entry point, root build configuration and dependency lockfile.
5. Install dependencies reproducibly, run the complete build and merged test suite, then verify MongoDB/API/browser flows in disposable staging.
6. Only after authenticated tenant-isolation, security, privacy, backup/restore and rollback evidence passes may production readiness be reconsidered.

## Release decision

**PRODUCTION: NO-GO.** Round246 verifies isolated offline candidate suites only. It does not certify a deployable integrated application or any live operational lifecycle.
