# AMMB Round24 — Iteration16 / Round23 Source Reconciliation

Date: 2026-12-11  
Status: **RECONCILIATION IN PROGRESS — NOT SAFE TO INTEGRATE AS-IS**  
Repository: `AMMBureau/ammbureau`  
Main at inspection: `76d86ca80099950e4bee8172464dbfb299b8039a`

## Executive decision

Do not merge either recovered workspace wholesale into `main`, and do not overlay one snapshot onto the other. The two candidate snapshots contain substantial non-identical application code and security configuration. Preserve both immutable candidates while performing path-by-path reconciliation, source-lineage validation, and regression testing.

This report records a focused inspection, not a declaration that either snapshot is canonical. The recovered handoff bundle is an archive of historical snapshots, not a single reconciled source tree.

## Candidate inventory and test evidence

| Measure | Iteration16 | Round23 |
|---|---:|---:|
| Files in extracted candidate | 163 | 239 |
| Offline suite result | 126 passed, 0 failed | 246 passed, 0 failed (previous verified run) |
| Dependency-backed production build | Not verified | Blocked; missing `vite/client` types / dependencies unavailable |
| Live API + MongoDB runtime | Not verified | Not verified |
| Browser E2E / accessibility | Not verified | Not verified |

The offline test suites are different and snapshot-specific. Their totals must not be added or interpreted as a single combined suite. A passing offline contract suite does not establish runtime or production readiness.

## Path-level reconciliation

A SHA-256 comparison across all paths in the two extracted trees found:

- Iteration16: 163 files
- Round23: 239 files
- Iteration16-only: 49 paths
- Round23-only: 125 paths
- Common paths: 114
- Identical common paths: 48
- Different common paths: 66

All 10 high-impact paths in the focused review differ: `package.json`, `server/index.ts`, `server/security.mjs`, `server/authorization.ts`, `server/notificationService.ts`, `src/App.tsx`, `src/styles.css`, `compose.yml`, `nginx.conf`, and `.env.example`.

## Security-sensitive findings requiring explicit resolution

### Reverse-proxy and browser policy

The Iteration16 `nginx.conf` overwrites `X-Forwarded-For` with `$remote_addr`; Round23 uses `$proxy_add_x_forwarded_for`. The Iteration16 Content Security Policy uses self-only styles and disallows arbitrary inline styles; Round23 adds `style-src 'unsafe-inline'` and broadens image sources to `https:`. These are meaningful security-policy changes. Do not adopt the Round23 proxy/CSP changes without validating the trusted-proxy topology, sanitization behavior, and actual frontend asset requirements. Preserve the stricter policy unless a reviewed, tested requirement justifies a change.

### Server security and authorization

Round23 adds TOTP/MFA helpers, moderation-specific permissions, privacy deletion review permissions, and additional security/runtime modules. Iteration16 has distinct security and privacy helper modules and additional source-audit/security contract coverage. The authorization matrix and session-claim changes require role-by-role review, negative tests, and confirmation that MFA is enforced on privileged operations—not merely that enrollment/crypto helpers exist.

### Notifications

Round23 adds notification lease tokens, bounded attempts, and conditional completion updates to reduce duplicate concurrent delivery. Verify stale lease recovery, lease-loss behavior, idempotency with the email provider, and tenant scoping under worker concurrency before treating delivery as operational.

### Data erasure, moderation, and evidence

Round23 adds erasure lifecycle/executor/receipt/retention/backup-propagation modules, moderation cases/appeals/enforcement compensation, and evidence storage/scanning modules. These are source-level additions only until a disposable environment proves authorization, legal-hold behavior, retention rules, malware quarantine, deletion receipts, and backup propagation. Keep erasure execution fail-closed and disabled until independent policy approval and end-to-end tests.

### Frontend

Both snapshots contain materially different `src/App.tsx` and styles. Round23 contains later frontend workflows and MFA enrollment UI, but the candidate still has acknowledged gaps: MFA QR setup is not provided; sensitive identity-document upload is not ready; privacy erasure is preview-only; tenant and initial-admin provisioning are separate writes; browser E2E, responsive, accessibility, and live API verification remain outstanding. Do not describe the frontend as complete or production-operational.

### Dependency/build and environment configuration

The package scripts and dependency manifests differ. Do not generate or fabricate a lockfile. Restore dependencies from the authoritative package metadata in a network-enabled, reproducible environment, then create and verify the lockfile using the package manager. Review environment-variable names and defaults before selecting a manifest; secrets must not be committed.

## Verified Iteration16 offline test run

Command: `npm run test:offline` from the extracted Iteration16 workspace. Result: **126 passed, 0 failed, 0 skipped**. The command executed the configured authorization, CSRF, source-audit, security-header, rate-limit, tenant-aggregation, bootstrap-registration, and member-discovery privacy contract suites. This is not a runtime test.

## Integration work order

1. Freeze and checksum both snapshots and their manifests; retain archive provenance.
2. Reconcile the 66 differing common paths and review all 49 Iteration16-only and 125 Round23-only paths. Prioritize security, tenant scoping, auth/session, migration/model, privacy, and API route files.
3. Reconcile Round20 → Round23 patch lineage and Iteration16 deltas. Require reproducible patch application and per-file provenance; no manual unexplained cherry-picks.
4. Build a unified route/permission/data-inventory map and map every item to the 97 requirements and 26 workstreams.
5. Add regression tests for every accepted merge decision, including negative cross-tenant and privilege-escalation cases.
6. Restore dependencies and pass typecheck, frontend build, backend build, and full offline suite without fabricating lockfiles.
7. Run disposable MongoDB/API migrations and integration tests; then browser E2E, accessibility, security headers/CSRF, MFA step-up, moderation/evidence, notification concurrency, and erasure/backup-propagation tests.
8. Protect `main` with required checks/reviews before application source integration. The GitHub connection currently reports branch protection disabled; the connected integration cannot administer the required protection setting.
9. Deploy only to non-production after all applicable gates pass. Production remains **NO-GO**.

## Outstanding release blockers

- Canonical source lineage and file-level reconciliation not complete.
- Application source not yet integrated into `main`.
- `main` branch protection/ruleset disabled.
- Dependency restore and reproducible build blocked/unverified.
- Runtime preflight previously 0/15 passed, 15 blocked.
- MongoDB/API runtime, migrations, tenant-boundary negative tests, and browser E2E not verified.
- MFA step-up, moderation/evidence, erasure execution and backup propagation, and notification delivery not end-to-end verified.
- 97-requirement × 26-workstream evidence crosswalk remains outstanding.
- Non-production deployment, monitoring, backup/restore, and production certification remain outstanding.

## Evidence integrity

This document records the state of the recovered local candidate trees and the offline command output available at the time of inspection. It does not claim source integration, successful dependency installation, runtime operation, deployment, or production approval. No credentials or secrets are included.
