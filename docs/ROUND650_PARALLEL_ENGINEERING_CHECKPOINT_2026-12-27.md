# AMMB Parallel Engineering Checkpoint — 27 December 2026

## Purpose
Record a fresh repository-backed checkpoint for the continuing parallel engineering programme. This is an evidence/status document only; it does not claim that incomplete product modules or production gates are complete.

## Repository observation
- Repository: `AMMBureau/ammbureau`; default branch: `main`.
- Inspected main commit: `ffca900d1c44c266eb174fe3c7e915b533dd6bb4`.
- Root-level `package.json` and `src/` are absent at this ref. This does **not** mean the repository has no frontend package: the actual preview workspace is under `frontend/`.
- `frontend/` contains a React 19/Vite/TypeScript workspace, `package.json`, committed `package-lock.json`, `src/App.tsx`, modular lifecycle contracts/tests, and a dedicated build workflow at `.github/workflows/frontend-build.yml`.
- The Discover preview includes a 249-entry assigned ISO 3166-1 alpha-2 country/territory catalogue, accent-insensitive search, ISO-code lookup, aliases, browser-local preference persistence, and an expanded full-catalogue view. Existing contract tests assert catalogue count/uniqueness, exact-code lookup, aliases, territory coverage, expansion and keyboard-scroll behavior.
- The frontend README reports its isolated build and 10/10 frontend contract tests passed at a previous verified PR head. The latest inspected main workflow run for the frontend was successful on parent commit `5df49d9d3da0fe432b20d58736051826aae2dde9` (run 52215527942). This checkpoint did not rerun npm locally.
- The frontend remains a preview workspace, not the recovered complete authenticated Round23 product frontend. Its preview account/role/tenant labels do not authenticate or authorize users, and the Discover country preference is not synced to a member profile or live discovery.
- `server/` contains selected policy/model/security foundations and tests, not a complete server bootstrap/routes/services/workers graph.
- `integrations/` contains WordPress and WooCommerce plugin foundations; their presence does not establish complete authenticated API integration or production readiness.

## Recent verified change and CI
- PR #795, "Require explicit clock for consent lifecycle decisions", is merged at `e57e88171ee7be50f487b306c5749f10f952b9e2`. It adds explicit caller-supplied UTC time and detached plain-data snapshots to the consent policy helper and tests. It does not establish persisted consent, authenticated subject authority, atomic versioning, jurisdictional policy or transactional audit delivery.
- The current Round650 checkpoint PR #883 is documentation-only. Its exact-head recovery-governance workflow completed successfully: [run 52216497533](https://github.com/AMMBureau/ammbureau/actions/runs/52216497533). This is not a frontend build or full application test.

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
- Production status remains **NO-GO** until source lineage, branch governance, reproducible full-app install/build, security, live tenant isolation, privacy/audit, staging and operational recovery gates pass.

## Next execution order
1. Resolve repository branch protection through an administrator-capable path.
2. Reconcile the complete frontend/backend source and historical lineage on isolated branches.
3. Restore reproducible full-application dependency installation and build; keep the passing isolated preview build clearly distinguished.
4. Implement and verify backend authorization, transactional audit and privacy workflows against disposable tenant-separated infrastructure.
5. Complete MAC/MAD and provider-independent deployment/vault contracts before provisioning external secrets.
6. Advance Developer Platform, WooCommerce, WordPress, AMG, agent/Telegram, chapters and commerce tracks against shared identity, tenant, consent, audit and webhook contracts.
7. Publish exact-head CI and post-merge evidence for every integration; retain explicit blockers where runtime infrastructure is unavailable.

---
This checkpoint is a repository observation and programme record, not a production-readiness certification.
