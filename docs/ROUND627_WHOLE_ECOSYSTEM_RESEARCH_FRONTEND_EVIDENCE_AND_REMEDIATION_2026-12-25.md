# Round627 — whole-ecosystem research, frontend capability evidence and autonomous remediation checkpoint

**Date:** 25 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Branch:** `main` baseline, documentation update proposed on `docs/round627-research-frontend-status`

## 1. Canonical global research

The canonical research document is [Round610](ROUND610_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_AND_AUTONOMOUS_REMEDIATION_2026-12-25.md), with the Round624 addendum. It covers:

1. Market opportunity, operating model and service boundaries.
2. Competitor landscape, differentiation and trust.
3. Country-by-country legal and regulatory requirements.
4. Adult eligibility, safeguarding and abuse prevention.
5. Identity, authentication and account security.
6. Privacy, consent, data minimisation and retention.
7. Discovery, matching fairness and recommendation governance.
8. Introductions, Wali and delegated family participation.
9. Verification, moderation, appeals and safety reporting.
10. Private messaging, media and notifications.
11. Payments, subscriptions, billing and entitlements.
12. Chapters, tenant operations and geographic expansion.
13. Data access, export, correction, erasure and legal holds.
14. AI governance, human oversight and agent safety.
15. Tenant-isolated knowledge, retrieval and RAG.
16. MAC deployment control plane, secrets and provider adapters.
17. MAD demonstration data and lifecycle controls.
18. Accessibility, localization, resilience, monitoring and operations.

Geographic research includes East, West, North and Southern Africa, wider African markets and diaspora jurisdictions including the UK/EU/EEA, US, Canada and Gulf. Research inputs include relevant national data-protection authorities and laws, cross-border transfer mechanisms, OWASP application/API security, WCAG 2.2, NIST AI RMF, ISO security/privacy/continuity standards and PCI DSS where applicable. These are engineering and research baselines, not a legal opinion or blanket authorization to operate. Verify current primary legislation, regulator guidance, commencement status, regulator decisions and local counsel for every launch country. Regional proposals or negotiations must not be represented as enacted permissions.

## 2. What is implemented — evidence-bounded

### Frontend workspace

The committed React 19/Vite/TypeScript frontend contains:
- Navigation across 17 areas: Overview, My profile, Discover, Introductions, Wali & family, Verification, Reports, Services, Chapters, Events, Notifications, MAC, MAD, Audit trail, Platform settings, Moderation and Help & support.
- Searchable navigation, role-dependent menu visibility, responsive shell and light/dark theme.
- Accessible skip link, labelled controls and mobile drawer focus handling.
- Overview preview with next-step navigation and explicit disconnected states.
- Discover country preferences backed by a 249-entry assigned ISO 3166-1 alpha-2 catalogue, search/filter, selection and clear controls.
- Browser-local preference persistence.

**Not implemented by that UI:** actual identity, authentication, authorization, tenant resolution, live member data, server-synced preferences or durable actions. The account/tenant/role selectors are preview-only; other module routes are placeholder workspaces. No live records are created.

### Domain/backend foundations

Selected lifecycle contracts and tests exist across account security, member profiles, discovery, introductions, Wali consent, verification, safety cases, messaging/media, chapter/event operations, membership entitlements, data rights, notifications, tenants, provider webhooks and agent execution. Selected Mongoose models, policy/adapter foundations, audit/outbox and notification-outbox foundations are present.

These are not equivalent to a complete integrated service. Authenticated routes, server bootstrap, worker orchestration, transactional persistence, provider signature verification, full audit/outbox atomicity, live MongoDB tenant isolation and production runtime remain unverified or incomplete.

### Requirement evidence

The Round617 crosswalk snapshot recorded 97 requirements: 46 Planned, 20 Partial, 11 Implemented (unverified), with the remainder distributed among foundations, UI/metadata and release-gate categories. The dedicated-test gap register identifies 45 requirements whose historical crosswalk did not cite dedicated test/integration/coverage evidence. Neither snapshot alone proves current source absence; each item requires direct source, test and runtime evidence.

**Production acceptance: 0/97 certified. Production NO-GO.**

## 3. Recent remediation verified

PR #625 and PR #626 are merged. PR #626 commit `f412fc36ea7d619e9519ba6f6db31a23739e2f8a` passed post-merge:
- Frontend build and tests — run 51802412467.
- Recovery governance checks — run 51802412564.

PR #626 hardens canonical UTC timestamp validation in the tenant lifecycle helper and adds regression tests. This does not establish server-side tenant authorization, trusted server clocks, runtime isolation or transactional persistence.

## 4. Parallel remediation plan

| Workstream | Next engineering focus | Acceptance evidence |
|---|---|---|
| Frontend recovery | Reconcile candidate lineage with Round20/Round23/Iteration16; replace placeholders incrementally | Provenance, route parity, build and browser E2E |
| Root build/runtime | Establish reproducible root dependency graph and server bootstrap | Clean install, typecheck, build, startup and health checks |
| Authentication | Registration, verification, recovery, MFA/passkeys, sessions | Authenticated E2E, step-up and abuse tests |
| Member experience | Profile, preferences, discovery and matching | Tenant-scoped API and consent/fairness tests |
| Introductions/Wali | Consent, delegated access, proposal/response lifecycle | Authorization matrix and durable state tests |
| Trust/safety | Verification, reports, moderation, appeals | Reviewer controls, evidence privacy, audit and escalation tests |
| Communications | Messaging, media, notifications | Access control, malware/media controls, delivery and retry tests |
| Tenant/chapter | Membership, chapters, roles, administration | Cross-tenant negative tests and database enforcement |
| MAC | Vault-backed secret handling, provider adapters and release orchestration | Write-only secret contract, rotation/revocation and staging provider tests |
| MAD | Demo data creation, masking, disable and deletion | Isolation, idempotency and deletion verification |
| Commerce | Billing, subscriptions, entitlements and webhooks | Signature validation, idempotency, ledger and reconciliation tests |
| AI/RAG | Agent permissions, tenant-isolated retrieval and human oversight | Prompt-injection/tool-permission and tenant leakage tests |
| Privacy/compliance | Data rights, retention, legal holds and transfer registry/egress | Subject-rights E2E, deletion proof and destination-level controls |
| Audit/operations | Atomic outbox, monitoring, backup/restore, rollback | Failure injection, restore drill and traceable evidence |
| Quality/accessibility | WCAG, localization, browser and security regression | Automated + manual accessibility and release evidence |

Workstreams proceed in parallel where file ownership and dependency boundaries permit. Do not layer unreconciled historical archives over main or mark contract-only tests as live-runtime acceptance.

## 5. Guardrails and release decision

- Routine reversible code, documentation, tests, branch/PR work and safe CI remediation may proceed autonomously.
- Merge only after required checks pass and the diff is reviewed against current main.
- Never expose secret values in source, docs, issues or logs. Record only secret names and safe handling procedures.
- Do not bypass checks, force-push, silently weaken security gates, or perform destructive production data actions.
- Do not deploy production until all applicable legal, security, privacy, tenant-isolation, operational and product acceptance gates are satisfied.

**Current decision: production NO-GO; continue controlled implementation and evidence collection.**
