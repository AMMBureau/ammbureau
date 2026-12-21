# Round371 — verified AMMB archive recovery and pairwise reconciliation

**Date:** 21 December 2026  
**Repository base:** `3c53e6b1bbecf8c5fc2608f7c0da757686361aa3`  
**Release decision:** **PRODUCTION NO-GO**

## 1. Recovery result

The Library was exhaustively listed across both pages (342 entries returned, no listing warnings). Exact archive bytes were materialized into an isolated workspace, SHA-256 verified, and ZIP CRC-tested. No archive was extracted over the canonical repository.

### Verified application-source candidates

| Candidate | SHA-256 verified | ZIP entries | Extracted files | Offline contract tests |
|---|---|---:|---:|---:|
| `AMMB_candidate_round20.zip` | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 244 | 233 | 244 passed, 0 failed |
| `AMMBureau_iteration16_recovery_2026-11-29.zip` | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 176 | 163 | 126 passed, 0 failed |
| Archive-manifest entry 72 — `AMMBureau_no_omission_audit_remediation_2026-11-28_iteration4.zip` | `46305decbf5943cc715dcf8e96e467e554d00c7bb63abb40bfbec9d67027bd65` | 138 | 126 | 92 passed, 0 failed |
| Archive-manifest entry 73 — `AMMBureau_no_omission_audit_remediation_2026-11-28_iteration5.zip` | `256d66de4e55e75403f21fa0867ed6777ad95aff76209da77ac33d91a6ce1eb3` | 142 | 130 | 101 passed, 0 failed |
| `AMMBureau_latest_no_omission_audit_remediation.zip` | `afefadc8106f86a062c9f51cc7fc0dcdb71ee339c024fb593f8c216131b9f511` | 133 | 121 | 77 passed, 0 failed |

Each listed hash exactly matched the recorded archive manifest where one was available. Every ZIP passed `unzip -t`. Offline tests were executed directly from each extracted candidate using its own `npm run test:offline` script. These are source/contract tests, not integrated runtime tests.

### Verified documentation bundles

| Archive-manifest entry | Archive | SHA-256 | ZIP entries | Classification |
|---|---|---|---:|---|
| 74 | `AMMBureau_notification_tenant_entitlements_docs_2026-11-26.zip` | `d829394585d76a6d945dd03fe4e2733f87109b4d5aba5d4082026fd42a95e24a` | 44 | Documentation bundle |
| 75 | `AMMBureau_offline_verification_docs_2026-11-26.zip` | `73a5a2dfa229327052ddda2b918de2af22a867364ceb7e4741d28b03a2d6cf85` | 28 | Documentation bundle |
| 76 | `AMMBureau_platform_lifecycle_authz_docs_2026-11-26.zip` | `8dae8aa0788e9718712ad617d1c4b87251c4dccc3e6d85007213c230ab8a4a14` | 50 | Documentation bundle |

All three documentation bundles were materialized, SHA-256 verified and ZIP CRC-tested. They are not application source patch archives.

## 2. Pairwise file-hash reconciliation

Extracted file paths were normalized relative to each archive's application root; SHA-256 was computed for every extracted file.

| Candidate pair | Shared paths | Identical | Different | Only first | Only second |
|---|---:|---:|---:|---:|---:|
| Round20 vs Iteration16 | 114 | 48 | 66 | 119 | 49 |
| Round20 vs entry 72 | 113 | 53 | 60 | 120 | 13 |
| Round20 vs entry 73 | 112 | 52 | 60 | 121 | 18 |
| Iteration16 vs entry 72 | 126 | 70 | 56 | 37 | 0 |
| Iteration16 vs entry 73 | 130 | 76 | 54 | 33 | 0 |
| Entry 72 vs entry 73 | 125 | 89 | 36 | 1 | 5 |
| Round20 vs 133-entry latest archive | 113 | 79 | 34 | 120 | 8 |

The comparison demonstrates meaningful source drift. In particular, Iteration16 shares all its 163 paths with entry 73, but 54 shared paths have different content. Entry 72 and entry 73 share 125 paths, of which 36 differ. These are file-level relationships, not proof of Git parentage or patch lineage.

The Round20 source contains a root `package.json`, `server/index.ts`, and a full `src/App.tsx`. Iteration16 and entries 72/73 also contain an application root and API source. Iteration16 includes additional proxy/CSP, CSRF, tenant-aggregation and discovery-privacy hardening, while Round20 contains a broader set of later moderation, appeal, erasure, and runtime-remediation files. Their manifests and security-sensitive files must be reconciled individually.

## 3. Build and runtime boundary

- No `package-lock.json`, `npm-shrinkwrap.json`, `pnpm-lock.yaml` or `yarn.lock` was found in the five extracted application-source candidates.
- A direct `npm run build` was attempted against Round20 and entry 73. Both stopped with `TS2688: Cannot find type definition file for 'vite/client'`.
- Offline suites passing does not establish dependency reproducibility, Vite build, server build, API startup, MongoDB behavior, browser E2E or production operation.
- No archive source was copied into canonical `main` by this recovery operation.

## 4. Round68 exact archive remains unresolved

The expected Round68 322-file archive SHA-256 remains:

`6c8f5c590530de712af8a65976239d2bee12c3a19946a701eb2e8a0961774ad4`

The exact bytes were not located in the complete 342-entry Library listing or targeted searches. The 133-entry `AMMBureau_latest_no_omission_audit_remediation.zip` is a different archive with SHA-256 `afefadc8106f86a062c9f51cc7fc0dcdb71ee339c024fb593f8c216131b9f511`; it is not a substitute for the expected 322-file archive.

## 5. Required next integration sequence

1. Treat Round20 as a recovered application-source candidate, not automatically canonical.
2. Reconcile Round20, Iteration16, entries 72/73 and current `main` by file path, hash, ancestry evidence and security review.
3. Preserve current-main security improvements when candidate files are older or divergent.
4. Resolve the root package manifest and compatible lockfile as a single reviewed dependency set; do not invent a lockfile.
5. Build a clean isolated candidate and run all offline suites, then run clean install/build and disposable MongoDB/API/browser tests when dependencies/runtime are available.
6. Promote only a reviewed, fully tested integration PR with per-file provenance.

**Conclusion:** Round20, Iteration16, archive entries 72–76 and the 133-entry latest archive are now materially better evidenced. Round20 and Iteration16 exact bytes are recovered and verified; entries 72/73 source snapshots are verified; entries 74–76 are verified documentation bundles. The complete canonical application has not yet been integrated. All 97 requirements remain UNVERIFIED — NOT ACCEPTED. Production remains **NO-GO**.
