# AMMB Parallel Engineering Checkpoint — 27 December 2026

## Purpose
Record a fresh repository-backed checkpoint for the continuing parallel engineering programme. This is an evidence/status document only; it does not claim that incomplete product modules or production gates are complete.

## Repository observation
- Repository: `AMMBureau/ammbureau`
- Default branch: `main`
- Inspected main commit returned by GitHub during this session: `ffca900d1c44c266eb174fe3c7e915b533dd6bb4`
- The repository contains `frontend/`, `server/`, `integrations/`, `scripts/`, `docs/` and `recovery/` directories.
- A root `package.json` was not found at the inspected main ref.
- A root `src/` directory was not found at the inspected main ref.
- The root `server/` directory contains selected policy/model modules and tests, but directory presence alone does not establish a complete runnable authenticated backend.
- The `frontend/` directory exists; this checkpoint does not infer its buildability or production completeness from directory presence.

## Recent verified change
- PR #795, "Require explicit clock for consent lifecycle decisions", is merged.
- Merge commit: `e57e88171ee7be50f487b306c5749f10f952b9e2`.
- Its scope is the consent policy helper and tests: explicit caller-supplied UTC time and detached plain-data snapshots for policy inputs.
- It does not establish lawful basis, authenticated subject authority, persistent consent storage, atomic versioning, jurisdictional policy, or transactional audit delivery.

## Critical governance gate
GitHub's branch endpoint reports `main` as `protected=false` and `protection.enabled=false`, with required status-check enforcement off. Issue #1 remains the repository-administrator action: configure PR-required protection/rulesets, required CI, review/conversation requirements, and block force-pushes and deletion. The connected integration has previously reported insufficient permission for branch-protection administration; this checkpoint does not claim to change it.

## Parallel workstreams retained
1. Full frontend/source recovery, dependency reproducibility, build and authenticated E2E.
2. Backend bootstrap, route/service/worker reconciliation and API authorization.
3. Authentication, MFA/passkeys, tenant isolation and account lifecycle.
4. Member profiles, discovery, matching, introductions, Wali/family and safeguarding.
5. Verification, moderation, appeals and safety reporting.
6. MAC deployment registry, vault contract, provider adapters and environment synchronization.
7. MAD demo-data generation, visibility and deletion lifecycle.
8. Developer Platform OAuth, app persistence, sandbox, webhooks, marketplace and monitoring.
9. WooCommerce plugin/runtime synchronization and tenant-scoped API integration.
10. WordPress AMMB Connect plugin hardening and authenticated integration.
11. AMG campaigns, approvals, analytics and provider operations.
12. Shared AI agent orchestration, authorization, observability and channel adapters.
13. Telegram secure secret provisioning, webhook verification and staging acceptance.
14. Privacy requests, independent review, export/erasure execution and legal holds.
15. Transactional audit/outbox, append-only evidence and crash recovery.
16. Chapters, events, memberships and regional operations.
17. Commerce, billing, subscriptions and entitlements.
18. CI, staging, deployment, backup/restore, monitoring and rollback.

## Non-negotiable verification boundaries
- Keep source-recovery candidates isolated until exact parent/patch hashes and sequential replay are verified.
- Do not merge evidence-only or incomplete source-recovery PRs as runnable application code.
- Do not claim live MongoDB, authenticated route, browser E2E, MAC vault, Telegram provisioning, provider deployment or production acceptance without direct evidence.
- Keep secrets out of GitHub, chat, logs and documentation; document secret names and handling procedures only.
- Production status remains **NO-GO** until source lineage, branch governance, reproducible install/build, security, live tenant isolation, privacy/audit, staging and operational recovery gates pass.

## Next execution order
1. Resolve repository branch protection through an administrator-capable path.
2. Reconcile the complete frontend/backend source and historical lineage on isolated branches.
3. Restore reproducible dependency installation and full application build.
4. Implement and verify backend authorization, transactional audit and privacy workflows against disposable tenant-separated infrastructure.
5. Complete MAC/MAD and provider-independent deployment/vault contracts before provisioning external secrets.
6. Advance Developer Platform, WooCommerce, WordPress, AMG, agent/Telegram, chapters and commerce tracks against shared identity, tenant, consent, audit and webhook contracts.
7. Publish exact-head CI and post-merge evidence for every integration; retain explicit blockers where runtime infrastructure is unavailable.

---
This checkpoint is a repository observation and programme record, not a production-readiness certification.
