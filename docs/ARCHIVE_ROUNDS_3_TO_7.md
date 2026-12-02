# Archive Lineage: Full-Project Audit Rounds 3–7

**Audit date:** 2 December 2026  
**Scope:** Five Library ZIP snapshots (rounds 3–7), ZIP integrity, normalized path/hash manifests, transition comparison, removal classification, and an independent Round 7 offline test run.

## Archive integrity and manifests

| Snapshot | ZIP SHA-256 | Files | Uncompressed bytes | Integrity |
|---|---|---:|---:|---|
| Round 3 | `c400e1cb791ffaffdd3f65914d1bc19e17b3f7cb0f4532f00fb081286cb20208` | 211 | 2,149,553 | PASS |
| Round 4 | `bf13844dea7d694497e908936d8836305e0b515beeb5533f52b2b5c29638253f` | 178 | 1,918,738 | PASS |
| Round 5 | `385197b3a469ccc21879939884a1a5e79d2bd6c1575da60dc60292f0d184e08c` | 179 | 1,925,720 | PASS |
| Round 6 | `57089405f9cedd4e8724b02634d0c1fbd2ad58e46d8853d8be45501b5b6bb1d6` | 181 | 1,940,822 | PASS |
| Round 7 | `07312327301d45abe6b0009362f2e1a0b0c78b21d426d23704cd0fc616600769` | 182 | 1,943,758 | PASS |

All five ZIPs passed `ZipFile.testzip()`.

## Sequential normalized-manifest comparisons

| Transition | Shared paths | Changed shared files | Added | Removed |
|---|---:|---:|---:|---:|
| Round 3 → 4 | 171 | 8 | 7 | 40 |
| Round 4 → 5 | 178 | 5 | 1 | 0 |
| Round 5 → 6 | 179 | 8 | 2 | 0 |
| Round 6 → 7 | 181 | 5 | 1 | 0 |

### Classification of Round 3 → 4 removals

The 40 removed paths were generated `dist-server/` build artifacts (compiled JavaScript and copied runtime modules/models). They were not removed TypeScript source files. This is consistent with generated build output being omitted from a source archive, but the archive comparison alone cannot establish the project's ignore/build policy. The removal must not be described as deletion of 40 source files.

The remaining transitions show small additions and focused changes rather than wholesale path deletion. File hashes still differ across multiple documents and source files, so semantic reconciliation remains necessary.

## Independent Round 7 offline test reproduction

Command: `npm run test:offline`  
Environment: Node.js v22.16.0, npm 10.9.2.  
Result: **174 passed, 0 failed, 0 skipped**.

The suite covers source-level contracts for API client handling, authorization, demo-data safety, disposable erasure executor safeguards, tenant boundaries and query isolation, entitlement enforcement, legal holds, privacy consent/export, security configuration, rate limiting, MFA, moderation/evidence, runtime artifact packaging, and related documentation/source contracts.

This is offline source/contract evidence only. It does not prove successful npm dependency installation, a full TypeScript/Vite build, MongoDB-backed API behavior, live HTTP security tests, browser E2E, Docker execution, backup/restore, or production readiness.

## Reconciliation guidance

- Preserve Round 3 as a distinct historical snapshot; do not infer that Round 4's missing generated artifacts indicate source-code loss.
- Keep the original archive manifests and hashes as provenance.
- Do not overlay Round 7 onto another lineage without comparing changed source files and document semantics.
- Rounds 3–7 are now extracted and compared. This report does not claim all Library archives have been audited.
- Production remains **NO-GO** until a canonical integration candidate is reconciled and the full build, runtime, database, security, privacy, browser, deployment and operational release gates pass.
