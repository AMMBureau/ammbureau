# Round766 — Parallel engineering programme checkpoint (2026-12-29)

## Purpose and evidence boundary

This checkpoint records a live repository audit for the continuing parallel AMMB engineering programme. It is a status and prioritisation record, not a claim that the ecosystem is production-ready. The audit used canonical `main` at commit `ed3c1326a92a9823f1f3e4a0f61680462bf1b49c`, the repository tree, open issues/PRs, and recent GitHub Actions runs.

The repository has a substantial and growing set of domain policies, lifecycle helpers, tests, frontend preview components, recovery artifacts and CI workflows. These are real source-level foundations. They must not be conflated with a complete authenticated product, deployed services, connected external providers, or operational acceptance.

## Current workstream status

| Workstream | Verified repository evidence | Remaining operational boundary |
|---|---|---|
| Frontend | `frontend/` React/Vite/TypeScript preview workspace, lockfile, navigation shell, country catalogue, lifecycle helpers and contract tests. Latest main frontend build/test workflow succeeded. | Preview is not the integrated product UI. Authenticated API journeys, role/tenant truth, full member/Wali/verification/moderation/MAC/MAD/agent flows, accessibility and live E2E remain incomplete. Issue #91 remains open. |
| Authentication and security | Account security lifecycle, token lifecycle policies, tenant scope/query safety, consent and member privacy foundations and tests exist. | Full recovered Round20/Iteration16/Round23 source reconciliation, authenticated server/API wiring, live DB/browser tests and global audit-intent migration remain outstanding. |
| Matching and member journeys | Member profile, discovery eligibility/preferences, introductions, Wali consent, blocking and safety lifecycle primitives exist in frontend/server source. | Integrated authenticated workflows, durable persistence, notification delivery and full tenant/consent/security E2E are not established by these primitives alone. |
| Verification, moderation and safety | Verification/safety case lifecycle and moderation-related models/policies/tests exist. | Full authenticated workspace, evidence storage/access integration, retention execution, reviewer separation and runtime acceptance remain incomplete. |
| MAC | Provider capability negotiation, disconnected deployment dry-run, secret-reference access and approval-evidence policies exist with tests. | No verified vault implementation, provider adapters, environment synchronization, authenticated control plane, durable release orchestration, or live rollback/restore acceptance. Issue #110 remains open. |
| MAD | Cleanup preview planning, inventory and append-only receipt policy foundations exist; receipt identity hardening is merged. | No authoritative complete inventory across database/object storage, executable cleanup worker, durable receipt persistence or verified end-to-end deletion/revocation. Preview and policy tests are not cleanup execution. |
| FMP | Versioned partner-support contracts, package catalogue, shadow ROI/XIRR calculations, append-only shadow journal, reversal controls, migration preflight and payout/period-close readiness policies exist. | No live-money mode, authenticated financial API, deployed indexes, replica-set concurrency proof, partner wallet, payment rail, payout signing/execution or jurisdictional launch approval. Payout readiness is not a payment. |
| Developer Platform | Developer application policy, OAuth PKCE/code-consumption/redemption foundations and webhook delivery/replay/signature policies exist. | Token issuance/refresh lifecycle, client secret vault integration, authenticated OAuth routes, app lifecycle UI and full live E2E remain outstanding. |
| WordPress / WooCommerce | Plugin and webhook security source plus dedicated package/security CI workflows exist. Recent WordPress package-gate PR #1013 merged. | Alpha package/CI acceptance is not WordPress.org approval or production activation. Live AMMB API/OAuth, multisite, payment and webhook end-to-end integration still require separate acceptance. |
| Chapters, events and notifications | Chapter/event/member-service lifecycle helpers and notification outbox/preference/worker policies are present. | Complete authenticated application integration, production worker deployment, provider delivery and operational monitoring remain unverified. |
| Data rights and cross-border compliance | Data-rights lifecycle, erasure preview/legal-hold, transfer assessment policy/adapter/model and related tests exist. | Authenticated end-to-end rights execution, universal outbound enforcement, live jurisdictional review, processor evidence and operational erasure proof remain incomplete. |
| Autonomous agent and Telegram | Agent policy/lease/approval/execution lifecycle foundations and Telegram integration requirements are documented. | No verified complete agent runtime, MAC vault-backed Telegram secret provisioning, secured webhook deployment, or connected multi-channel agent operations. |

## Current CI observation

At the audit point, the latest observed `main` commit `ed3c1326a92a9823f1f3e4a0f61680462bf1b49c` had successful completed runs for:

- AMMB frontend build and tests: run 52627116835.
- AMMB recovery governance checks: run 52627116789.

These are commit-specific workflow results. They do not establish that every workstream, integration, production deployment, or historical recovery candidate has passed its own acceptance criteria.

## Recent merged hardening observed

The latest repository activity includes:
- FMP payout readiness now reports missing independent dual approval as a blocker rather than throwing on an empty/single approver set (PR #1036).
- MAD cleanup receipt identity is validated before matching-key construction, with regression coverage (PR #1037).
- FMP synthetic XIRR reporting, journal reversal/index alignment, journal migration preflight, period-close readiness and payout-release readiness foundations.
- MAC disconnected deployment dry-run and evidence-backed provider capability negotiation.
- WordPress reproducible package CI and Developer Platform OAuth redemption test coverage.

Each change retains its documented scope boundary; none should be promoted to a live financial, deployment, cleanup or OAuth production capability without its remaining integration gates.

## Parallel execution priorities

Work continues as parallel tracks, with shared dependency gates coordinated rather than allowing one module to block unrelated safe work:

1. **Recovery and canonical source:** complete Round20/Iteration16/Round23 semantic and byte-level reconciliation; recover missing exact patch payloads; preserve tenant/MFA/moderation/audit invariants; do not import report-only claims as source.
2. **Frontend integration:** advance issue #91 from preview shell to authenticated product journeys, mapping every visible route to a real server contract and truthful role/tenant state.
3. **MAC/MAD:** continue issue #110 and MAD lifecycle work from policy foundations into persisted models/services, authenticated routes, worker idempotency and testable operational adapters. Keep remote effects blocked until vault/provider evidence exists.
4. **FMP:** continue issue #910 and related FMP backlog in parallel: agreement and package lifecycle, shadow ledger integrity, partner reporting, period close, payout controls and jurisdiction/compliance. Keep all money movement disabled until the independent approval, custody, payment and legal gates pass.
5. **Developer Platform / WordPress / WooCommerce:** continue OAuth token lifecycle, vault integration, app management and webhook E2E; maintain strict tenant and consent boundaries.
6. **Safety, verification, moderation and data rights:** complete authenticated workflows, evidence controls, retention/erasure execution and cross-border enforcement.
7. **Agent, communications and chapters:** complete the shared agent runtime and secured channel adapters, notification delivery, chapter/event and service-directory workflows.
8. **Build, security and operations:** retain exact-head CI, add missing server/API integration tests, reproducible root dependency/build graph, staging, monitoring, backup/restore and rollback evidence.

## Governance and release decision

- Keep incomplete recovery-evidence PRs draft until exact artifact bytes, parent lineage and replay results match.
- Do not merge or deploy unverified historical source merely to increase apparent completeness.
- Do not expose or commit secret values. Store only secret identifiers and handling procedures in documentation.
- Keep payment, payout, deployment, destructive cleanup, data erasure and external communications behind explicit technical controls, authenticated authorization, idempotency, audit and their respective acceptance gates.
- Record each module as **implemented**, **partially implemented**, **tested candidate**, **integrated**, or **operationally verified** only when its evidence supports that exact status.
- Production remains **NO-GO** until the complete application build, source reconciliation, security, authenticated staging, live dependency, backup/restore and rollback gates pass.

## Continuation rule

Continue the remaining planned and partial modules in parallel. After each substantive change, run the relevant focused tests and exact-head CI, update the corresponding issue and canonical documentation, and reconcile branch drift before merge. This checkpoint does not close any backlog item by itself.
