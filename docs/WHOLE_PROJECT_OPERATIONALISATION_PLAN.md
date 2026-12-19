# AMMB Whole-Project Operationalisation Plan
> Historical evidence snapshot. The current repository status is maintained in `docs/AMMB_ENGINEERING_CONTINUITY_AND_REPOSITORY_RECORD_2026-12-19.md`; subsequent 19 December integrations must not be retroactively attributed to this dated report.


**Checkpoint:** 2026-12-16  
**Canonical repository:** `AMMBureau/ammbureau`  
**Execution branch:** `work/whole-project-operationalisation-2026-12-16`  
**Release posture:** NO-GO until all production acceptance gates pass.

## Purpose

This plan coordinates recovery, source reconciliation, application integration, product completion, and live operational verification. It is not evidence that any unverified module is implemented or deployed.

## Verified baseline

- The canonical `main` tree currently contains repository governance, recovery documentation, scripts, and docs; it does not contain the integrated application source roots (`src/`, `server/`, `client/`, `api/`, `apps/`, or `packages/`).
- PR #99 records a Round68 322-file candidate, 306 passing offline candidate tests, and 15/15 runtime preflight checks blocked. It explicitly does not import the candidate source.
- PR #98 records the Round39 whole-frontend reconciliation checkpoint. It identifies a 235-file Round20 archive and a 249-file Round23/Round38 candidate, with 14 candidate-only paths and five differing shared paths. A blind overlay is unsafe.
- PRs #85 and #96 are frontend foundation/navigation work, not a complete integrated application.
- Issues #47, #54, #91, #90, #6, #4, and #3 track requirements mapping, Iteration16 security restoration, whole frontend recovery, autonomous agent, reproducible build, demo cleanup, and MAC demo controls.

## P0 — Recovery and integration

### P0.1 Source lineage and recovery
- Obtain and verify the exact Round68 source archive against the SHA-256 recorded in PR #99.
- Recover the Round20 archive and the exact Iteration16 patch chain; verify hashes and archive integrity.
- Reconcile Round20, Iteration16, Round23, Round38/Round39, Round68, and later security changes at file and API level.
- Produce a path-level provenance matrix: source version, hash, change rationale, security impact, and disposition.
- Preserve all candidate snapshots and evidence; never replace a newer file solely because its timestamp is newer.
- Block source promotion for missing payloads, unresolved conflicts, or unverifiable provenance.

### P0.2 Application branch and source integration
- Integrate only onto a dedicated application branch; do not write unreviewed application snapshots to `main`.
- Restore the complete frontend and backend source, including package manifests, lockfile only when generated from verified dependency resolution, configs, migrations, tests, and runtime entrypoints.
- Map all 97 requirements and 26 workstreams to source paths and acceptance tests.
- Reconcile frontend/backend contracts, API schemas, role/permission matrices, tenant boundaries, and audit events.
- Require reviewable diffs and reproducible tests before opening an integration PR.

### P0.3 Reproducible build and security
- Resolve package manager/runtime version and dependency registry availability.
- Restore deterministic installation and lockfile integrity; do not fabricate lockfiles or vendor unverified packages.
- Resolve Vite and `vite/client` typings, TypeScript configuration, Node typings, and build scripts.
- Verify authentication, session lifecycle, MFA/recovery, authorization, tenant-scoped queries, consent, CSRF, CSP, proxy trust, rate limiting, and secure error handling.
- Fail closed on security-sensitive audit/erasure operations and test transactional consistency.

## P1 — Product completion

Track each module as **implemented**, **integrated**, or **operational**; do not collapse these states.

1. Registration, email verification, password reset, MFA, recovery, account appeal.
2. Member dashboard, profile lifecycle, password changes, data export, privacy consent, notifications, inbox, deletion requests.
3. Match discovery filters, saved searches, pagination, privacy projections, consent validation.
4. Introduction requests, accept/decline, Wali review, meeting coordination.
5. Wali/family invitations, relationships, permissions, and workflows.
6. Verification submission, review, decisions, and audit trail.
7. Private messaging, attachment/media access controls, retention and abuse reporting.
8. Safety reports, blocks, moderation cases, evidence access, enforcement, appeals, legal holds, erasure previews.
9. Chapters, events, services, marketplace, and tenant administration.
10. Billing, subscriptions, entitlements, payment-provider boundaries, reconciliation, and refunds.
11. MAC: deployment registry, secret vault, provider adapters, environment sync, release orchestration, audit history.
12. MAD: demo-data lifecycle, isolated seed data, enable/disable/hide/remove controls, complete cleanup and fail-closed audit.
13. Multi-dimensional autonomous chat agent: authenticated identity, tenant-aware context, permission checks, tool/action allowlists, human approval boundaries, auditability, abuse controls, retries, observability, and graceful degradation.

## P2 — Operational acceptance

- Browser E2E for critical member, Wali, moderator, tenant-admin, and super-admin journeys.
- Accessibility audit (keyboard, screen reader semantics, contrast, focus, reduced motion) and localization readiness.
- Data export and complete erasure execution, including retention exceptions, legal holds, downstream systems, and evidence.
- Disposable MongoDB/API integration tests and cross-tenant negative tests.
- Provider-independent deployment contract with adapters for Vercel, Namecheap, Bluehost, and additional providers.
- Authenticated staging deployment with secret injection from approved secret management, migrations, health checks, smoke tests, and rollback.
- Monitoring, structured logs without secrets/PII leakage, alerting, backup, restore drills, and incident runbooks.
- Production acceptance only after signed-off security, privacy, performance, accessibility, backup/restore, and authenticated E2E evidence.

## Merge and release policy

- Merge only changes with reviewed diffs, passing required checks, resolved review threads, and no unresolved security or provenance concerns.
- Documentation/evidence PRs must not be mistaken for application source integration.
- Never expose credentials in GitHub, artifacts, logs, or this repository. Rotate any credential found in source or logs.
- Never claim a build, test, deployment, or live workflow passed unless the corresponding run/evidence is available.
- Keep production NO-GO until all acceptance gates above are met.

## Immediate blocking inputs

- Exact Round68 archive matching the SHA-256 recorded in PR #99.
- Exact Round20 archive and Iteration16 patch payloads / provenance needed for complete source-lineage replay.
- Working dependency registry or verified offline dependency cache to establish reproducible installation.
- Authorized staging provider/database connections and non-production secrets for authenticated deployment verification.

## Current execution sequence

1. Verify and acquire the missing recovery payloads.
2. Build the lineage/provenance matrix and resolve security conflicts.
3. Restore deterministic dependencies and a passing production build.
4. Integrate the full application on this branch.
5. Run unit, integration, security, and browser E2E suites.
6. Deploy to authenticated staging, execute operational acceptance, and produce evidence.
7. Open a focused PR to `main`; merge only after all required checks and review gates pass.
