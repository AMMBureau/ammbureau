# Africa Muslim Marriage Bureau (AMMB)

## Repository recovery and implementation status — 3 December 2026

AMMB is a multi-tenant, adult-only (18+) Islamic marriage bureau. This GitHub repository currently contains recovery, audit, reconciliation and product-governance documentation. **The complete application source tree has not yet been verified and integrated into this repository's `main` branch.**

The recovery handoff preserves 85 distinct original AMMB source archives. All 85 nested ZIP archives passed CRC/integrity validation. A path-normalized SHA-256 comparison found 10,931 file entries across the archives, 376 distinct paths, 143 paths with divergent content versions, and 55 paths appearing in only one archive. These snapshots must not be blindly overlaid.

See:
- [Documentation Index](docs/INDEX.md)
- [Autonomous Handoff Status](docs/AUTONOMOUS_HANDOFF_STATUS_2026-12-02.md)
- [Source Archive Reconciliation](docs/SOURCE_ARCHIVE_RECONCILIATION_2026-12-02.md)
- [Archive Comparison and Reproduced Tests](docs/ARCHIVE_COMPARISON_AND_REPRODUCED_TESTS.md)
- [Recovery Status](RECOVERY_STATUS.md)
- [Round43 chapter analytics scope reconciliation](docs/ROUND43_CHAPTER_ANALYTICS_SCOPE_RECONCILIATION_2026-12-03.md)

## Latest recovery-candidate test evidence — Round43

The isolated Round43 recovery candidate's offline contract suite reports:

- **302 passed**
- **0 failed**
- **0 skipped**
- Clean-extraction retest: **302 passed, 0 failed**

This is offline source/contract evidence for the isolated candidate. It is **not** a test run of an integrated application on `main`, and does not prove dependency installation, successful production build, live MongoDB/API operation, browser E2E, deployment, or production readiness.

Historical evidence: the earlier Round20 archive-specific suite reported 244 passed, 0 failed and 0 skipped. That result is retained as historical evidence only; it is superseded by later candidate test runs and must not be presented as the current suite count.

## Current blockers and release gate

- Canonical application source selection and integration across divergent snapshots.
- Complete application source import and verification in this repository.
- Reproducible dependency manifest and lockfile; clean install and frontend/backend builds.
- The latest recorded candidate build is blocked by missing `vite/client` type definitions in the dependency-less workspace.
- Runtime preflight: **0/15 passed; 15 blocked** in the latest recorded Round43 evidence.
- Disposable MongoDB/API startup and live migration, authorization and tenant-boundary tests.
- Live security/CSRF, MFA/step-up, moderation/evidence, privacy erasure, notification and MAC demo-data lifecycle verification.
- Browser E2E, accessibility, deployment, monitoring and backup/restore evidence.

**Production status: NO-GO.** Offline contract tests do not waive runtime, security, integration or operational release gates. See the handoff status and release-gate records for the implementation workstream status and execution order.

## Repository integration boundary

The recovered application source remains isolated as a candidate pending provenance and divergent-file reconciliation. Do not overlay archive snapshots blindly or treat a passing offline suite as authorization to merge unverified source into `main`. The latest repository audit recorded only the `main` branch and zero open pull requests; re-check branch and PR state before any later merge decision.

## Safety

Never commit real credentials, production environment files, tokens, database passwords, private keys or personal data. Use example placeholders and synthetic test data only. Configure MongoDB using a rotated, least-privilege application credential in a trusted runtime secret store; do not place database credentials in source control or chat.
