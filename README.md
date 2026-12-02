# Africa Muslim Marriage Bureau (AMMB)

## Repository recovery and implementation status — 2 December 2026

AMMB is a multi-tenant, adult-only (18+) Islamic marriage bureau. This repository currently contains recovery, audit, reconciliation and product-governance documentation. **The complete application source tree has not yet been verified in this GitHub repository.**

The refreshed handoff preserves 85 distinct original AMMB source archives. All 85 nested ZIP archives passed CRC/integrity validation. A path-normalized SHA-256 comparison found 10,931 file entries across the archives, 376 distinct paths, 143 paths with divergent content versions, and 55 paths appearing in only one archive. These snapshots must not be blindly overlaid.

See:
- [Documentation Index](docs/INDEX.md)
- [Autonomous Handoff Status](docs/AUTONOMOUS_HANDOFF_STATUS_2026-12-02.md)
- [Source Archive Reconciliation](docs/SOURCE_ARCHIVE_RECONCILIATION_2026-12-02.md)
- [Archive Comparison and Reproduced Tests](docs/ARCHIVE_COMPARISON_AND_REPRODUCED_TESTS.md)
- [Recovery Status](RECOVERY_STATUS.md)

## Test evidence

A separately extracted Round 20 archive was tested with Node.js v22.16.0 and npm v10.9.2 using `npm run test:offline`:

- 244 passed
- 0 failed
- 0 skipped

This is an archive-specific offline source/contract test result, not a combined test run of a canonical integrated tree. It does not prove successful dependency installation, production build, live MongoDB/API operation, browser E2E or production readiness.

## Outstanding blockers

- Canonical application source selection and integration across divergent snapshots.
- Complete application source import and verification in this repository.
- Reproducible dependency manifest and lockfile; clean install and frontend/backend builds.
- Disposable MongoDB/API startup and live migration, authorization and tenant-boundary tests.
- Live security/CSRF, MFA/step-up, moderation/evidence, privacy erasure, notification and MAC demo-data lifecycle verification.
- Browser E2E, accessibility, deployment, monitoring and backup/restore evidence.

**Production status: NO-GO.** See the handoff status and release-gate records for the implementation workstream status and execution order.

## Safety

Never commit real credentials, production environment files, tokens, database passwords, private keys or personal data. Use example placeholders and synthetic test data only.
