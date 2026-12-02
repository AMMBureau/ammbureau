# AMMB Recovery Status — 2 December 2026

## Summary

The repository was initially recovered with a README notice while application source remained in multiple ZIP snapshots. The refreshed handoff now preserves 85 distinct original project archives and includes a provenance inventory and source-conflict report. The full application source tree is still **not verified as committed to this repository**.

## Verified archive evidence

- Distinct original archives: 85
- ZIP CRC/integrity failures: 0
- File entries across archives (including repeated paths): 10,931
- Distinct normalized paths: 376
- Paths with divergent SHA-256 versions: 143
- Paths appearing in only one archive: 55

These archives are historical source snapshots, not one ready-to-import application tree. Do not overlay them by filename or date. See [Source Archive Reconciliation](docs/SOURCE_ARCHIVE_RECONCILIATION_2026-12-02.md) and [Archive Comparison and Reproduced Tests](docs/ARCHIVE_COMPARISON_AND_REPRODUCED_TESTS.md).

## Test evidence

The separately extracted Round 20 archive passed its offline Node test command: 244 passed, 0 failed, 0 skipped, using Node.js v22.16.0 and npm v10.9.2. This is archive-specific offline contract evidence only. It is not a full integration test, production build, or live service verification.

## What remains unverified or blocked

- Canonical source selection and provenance-tracked reconciliation of divergent files.
- Full application source import to GitHub.
- Reproducible dependency installation, lockfile and frontend/backend builds.
- MongoDB runtime, migrations, API startup and live health checks.
- Live tenant isolation, authorization, CSRF, MFA/step-up and moderation/evidence tests.
- Privacy erasure, retention and backup/processor propagation.
- MAC-controlled synthetic demo-data enable/disable/hide/delete lifecycle.
- Notification delivery/retry, billing/entitlement runtime, browser E2E, accessibility, deployment, monitoring and backup/restore.

## GitHub repository status

- Recovery, audit and reconciliation documentation is committed.
- The repository default branch is `main`.
- No open pull requests were returned by the latest check.
- Full application source import: **NOT DONE / NOT VERIFIED**.
- Production readiness: **NO-GO**.

## Import and release checklist

- [ ] Select an authoritative source baseline and preserve file-level provenance.
- [ ] Resolve all divergent security, tenancy, privacy, moderation, demo-data and dependency files.
- [ ] Build a separate candidate tree; do not overwrite source archives.
- [ ] Reconcile package manifests and lockfiles as a compatible set.
- [ ] Run offline tests against the exact candidate.
- [ ] Run clean dependency install, frontend/backend build and typecheck.
- [ ] Verify disposable MongoDB, API, migrations and live security/tenant boundaries.
- [ ] Verify privacy erasure, evidence quarantine, notification delivery and MAC demo-data lifecycle.
- [ ] Complete browser E2E, accessibility, deployment, monitoring and restore drills.
- [ ] Commit and verify the complete application source tree.
- [ ] Update roadmap/module counts only from the canonical tree and exact tested commit.

Never mark AMMB production-ready until all required gates have passed.
