# Round478 — live ecosystem recheck and cross-border transfer record-shape hardening

**Date:** 24 December 2026  
**Main baseline:** `12bc821c778a89980a78e8a0dc2961dcfc322808`  
**Recursive tree:** 666 entries; not truncated.  
**Production:** **NO-GO**  
**Acceptance:** 0/97 production requirements certified; all 97 remain **UNVERIFIED — NOT ACCEPTED**.

## 1. Live repository and CI snapshot

The canonical repository is `AMMBureau/ammbureau`, default branch `main`. The current recursive tree contains 666 entries, including:
- `frontend/`: React 19/Vite/TypeScript preview workspace, its own package manifest and lockfile, app shell, 249-entry country/territory catalogue, lifecycle/policy modules and tests.
- `server/`: selected Mongoose models, tenant context/query-safety helpers, privacy, account-risk and cross-border transfer policy/adapter modules and tests.
- `.github/workflows/`: frontend build/tests, navigation tests, tenant query safety, recovery governance and selected server policy checks.
- `docs/` and `recovery/`: implementation, requirement traceability, research, provenance and recovery evidence.

The root is not the complete recovered application package. The isolated frontend workspace is buildable through its dedicated workflow; this does not certify a root full-stack application, authenticated API/bootstrap, production database or live deployment.

The most recent main-push checks observed after PR #493 were successful for recovery governance, account-abuse policy and frontend build/tests. PR #494's exact-head checks and post-merge checks are recorded below.

## 2. Round478 implementation increment — PR #494

PR: https://github.com/AMMBureau/ammbureau/pull/494  
Merge commit: `12bc821c778a89980a78e8a0dc2961dcfc322808`  
Exact PR head: `78de0cd43a0761df25ea0ecba82b3832e46d8082`

Changed files:
- `server/crossBorderTransferPolicy.mjs`
- `server/crossBorderTransferPolicy.test.mjs`
- `server/crossBorderTransferAssessmentAdapter.mjs`
- `server/crossBorderTransferAssessmentAdapter.test.mjs`

The transfer policy now applies explicit allowlists to the proposal, assessment and executor-context records. The persisted-assessment adapter applies allowlists to normalized snapshots and nested consent records. Unknown own properties are rejected rather than silently ignored. Regression tests exercise unexpected fields at all of these boundaries.

Validation:
- Exact PR head: all five checks passed — frontend build, tenant-query-safety, tenant isolation/privacy contract tests, recovery documentation invariants, and Round118/Round123 recovery artifact integrity.
- Post-merge commit: all four triggered checks passed — frontend build, tenant isolation/privacy contract tests, recovery documentation invariants, and Round118/Round123 recovery artifact integrity.
- A first CI run exposed a source-formatting defect; the follow-up run exposed a missing enforcement invocation. Both were corrected, then the exact final PR head passed. No failed check was waived.

Security boundary: this is pure policy/adapter input hardening. It does not implement authenticated assessment CRUD/review services, trusted tenant-scoped database loading, transactional audit/outbox, expiry/revocation workers, processor-change detection, or universal outbound egress enforcement. Issue #453 remains open.

## 3. Current implementation truth

### Present on canonical main
- React/Vite preview shell, navigation, responsive layout and accessibility-oriented interactions.
- 249 ISO 3166-1 alpha-2 country/territory entries and preview-only country preferences.
- Frontend lifecycle/policy contracts and tests for profiles, consent, discovery eligibility/preferences, introductions, Wali consent, blocking, media, messaging, notifications, chapters/events, memberships, entitlements, invoices, provider webhooks, data rights, support, tenant access, deployment-provider contracts and agent execution.
- Selected backend Mongoose models for account/member/tenant and related marriage, verification, moderation, audit, notifications and data-rights domains.
- Backend tenant-scope/query-safety, member privacy, account-risk triage and cross-border transfer policy/adapter foundations.
- CI for the isolated frontend and selected security/recovery checks.

### Not yet certified as live/production workflows
- Authenticated registration/login/session issuance, email verification, password recovery, MFA/passkey enrolment and authorization middleware.
- Complete server bootstrap, route/service graph, durable queues/workers and full-stack dependency/build pipeline.
- Authenticated profile/media/consent APIs and privacy-projected discovery candidate retrieval/ranking.
- Complete introduction/Wali orchestration, notification delivery, private messaging/media runtime, verification/reviewer operations and moderation/appeals execution.
- Live payments, provider reconciliation and enforceable subscription entitlements.
- Tenant provisioning and live adversarial MongoDB isolation acceptance.
- Authenticated export/erasure execution, legal-hold enforcement, processor propagation and durable receipts.
- MAC vault, provider connections/adapters, environment sync, release orchestration, MAD demo-data lifecycle and verified rollback.
- Durable autonomous agent runtime, provider/tool execution, governed memory, partitioned RAG and live Telegram webhook.
- Full recovered Round20/Round23 frontend integration with Iteration16 security reconciliation, browser E2E and staging acceptance.

## 4. Global research and parallel delivery

The 18-domain research map and 16 parallel delivery tracks remain as recorded in Round468/Round477. Current material regulatory baselines include Uganda's Data Protection and Privacy Act 2019 and Regulations 2021, Kenya ODPC September 2026 cross-border transfer guidance, the EU AI Act staged timeline, NIST SP 800-63-4, OWASP ASVS 5.0 and WCAG 2.2. These are engineering planning inputs; legal counsel must validate jurisdiction-specific processing and transfer arrangements before launch.

Parallel work remains active across source recovery/provenance; frontend productization; identity/MFA; member/profile/discovery; introductions/Wali; verification/safety/moderation; tenant/privacy/data rights; communications; community/services; billing; agent/RAG/Telegram; MAC/MAD/deployment; cross-border governance; accessibility/localisation/quality; operations/release assurance; and repository governance.

## 5. Open blockers and release decision

- Issue #91: complete frontend source recovery/reconciliation and authenticated API integration.
- Issue #160: historical source payload recovery and verification.
- Issue #6: reproducible full application/server dependency and build pipeline; isolated frontend build does not close it.
- Issue #453: authenticated transfer registry and universal egress enforcement.
- Issue #420 and #32: backend data-rights independence and transactional audit/outbox.
- Issue #110, #3: MAC deployment control plane and complete MAD demo-data lifecycle.
- Issue #90/#103: durable autonomous agent and Telegram lifecycle.
- Issue #1: protect `main` before canonical application source integration. The connected integration cannot read or configure branch protection; the latest attempted read returned 403. Repository-admin configuration remains required.
- The five open PRs at the preceding snapshot (#149, #60, #59, #43, #37) remain draft/held recovery or design candidates; do not merge without exact provenance, reconciliation and acceptance.

All 97 original requirements remain **UNVERIFIED — NOT ACCEPTED**. No live production deployment, authenticated end-to-end acceptance or jurisdictional legal clearance is claimed. Production remains **NO-GO**.

## 6. Next execution priorities

1. Continue exact-source recovery and path/hash reconciliation; do not overlay incomplete archives.
2. Recover the authentic server/bootstrap and dependency graph to unblock real authenticated route and worker implementation.
3. Continue small, testable security increments while keeping policy contracts separate from runtime acceptance.
4. Advance #453 only after trusted persistence, authentication, transactional audit and every egress boundary can be integrated and tested.
5. Keep frontend preview and candidate full product frontend distinct until route, API, tenant, consent, accessibility and build reconciliation is complete.
6. Re-run all checks on exact PR heads and post-merge commits; keep production NO-GO until the 97-row acceptance register and release gates are satisfied.
