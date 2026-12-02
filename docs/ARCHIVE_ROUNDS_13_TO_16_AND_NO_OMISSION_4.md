# Archive Lineage: Full-Project Audit Rounds 13–16 and No-Omission Iteration 4

**Audit date:** 2 December 2026  
**Scope:** Four full-project audit ZIPs and one no-omission ZIP; archive integrity, root-normalized file manifests, consecutive hash comparisons, and independent Round 16 offline test reproduction.

## Archive integrity and manifests

| Snapshot | ZIP SHA-256 | Files | Uncompressed bytes | Integrity |
|---|---|---:|---:|---|
| Full audit Round 13 | `a6eca017fbaba7b8a99d742115b1ee6812ee05b2a508c07ba0e6b1d391d77833` | 199 | 1,979,734 | PASS |
| Full audit Round 14 | `66415db7e504db5d31b31b97f3eb4effae05c8ab32eca07f037576d9e3499ba0` | 203 | 1,991,470 | PASS |
| Full audit Round 15 | `90d9977eaba90769c7eb223a15e28268609ca051182135fe74bbae20d4718372` | 207 | 1,999,221 | PASS |
| Full audit Round 16 | `277f6ab005a75c5621d5ff9c7e2b60b435ec046f53442a0d021ac39b06f51615` | 211 | 2,009,138 | PASS |
| No-omission Iteration 4 | `46305decbf5943cc715dcf8e96e467e554d00c7bb63abb40bfbec9d67027bd65` | 126 | 1,627,406 | PASS |

All five archives passed `ZipFile.testzip()`. Round 14 has files at archive root while other rounds use an `AMMBureau_app/` wrapper; comparisons normalized that wrapper rather than treating it as mass file deletion/addition.

## Sequential normalized-manifest comparisons

| Transition | Shared paths | Changed shared files | Added | Removed |
|---|---:|---:|---:|---:|
| Round 13 → 14 | 199 | 7 | 4 | 0 |
| Round 14 → 15 | 203 | 5 | 4 | 0 |
| Round 15 → 16 | 207 | 5 | 4 | 0 |

All three transitions retain every prior normalized path and add four paths each. The changed files still require semantic review before any cross-lineage integration. No-omission Iteration 4 is a separate 126-file snapshot; it shares 113 normalized paths with Round 16, which is insufficient to treat either as a drop-in replacement.

## Independent Round 16 offline test reproduction

Command: `npm run test:offline`  
Environment: Node.js v22.16.0, npm 10.9.2.  
Result: **210 passed, 0 failed, 0 skipped**.

The reproduced suite includes account/chapter change session revocation, API path and credential handling, deny-by-default authorization, demo-data lifecycle safeguards, atomic block limits, discovery pagination, disposable erasure executor protections, entitlement enforcement, tenant isolation and aggregation constraints, privacy consent/export, deployment configuration contracts, rate limiting, MFA/session cryptography, moderation/evidence and related source contracts.

This run did not invoke a full TypeScript/Vite production build, MongoDB-backed API, live HTTP harness, browser E2E or production deployment. It is offline source/contract evidence only.

## Integration implications and remaining work

- Full-project audit Rounds 13–16 are now extracted and compared.
- No-omission Iteration 4 is now extracted and integrity-checked; it must be compared with Iterations 2, 3 and 5 before that lineage is understood.
- Preserve the archive root normalization detail in future manifest comparisons.
- Do not combine counts from different snapshots as if they were one test suite.
- Preserve provenance and unique files across all lineages. No canonical integration tree has yet been approved.
- Production remains **NO-GO** until source reconciliation, GitHub source import, reproducible dependency installation/build, and database/API/security/privacy/browser/operational release gates are evidenced.
