# Round276 — fresh recovered-source archive and offline test revalidation (20 December 2026)

## Purpose

Record a fresh, reproducible check of the three separately recovered source archives in the working environment. This is candidate evidence only. It does not integrate application source into `main`, certify a production build, or establish a live authenticated deployment.

## Exact artifacts and fresh checks

| Candidate | Bytes | SHA-256 | ZIP entries | ZIP CRC | Offline suite |
|---|---:|---|---:|---|---:|
| Round20 | 1,317,096 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 244 | PASS | 244 passed, 0 failed |
| Iteration16 | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 176 | PASS | 9 passed, 0 failed |
| Round23 patch candidate | 1,342,554 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | 250 | PASS | 246 passed, 0 failed |

The archives were materialised from the project Library, extracted, and checked with Python's ZIP CRC test. The offline suites were run from each candidate's own root using its declared `npm run test:offline` script under Node.js v22.16.0. No dependency installation was performed for these Node-native suites.

**Correction to prior conversational status:** the fresh Iteration16 run produced 9 tests, not 126. The prior 126 figure is not supported by this run and must not be repeated as verified evidence. The freshly reproduced total across the three declared offline suites is 499 passing tests (244 + 9 + 246), with 0 failures. These are separate candidate snapshots and must not be described as 499 tests against one integrated application.

## Reconciliation boundary

- Round20 is a broad candidate snapshot; Round23 is a patch candidate whose manifest declares Round20 as its base. The Round23 manifest's base SHA-256 matches the freshly checked Round20 archive hash above.
- Iteration16 is a separate recovery lineage. Its divergent paths must be semantically reconciled; do not wholesale overlay it onto Round20/Round23.
- The candidate source contains substantial product/backend/frontend implementation material, but its existence and offline contract tests do not prove that the current canonical `main` contains that application.
- No source archive was blindly copied into canonical application paths by this checkpoint.
- No application dependency installation, production build, live MongoDB/API test, authenticated browser E2E, provider deployment, or live autonomous-agent lifecycle test is claimed.

## Required next actions

1. Produce and review the complete Round20 → Round23 exact patch replay and the Round20/Iteration16 divergent-path decision register.
2. Reconcile all subsequent security patches and merged canonical-main changes against the selected candidate, preserving provenance and fail-closed controls.
3. Integrate the reconciled application source on a dedicated branch; retain the current preview frontend until the replacement passes build and browser acceptance.
4. Restore a reproducible root dependency manifest/lockfile and resolve the Vite/TypeScript build blocker without inventing dependency versions.
5. Execute live disposable MongoDB/API tests, authenticated browser workflows, tenant-isolation negative tests, and deployment/rollback acceptance.
6. Keep production **NO-GO** until all release gates are evidenced.

## Reproduction commands

From each candidate root:

```sh
node --version
npm run test:offline
```

Archive integrity:

```python
import zipfile
with zipfile.ZipFile("candidate.zip") as archive:
    assert archive.testzip() is None
```

## Source-control provenance

This report is documentation/evidence only, based on the recovered Library archives and local Node/ZIP checks. It is not a source integration PR and does not authorize promotion to production.
