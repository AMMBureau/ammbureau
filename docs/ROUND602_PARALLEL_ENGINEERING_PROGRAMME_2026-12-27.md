# Round602 — parallel engineering programme checkpoint

Date: 27 December 2026  
Status: active programme; documentation/evidence checkpoint only. This file does not claim that blocked runtime capabilities have been implemented.

## Operating rule

Continue eligible work across independent workstreams in parallel. Preserve source provenance, tenant isolation, privacy, auditability and release gates. Do not fabricate recovered source, credentials, test evidence or deployment state. Do not promote incomplete recovery candidates into canonical application paths. Production remains **NO-GO**.

## Canonical source and application boundary

The current canonical repository contains a standalone `frontend/` React/Vite/TypeScript preview workspace and selected `server/` policy, model, schema and helper foundations. The preview has a 249-entry assigned ISO 3166-1 alpha-2 country/territory catalogue and dedicated frontend checks.

The following are still absent from the root application boundary at the latest verified inspection: root `package.json`, root `src/App.tsx`, and integrated `server/index.ts` / complete server bootstrap. The isolated frontend workspace is not the recovered full product frontend, authenticated API, complete server or production application. Do not synthesize root manifests or bootstrap files without recovered source and dependency provenance.

## Verified recent canonical merges

- PR #759 — onward-transfer edge collection snapshot validation; merge commit `37bc72e7d044114cb54a51542110c031e8b4e945`. Exact-head and post-merge required workflows passed.
- PR #760 — tenant-scope legacy Mongoose `update` queries; merge commit `2da65705995def24b6df4b79aaf92c593708ebb6`. Exact-head and post-merge required workflows passed.

Earlier recent merges recorded in the programme include #757 (onward-transfer control-character validation), #758 (member discovery privacy regression tests), #753 (tenant change-stream isolation), #755 (provider webhook safe snapshots), #751 (atomic single-use authentication tokens), #750 (moderation retention/bulk-write protection), #749 (legacy lifecycle update security), #747 (data-rights reviewer identity protection), #746 (MAC secret-reference validation), #745 (notification worker safe snapshots), #744 (member privacy/consent enforcement), #743 (notification outbox update protection), #741 (country catalogue regression tests), #739 (tenant query-proxy hostile-input handling), #738 (member-block record hostile-input handling), #737 (erasure-hold preview safeguard CI), #736 (notification outbox lease/retry CI), #734 (audit-integrity/data-rights policy regression CI), #732 (WooCommerce webhook raw-byte signature verification), #733 (developer application registration policy), #660 (AMMB Connect WordPress runtime/Plugin Check), #742 (UTC consent lifecycle helper validation), #759 and #760. Each merge's exact scope and test evidence remain in its PR and linked issue; helper-level coverage is not equivalent to live runtime acceptance.

## Open recovery candidates — retain hard holds

The latest open-PR inventory contains five candidates:
- #60 — Round131 audit-integrity source-lineage reconciliation. Evidence/documentation only; unresolved lineage.
- #59 — Round130 durable audit-intent candidate. Partial candidate; not global audit-integrity remediation.
- #43 — Round29 two-file preservation. Parent archive and six manifest-listed files remain missing; not merge-ready.
- #37 — audit-integrity transactional-outbox design. Design-only; no application source.
- #149 — Round221 Express CSRF middleware tests. Exact repository artifact/source provenance mismatch remains unresolved.

Do not merge, cherry-pick or copy these candidates into application paths until exact parent/patch provenance, byte identity, sequential replay and fresh candidate-specific checks are independently established.

## Parallel workstream register

| Workstream | Verified implementation/evidence | Remaining work / acceptance boundary |
|---|---|---|
| Whole product frontend and recovery (#91) | Preview workspace, navigation shell, accessibility foundations, country catalogue, frontend CI | Recover and reconcile Round20/Iteration16/Round23 and later source file-by-file; integrate authenticated APIs; real role/tenant/chapter authorization; full browser E2E; build against reproducible root dependency graph |
| Authentication and account security | TOTP and selected token/session/security helpers; single-use token atomicity safeguards | Full recovered auth routes, email verification/reset, MFA QR/enrollment/recovery UX, passkeys, session lifecycle, live abuse/rate-limit and browser acceptance |
| Member, discovery and matching | Profile/discovery projection and saved-search lifecycle contracts; eligibility and privacy helper hardening | Authenticated global index/query gateway, trusted fact loading, consent/visibility/block enforcement at query time, regional routing, ranking/fairness tests, saved-search persistence and live results |
| Wali/family, introductions and communications | Selected lifecycle helper safeguards and message transition identity validation | Consent/invitation/revocation workflows, supervised communications, authenticated messaging, media storage/scanning, realtime delivery and participant authorization |
| Verification, safety and moderation | Verification/safety/moderation lifecycle and retention safeguards; appeal/claim helper foundations | Authenticated case workflows, reviewer separation, evidence access controls, durable state transitions, retention/appeal runtime and audit integration |
| Tenant and platform administration | Tenant query middleware safeguards, legacy `update` scoping, change-stream isolation tests | Live MongoDB replica-set tests, raw-driver access inventory, complete route authorization and cross-tenant negative tests |
| Privacy and data rights | Consent/member privacy helpers, data-rights policy/model safeguards, erasure preview guard | Authenticated privacy-officer/reviewer workflows, lawful-basis decisions, export pipeline, erasure executor, retention/backup propagation, physical deletion and audit/outbox transactions |
| Audit integrity (#32) | Immutable audit schema fields, selected policy/source guards, partial Round130/131 evidence and outbox design | Inventory every privileged mutation; transactionally couple mutation and audit intent; durable idempotent outbox/reconciliation; DB least privilege; failure injection and replica-set acceptance |
| Cross-border transfer governance | Transfer policy input snapshots and onward-transfer edge validation | Durable registry, assessment/approval/revocation, expiry, live egress enforcement, regional routing and operational evidence |
| MAC deployment control plane (#110) | Provider-neutral architecture and deployment-plan policy/timestamp validation | Recover actual MAC source; vault-backed write-only secret references; provider registry/adapters; environment sync/drift; durable releases, approvals, health, rollback and staging tests |
| MAD/demo-data lifecycle | Requirements and selected lifecycle foundations | Authenticated tenant-safe enable/disable/hide/delete operations, provenance, retention and audit |
| Developer Platform (#728) | Application registration policy, selected webhook/security foundations; workstream now tracked | Authenticated API and application-principal lifecycle, sandbox tenants, scoped credential vault, OpenAPI/SDKs, webhook inbox/outbox, app review/publication, quotas/observability and external developer acceptance |
| WooCommerce (#729) | Raw-byte webhook signature verification and AMMB Connect WordPress alpha runtime checks | Dedicated installable WooCommerce extension, scoped store connection, tenant mapping, event sync/idempotency/retries, diagnostics, privacy/billing gates, multisite and upgrade/rollback acceptance |
| WordPress / AMMB Connect (#646/#654) | Disposable WordPress runtime and Plugin Check workflow | Directory/distribution readiness, OAuth/OIDC, authenticated AMMB API, member portal/search, multisite and WooCommerce interoperability |
| AI agent and Telegram (#90/#103) | Agent policy/execution lifecycle helper safeguards; bot identity and integration requirements recorded | Shared authenticated agent runtime, trusted tool authorization, atomic budget reservation, durable execution, human handoff; MAC vault provisioning, webhook authentication/replay protection, rotation/revocation/audit and staging |
| Billing, subscriptions and entitlements | Selected entitlement lifecycle validation | Canonical billing/reconciliation architecture, provider integrations, receipts/refunds, entitlement enforcement and failure recovery |
| Chapters, events, services and marketplace | Product scope and partial preview navigation | Authenticated workflows, provider/member permissions, regional policy, payments and operational moderation |
| Operations and release engineering | Isolated frontend CI and focused policy/recovery workflows | Root reproducible install/build, live staging, monitoring, backups/restore, rollback, incident response, deployment adapters and release acceptance |

## Immediate execution priorities

1. Recover original full application archives and exact source artifacts; build a file-level provenance manifest and route/component/API/permission map. Keep the recovered full frontend and server separate from preview until verified.
2. Keep the five recovery PRs above held; pursue missing parent archives and exact artifact bytes rather than reconstructing code from descriptions.
3. Continue focused security fixes only where canonical source and tests exist. Prioritize transaction/audit boundaries, tenant isolation, data-rights authorization, discovery query enforcement and webhook delivery lifecycle.
4. Advance MAC's source recovery and vault contract before any secret provisioning or provider-side actions.
5. Build Developer Platform and WooCommerce against the shared authenticated API, application principal, MAC vault, durable audit/webhook and privacy controls; do not create parallel identity or secret stores.
6. Continue agent/Telegram architecture and non-secret contract tests; keep real provisioning blocked until the MAC vault and webhook security chain is operational.
7. Require exact-head CI and post-merge verification for every code PR; update the owning issue with precise scope and limits.

## Release gate

Production remains **NO-GO**. A green isolated frontend build or helper-level test suite does not certify the full application. No production certification is claimed for the 97-requirement register. Required gates include recovered source provenance, reproducible full build, authenticated API/browser E2E, MongoDB replica-set transaction and tenant-isolation tests, privacy/consent/data-rights acceptance, audit/outbox crash recovery, security review, accessibility/localization, backup/restore, monitoring, rollback and live staging acceptance.
