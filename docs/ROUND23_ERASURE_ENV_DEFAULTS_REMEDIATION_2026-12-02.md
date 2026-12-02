# AMMB Round 23 — Erasure Environment Defaults Remediation

**Date:** 2 December 2026  
**Base:** recovered Round20 candidate archive `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip` (SHA-256 `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`).  
**Scope:** isolated recovery-candidate patch only. This change has not been imported into GitHub `main` because source archive provenance conflicts remain unresolved.

## Finding

Static comparison of runtime environment references with `.env.example` found three referenced erasure configuration variables absent from the sample:

- `ERASURE_EXECUTION_ENABLED`
- `ERASURE_POLICY_APPROVED`
- `ERASURE_POLICY_VERSION`

The runtime currently fails closed when the enable/approval variables are unset, and the source policy explicitly declares `ERASURE_POLICY_APPROVED = false`. The missing sample entries nevertheless make safe defaults and the current policy-inventory version unclear to operators.

## Remediation applied to isolated candidate

- Added `ERASURE_EXECUTION_ENABLED=false`.
- Added `ERASURE_POLICY_APPROVED=false`.
- Added `ERASURE_POLICY_VERSION=inventory-2026-11-27.1`.
- Added comments explaining that environment variables cannot establish legal/policy approval and that processor inventory, retention, backup propagation and an independently reviewed executor remain prerequisites.
- Added `scripts/erasure-env-config-tests.mjs` with two regression tests and included it in `npm run test:offline`.
- Preserved the original `SOURCE_FILE_MANIFEST.json` unchanged. New/changed files are recorded in `ROUND23_PATCH_MANIFEST.json`; the original manifest remains the provenance record for the unmodified base candidate.

## Verification

- Focused regression tests: **2 passed, 0 failed**.
- Full offline contract/security suite: **246 passed, 0 failed, 0 skipped**.
- JavaScript syntax validation across candidate scripts/server/frontend JavaScript files: **exit 0**.
- Post-patch configuration audit: **21/21** referenced runtime environment variables are represented in `.env.example`; no missing references.
- Candidate inventory cross-check: **106** explicit API route declarations and **26** Mongoose model declarations, matching the existing 27 November candidate inventory.
- All three changed/new patch files match their SHA-256 values in `ROUND23_PATCH_MANIFEST.json`.
- Runtime preflight: **0/15 passed, 15 blocked**. Project dependencies, lockfile, Docker/Podman, MongoDB tools and ClamAV are unavailable; npm registry DNS returned `ECONNREFUSED`.
- Offline dependency recovery was attempted: npm cache verification found **0 cached entries**, and `npm install --offline --ignore-scripts --no-audit --no-fund --package-lock=false` failed with `ENOTCACHED`; no dependencies or lockfile were produced.
- `npm run build`: blocked with `TS2688: Cannot find type definition file for 'vite/client'`.

## Safety boundary

This remediation does not approve the erasure policy, enable destructive erasure, connect backup/processor deletion, or wire the disposable executor into production routes. The policy remains unapproved; erasure remains preview-only in the application. Do not change the false defaults until governance, inventory, legal/safeguarding review, retention, backup propagation, processor integration and independent release tests are complete.

## Release status

**Production: NO-GO.** The patch is a candidate-only configuration/documentation correction and must be reconciled into the eventual canonical source after archive conflict resolution and review-branch validation.
