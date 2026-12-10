# Round120 — Round20 / Iteration16 source-lineage reconciliation

**Date:** 10 December 2026  
**Scope:** Static archive comparison and independently rerun offline suites. Documentation/evidence only; no application source is selected, overlaid, or merged by this report.  
**Release decision:** PRODUCTION NO-GO.

## 1. Exact archives and provenance

| Snapshot | Archive | SHA-256 | ZIP file entries |
|---|---|---|---:|
| Round20 | `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip` | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 244 total entries; 233 files |
| Iteration16 | `AMMBureau_iteration16_recovery_2026-11-29.zip` | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 176 total entries; 163 files |
| Round23 overlay package | `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip` | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | 250 total entries |

The Round23 patch manifest names the Round20 archive hash above as its exact base. The Round23 overlay changes `.env.example` and `package.json` and adds `scripts/erasure-env-config-tests.mjs`. The three overlay entries match the patch manifest's recorded byte sizes and SHA-256 values. The original source manifest has 234 entries: 232 unchanged entries match exactly; the two expected changed files are the overlay targets. Two Round23 documentation files and the two manifest/notice files are additional recovery metadata. This verifies the Round23 overlay against its declared Round20 parent; it does not establish lineage from Iteration16.

## 2. Normalized tree comparison: Round20 versus Iteration16

After stripping each archive's wrapper directory and comparing normalized relative paths and file-content hashes:

| Measure | Result |
|---|---:|
| Round20 files | 233 |
| Iteration16 files | 163 |
| Paths present in both | 114 |
| Shared paths with different contents | 66 |
| Round20-only paths | 119 |
| Iteration16-only paths | 49 |

The conflict set includes high-impact files, not just documentation:

| Path | Round20 bytes | Iteration16 bytes |
|---|---:|---:|
| `server/index.ts` | 160,340 | 109,204 |
| `src/App.tsx` | 101,960 | 80,969 |
| `package.json` | 5,602 | 3,777 |
| `server/tenantContext.ts` | 5,734 | 6,691 |
| `compose.yml` | 2,470 | 1,429 |
| `server/security.mjs` | 7,354 | 4,008 |
| `server/authorization.ts` | 4,768 | 4,231 |

A static count of Express route declarations in `server/index.ts` is 106 in Round20 and 79 in Iteration16. This is a source declaration count, not a runtime route verification.

Iteration16-only content includes `.github/workflows/ci.yml`, `docs/RELEASE_READINESS_GATE.md`, `docs/SOURCE_AUDIT_INVENTORY.json`, multiple iteration audit reports, and additional source-audit, proxy-hardening, CSRF, rate-limit, member-privacy and tenant-aggregation helpers/tests. These files must not be discarded merely because they are absent from Round20. Conversely, Round20 contains 119 paths not present in Iteration16 and materially larger server/client snapshots. Neither snapshot is a safe wholesale replacement for the other.

## 3. Offline test reruns

Commands were run from separately extracted, isolated archive trees using each archive's own `npm run test:offline` script.

| Snapshot | Result | Interpretation |
|---|---:|---|
| Round20 | 244 passed, 0 failed, 0 skipped | Reproduced offline contract/security suite |
| Iteration16 | 126 passed, 0 failed, 0 skipped | Reproduced offline contract/security suite (four sequential Node test groups) |
| Round23 | 246 passed, 0 failed, 0 skipped | Round20-derived candidate after the verified Round23 overlay |

These are offline contract/static tests. They do not prove dependency installation, TypeScript/Vite production build, MongoDB behavior, live API security, browser E2E, malware scanning, backup/restore or deployment.

## 4. Reconciliation decision and next gates

1. Keep Round20, Iteration16 and Round23 archives immutable and separately identified.
2. Build a per-path provenance ledger for all 66 conflicting shared paths and 49 Iteration16-only paths, beginning with `server/index.ts`, `src/App.tsx`, `package.json`, tenant context, authorization, security helpers, Compose and CI.
3. Compare function-level behavior and test intent, not timestamps, file size or raw route counts. Preserve Iteration16-only security controls unless an equivalent or stronger implementation is demonstrated in the selected tree.
4. Reconcile package scripts/dependencies and CI before choosing a canonical application baseline; do not fabricate a lockfile.
5. Replay each selected patch against its declared parent and verify hashes before importing source to a dedicated review branch.
6. Run clean dependency installation, lockfile generation, client/server type-check and build, then disposable MongoDB replica-set, API, tenant-boundary, moderation/evidence, privacy-erasure and browser tests.
7. Keep `main` protected before canonical source integration. The repository branch-protection endpoint previously returned HTTP 403 to the connected GitHub integration; no branch protection change is claimed here.

## 5. Explicit limitations

- This pass compares Round20 and Iteration16 only; it is not a complete re-audit of all 85 preserved source archives.
- The 66 conflicting paths have been identified by hash, but their full semantic merge has not been completed.
- The Round23 parent relationship is verified to Round20 only. No claim is made that Round23 resolves Iteration16 divergence or the unrecovered Round72–Round76 chain.
- No application source was committed by this report.
- Production remains **NO-GO**; no production requirement is certified by this comparison.
