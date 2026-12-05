# AMMB Round83 — source archive recovery and reconciliation recheck

**Date:** 5 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Base commit:** `73e471f4c9d38478edd5931683b00d820b7b35ba`  
**Branch:** `docs/round83-source-archive-recovery-recheck`  
**Disposition:** documentation/evidence update only; no application source integrated.

## 1. Newly recovered baseline archives

A fresh Library-wide inventory located both baseline archives. They were materialized into the working environment and independently checked.

| Candidate | Bytes | SHA-256 | ZIP integrity |
|---|---:|---|---|
| Round20 | 1,311,792 | `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e` | `ZipFile.testzip()` returned no corrupt member |
| Iteration16 | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | `ZipFile.testzip()` returned no corrupt member |

The hashes match the archive hashes recorded in Round65. This confirms the exact Round20 and Iteration16 baseline inputs are available again. It does **not** recover the missing Round41–43 full-source ZIPs or the exact Round72–Round76 patch ZIP chain.

## 2. Reconciliation-count discrepancy

Round66 recorded 235 Round20 entries, 163 Iteration16 entries, 114 shared normalized paths, 48 byte-identical shared paths, 66 divergent shared paths, 119 Round20-only project paths, and 49 Iteration16-only project paths (with two Round20 archive metadata files excluded from the project-only count).

A fresh extraction and path comparison in this round did not reproduce those pairwise totals. The current comparison script produced 111 shared paths, 47 identical shared paths, 64 divergent shared paths, 124 Round20-only paths, and 52 Iteration16-only paths after stripping the Iteration16 workspace prefix. This is a reconciliation discrepancy, not evidence that either archive is corrupt. The exact path-normalization and metadata-exclusion rules must be compared against the Round66 generator before publishing corrected totals.

The high-risk divergent paths previously identified by Round65 remain visibly divergent in the fresh comparison: `package.json`, `server/index.ts`, `server/security.mjs`, `server/authorization.ts`, `server/tenantContext.ts`, `src/App.tsx`, `src/lib/api.ts`, `compose.yml`, and `nginx.conf`. Do not choose a whole-file winner from archive age or file size.

## 3. Source selection rules

1. Keep Round20 and Iteration16 immutable as separate evidence inputs.
2. Re-run a deterministic manifest comparison with an explicit workspace-prefix rule, path normalization, duplicate-path rejection, directory-entry handling, and documented archive-metadata exclusions.
3. Reconcile the full 143-path divergence family and inspect every high-risk shared path, not just the nine representative files.
4. Preserve Round20 MFA/TOTP, moderation, appeals, evidence lifecycle, privacy erasure, API-client safety and least-privilege deployment contracts unless independently replaced with equivalent or stronger tested behavior.
5. Evaluate Iteration16 tenant metadata stamping, replacement-operation guards, CSRF/proxy controls, discovery privacy and CSP as selective candidates with focused adversarial tests.
6. Do not integrate either archive wholesale. Build a new, clearly labelled reconstruction with new hashes if the exact Round72–Round76 patch bytes remain unavailable.

## 4. Live repository state observed during Round83

- Default branch `main`: `73e471f4c9d38478edd5931683b00d820b7b35ba`.
- Open pull requests: 0.
- Listed branches: 27; every returned branch reports `protected:false`.
- Open blocker issues: #1, #3, #4, #6, #30 and #32.
- No authorized branch-protection/ruleset write operation is available through the connected GitHub toolset. No protection change is claimed.

## 5. Remaining release gates

- Obtain authorized `main` protection and required-check enforcement.
- Recover exact Round72–Round76 patch bytes or create a newly identified reconstruction; never relabel reconstruction as historical.
- Reconcile the Round20/Iteration16 path-count discrepancy and full source differences.
- Restore trusted dependency resolution, produce a reviewed lockfile, and pass clean frontend/backend builds.
- Integrate selected source only through reviewed PRs with provenance, checks and security review.
- Run disposable MongoDB/API tests for tenant isolation, MAC demo lifecycle, moderation, evidence storage, audit failure and privacy erasure.
- Complete browser E2E, deployment/TLS, backup/restore, monitoring and operational acceptance.

**Production decision: NO-GO.** This round changes no application source, database, deployment, customer data or demo data. The report records archive recovery and a comparison discrepancy requiring resolution; it does not claim integration or runtime acceptance.
