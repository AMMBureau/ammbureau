# AMMB engineering checkpoint — 2026-12-19

## Purpose
This checkpoint records the latest autonomous recovery, security-reconciliation and frontend-branch audit results in the canonical repository. It is an evidence log, not a production-readiness declaration.

## Latest isolated candidate security work
- Source basis: Round20-derived recovery candidate, with selected compatible tenant-hardening controls from the exact Round123 Iteration16 patch.
- Updated server/tenantQuerySafety.mjs to reject dotted update paths that touch tenantId, demoBatchId or isDemoData, including rename source/target paths.
- Updated server/tenantContext.ts to reject replacement writes on tenant-owned collections, preventing replacement operations from erasing or overwriting server-owned tenant/demo metadata.
- Added focused regression tests and updated demo-data safety contract expectations.
- This was a selective port, not a wholesale Iteration16 overlay. Existing Round20 functionality was preserved.

## Verification evidence
- Focused tenant-query safety suite: 11 passed.
- Full offline suite: 263 passed, 0 failed, 0 skipped.
- Fresh extraction of the packaged candidate and independent rerun: 263 passed, 0 failed, 0 skipped.
- Build remains blocked: TypeScript TS2688 cannot find type definition file vite/client.
- Dependency installation did not complete. No fabricated lockfile or fake vite/client shim was added.
- Offline contract tests do not establish browser E2E, live database/API, tenant isolation under live traffic, deployment, backup/restore or production acceptance.

## Candidate artifact identity and storage boundary
- Local recovery archive: AMMB_round20_security_reconciliation_candidate_2026-12-19.zip
- SHA-256: cbd3715b7c634defd555a64e4427c8a150aeb7b7bfe84c609ca9cf3be3d95be1
- Companion local checksum file: AMMB_round20_security_reconciliation_candidate_2026-12-19.zip.sha256
- The archive and checksum were generated in the working environment. They have NOT been committed as repository binary assets in this checkpoint. The checksum is recorded here to preserve identity and prevent confusion with earlier candidate archives.
- The candidate is not yet integrated into a GitHub application-source branch or canonical main.

## Frontend branch audit
Inspected GitHub recursive trees for:
- frontend/round23-operationalisation-2026-12-13
- frontend/recovery-integration-bootstrap
- frontend/round165-source-comparison

All three branches have identical frontend file blob hashes. Their frontend/src/App.tsx is 9,483 bytes, the same preview/foundation shell. The recovered Round23 candidate instead has an approximately 102 KB src/App.tsx and includes its matching Express/Mongoose backend, API/tenant helpers, models, scripts and deployment configuration. These branches are not three independent complete frontends and must not be merged or represented as full application integration.

Detailed branch comparison: docs/ROUND182_GITHUB_FRONTEND_BRANCH_CONTENT_AUDIT_2026-12-19.md on branch frontend/round23-operationalisation-2026-12-13.

## GitHub records updated
- Issue #91: source recovery, reconciliation, test results and artifact checksum.
- Issue #54: selective Iteration16 tenant-hardening changes and remaining runtime acceptance.
- PR #85: explicitly identifies the frontend branch as a preview/foundation shell, not the complete AMMB application.
- PR #109 remains a draft MAC architecture/evidence PR, not executable MAC implementation.

## Outstanding P0/P1 acceptance gates
1. Transfer the complete reconciled application source, including matching frontend, server, models, shared contracts, scripts, styles and configuration, into a dedicated integration branch.
2. Complete semantic review of divergent Round20/Iteration16 files and verify every patch against its exact declared parent before replay.
3. Restore a reachable approved dependency registry, perform a genuine clean install, generate a real lockfile and pass TypeScript/Vite production build.
4. Run disposable MongoDB/API integration, migrations, auth/MFA/CSRF, audit/outbox failure injection, tenant-boundary negative tests, privacy/erasure, moderation/evidence and notification delivery tests.
5. Run authenticated browser E2E for every role and workflow, including accessibility, localization/RTL and responsive viewports.
6. Implement and verify MAC secret vault, environment registry/synchronization, demo-data lifecycle, provider adapters and release orchestration. Disconnected providers must remain explicitly disconnected; dry-run plans must have no remote side effects.
7. Verify deployment, monitoring, rollback, backup and restore in a non-production environment before considering production.

## Release decision
Production remains NO-GO. No claim is made that the recovered application is integrated, that MAC is operational, or that a live authenticated deployment has passed acceptance.

## Related records
- docs/FRONTEND_OPERATIONALISATION_2026-12-13.md
- docs/FRONTEND_RECOVERY_ROUND23_AUDIT_2026-12-13.md
- docs/recovery/MAC_SOURCE_LINEAGE_AND_RECONCILIATION_REGISTER_2026-12-19.md
- docs/recovery/EXACT_PATCH_PAYLOAD_AVAILABILITY_AND_MAC_VAULT_GATES_2026-12-19.md
- docs/ROUND182_GITHUB_FRONTEND_BRANCH_CONTENT_AUDIT_2026-12-19.md
