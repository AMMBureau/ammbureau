# AMMB Round73 — Member Discovery Privacy Remediation

Date: 2026-12-04  
Repository: `AMMBureau/ammbureau`  
Status: isolated recovery candidate; not merged into `main`; production remains NO-GO.

## Source lineage

This pass compared the preserved Round20 source candidate (235 files) with the Iteration16 snapshot (163 files). There are 66 shared paths with different content. The snapshots are not interchangeable and remain preserved unchanged. Iteration16 contained a field-level member-discovery privacy design that Round20 had regressed to a smaller set of optional-text visibility flags.

Round73 selectively ports and extends the safer design into the Round72-verified Round20-derived candidate. It does not claim that all Iteration16-only components have been merged.

## Finding corrected

The Round20 discovery endpoint could filter and return age, gender, country and region without requiring a matching member opt-in. Its manually assembled response also risked exposing fields as the schema evolved. This could disclose personal profile attributes to signed-in members without the member's explicit sharing choice.

## Changes

- Added an explicit `discoveryFieldVisibility` schema with nine independently controlled fields: age, gender, country, region, language, bio, deen/values, family background and marriage goals. New visibility is hidden by default.
- Added matching profile validation and nine profile UI controls.
- Added `projectDiscoverableMember`, an allowlist projection that excludes sharing flags and internal fields such as preferences, chapter, verification, Wali/guardian and consent metadata.
- Required field-level opt-in for age, gender, country and region discovery filters, preventing filter-membership inference for those attributes.
- Escaped user-provided country and region filter text as literal regular-expression input.
- Added audit logging for visibility changes.
- Preserved legacy visibility fields for backward compatibility. On a profile save, legacy opt-ins are carried forward unless the member explicitly changes the corresponding new field.
- Synthetic demo profiles explicitly opt in to their synthetic profile fields so demo discovery remains useful; real member defaults remain hidden.
- Updated source-contract tests and added dedicated privacy regression tests.

## Verification

- `npm run test:offline`: **258 passed, 0 failed, 0 skipped**.
- JavaScript/MJS syntax: **73 files checked, 0 syntax errors**.
- Patch application: Round72 security patch and Round73 privacy patch applied in sequence to a fresh extraction of the Round20 source archive; the complete 258-test suite passed on that clean extraction.
- `git diff --check`: passed when generating the patch.

## Remaining blockers and limits

- `npm run build` remains blocked before compilation by `TS2688: Cannot find type definition file for 'vite/client'`.
- Runtime preflight remains **0/15 passed; 15 blocked**: required project dependencies are absent, no lockfile is available, Docker/Podman/mongod/mongosh/ClamAV are unavailable, and npm registry DNS returned `ECONNREFUSED`.
- No live MongoDB, Mongoose middleware integration, HTTP/API, browser E2E, production build, evidence-storage malware scanning, erasure/backup propagation, deployment or restore test was completed.
- This is source-level remediation only. It is not production approval and has not been applied to production data.

## Patch artifact

`ROUND73_MEMBER_DISCOVERY_PRIVACY_REMEDIATION.patch`

SHA-256: `bc61e4bcb9c59af2c46ccd90c295c690998efb723979a3b483a7fb02cb129fe4`

The patch is incremental to the Round72 candidate. Apply Round72 first to the exact Round20 source baseline, then apply Round73. Do not apply it directly to an unrelated branch or snapshot.

## Repository delivery boundary

This report is a record of local recovery work. The application-source patch remains an isolated candidate artifact and is not represented as merged into GitHub `main`. This PR changes documentation only.
