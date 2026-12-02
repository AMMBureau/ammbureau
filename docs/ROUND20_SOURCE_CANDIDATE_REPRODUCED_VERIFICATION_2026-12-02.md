# AMMB Round 20 Source Recovery Candidate — Reproduced Verification

**Date:** 2 December 2026  
**Source archive:** `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip`  
**Source archive SHA-256:** `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`  
**Extracted source files:** 233  
**Candidate package SHA-256:** `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`

## What was done

- Extracted the Round 20 archive into an isolated candidate directory without changing original source files.
- Reproduced the package's offline test command from that exact extracted tree.
- Attempted the package build command in the same tree.
- Preserved the candidate source, per-file SHA-256 manifest, test output and build output in the ChatGPT Library under `/AMMB Autonomous Handoff 2026-12-02/`.

## Reproduced results

### Offline test suite

Command: `npm run test:offline`

Result: **PASS**
- Tests: 244
- Passed: 244
- Failed: 0
- Skipped: 0
- Duration: approximately 3.8 seconds

The suite covers contract/safety tests for tenant isolation, authorization, MFA cryptography, privacy consent/export/erasure governance, moderation workflows/evidence/appeals, notification dispatch, demo-data lifecycle, rate limiting and production configuration. These are offline contract tests, not proof of live integration or runtime behavior.

### Build

Command: `npm run build`

Result: **BLOCKED**
- TypeScript error TS2688: cannot find type definition file for `vite/client`.
- Dependencies are not installed in this candidate tree.
- The archive contains no npm/yarn/pnpm lockfile.
- No dependency installation was attempted; therefore no lockfile was fabricated.

## Candidate source contents

The extracted candidate contains a React/Vite frontend, TypeScript/Express backend, Mongoose models, API and security modules, Docker/Compose configuration, documentation, scripts and tests.

## Reconciliation warning

This is a provenance-tracked candidate extracted from one dated archive, not the canonical merged source. Other preserved snapshots contain differing versions and files. Do not overwrite GitHub's canonical source with this candidate or merge snapshots until the path-level conflict inventory has been reviewed and source selection is recorded.

## Release status

**Production: NO-GO.** The offline test pass does not satisfy dependency installation, frontend/backend compilation, MongoDB/API runtime, live HTTP security, browser E2E, privacy deletion/backup propagation, deployment or restore verification.

## Next steps

1. Review all differing file versions against the candidate and archive lineage.
2. Resolve each conflict, prioritizing authentication, authorization, tenant boundaries, privacy/erasure, moderation and data lifecycle.
3. Restore dependencies with a reproducible lockfile in a network-enabled controlled environment.
4. Run build, live integration, browser, security and recovery tests.
5. Only then import the reconciled source to GitHub and enable required CI/branch protection.
