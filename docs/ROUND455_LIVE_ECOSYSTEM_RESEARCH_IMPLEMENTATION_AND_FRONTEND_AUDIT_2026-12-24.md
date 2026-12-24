# Round455 — live ecosystem research, implementation and frontend audit
**Audit date:** 24 December 2026  
**Canonical baseline:** `main` at `f8f9e1f4af93a736d0865784a272b45e5dbfddc9`  
**Scope:** live GitHub repository metadata, current frontend source, country catalogue, API transport contract, workflow definitions and open pull requests.

## Executive decision

AMMB has meaningful global research, product architecture, frontend preview, server-side policy/model foundations, security contracts and recovery governance. It is not yet a complete authenticated, persistent or production-operational marriage bureau platform.

**Production remains NO-GO. Production-certified requirements: 0/97.** The 97-requirement register and 26-workstream plan remain the traceability baseline. Passing a source-contract workflow does not establish a full-stack build, authenticated route, database behavior, browser journey or production acceptance.

## 1. Whole ecosystem global research map

The research programme covers 18 domains:

1. Global Muslim matrimony market, adult member segments, bureau-led/app-led models, trust, conversion, retention, acquisition and pricing.
2. Competitor landscape: Muzz, Salams, Pure Matrimony, Nikah.com, SingleMuslim, Muslima, InshAllah, Mawada, Zauj, LoveHabibi and African/regional bureaus. Vendor descriptions are claims, not independent market-share or safety audits.
3. Uganda launch and bureau operations: onboarding, human matchmaking, verification, Wali/family processes, staff permissions, case management, chapters and partnerships.
4. African expansion: Kenya, Nigeria, Ghana, South Africa and subsequent markets; local language, payment access, privacy and consumer protection.
5. Diaspora expansion: UK, EU/EEA and other diaspora markets; localization, support, transfers, payments and dispute handling.
6. Marriage-intent governance: adult-only access, informed choice, member consent, requested Wali/family participation, safeguarding and separation from civil marriage registration or claims of religious/legal authority.
7. Identity/account integrity: assurance, verification, recovery, impersonation, fraud, MFA, passkeys and staff accountability.
8. Profiles/privacy: minimization, sensitive fields, member-controlled visibility, correction, retention and deletion.
9. Discovery/matching: eligibility, country coverage, filters, saved preferences, explainable ranking safeguards, field-level privacy and anti-enumeration.
10. Introductions: request, accept/decline, Wali review, coordination, cancellation, expiry, consent withdrawal and audit.
11. Trust/safety: reports, blocks, moderation, evidence, appeals, escalation, safeguarding and reviewer independence.
12. Communications: private messaging, media, notifications, delivery, retries, webhooks, spam controls and retention.
13. Payments: plans, invoices, entitlements, provider adapters, reconciliation, refunds, disputes and PCI DSS scope where relevant.
14. Multi-tenant SaaS: tenant provisioning, chapters, staff roles, platform administration, isolation, quotas and audit.
15. Autonomous AI agent: authenticated task context, tool allowlists, risk classification, human approvals, budgets, leases, idempotency, cancellation, retry, audit, kill switch and handoff.
16. RAG/knowledge: source provenance, tenant/member partitioning, authorization, retention, deletion propagation, prompt-injection boundaries and retrieval evaluation.
17. MAC/MAD: deployment registry, secret references, environment sync/drift, Vercel/Namecheap/Bluehost adapters, release approvals, monitoring, rollback and demo-data lifecycle.
18. Accessibility/localization/security/resilience: WCAG 2.2 AA, responsive/mobile UX, regional languages, secure development, incident response, backup, restore, disaster recovery and release assurance.

### Regulatory and assurance baseline

- Uganda Data Protection and Privacy Act 2019 and Regulations 2021.
- Kenya Data Protection Act 2019 and ODPC guidance.
- Nigeria Data Protection Act 2023 and NDPC guidance.
- Ghana Data Protection Act 2012 (Act 843).
- South Africa POPIA, including section 72 transfer conditions.
- UK GDPR and applicable Data (Use and Access) Act 2025 amendments; ICO transfer guidance.
- EU GDPR Chapter V international-transfer requirements.
- OWASP ASVS 5.0.0, NIST SP 800-63-4, NIST AI RMF, WCAG 2.2 AA and PCI DSS where applicable.

These are planning baselines, not legal advice, compliance certification or market-entry clearance. Country-specific counsel review, controller/processor mapping, DPIAs, transfer assessments and operational evidence remain necessary.

## 2. Live implementation evidence

### Repository facts

- `main`: `f8f9e1f4af93a736d0865784a272b45e5dbfddc9`.
- Default branch: `main`; repository is public; connected account has admin/push permission.
- Branch API reports `protected=false`; required branch protection/status enforcement is disabled.
- Latest main commit is the Round454 documentation checkpoint. It did not integrate application runtime code.

### Frontend — directly inspected current source

**Present:**
- React 19 / Vite 6 preview application under `frontend/`, with its own package manifest and lockfile.
- Workspace navigation for Overview, My profile, Discover, Introductions, Wali & family, Verification, Reports, Services, Chapters, Events, Notifications, MAC, MAD, Audit trail, Platform settings, Moderation and Help.
- Responsive navigation drawer, keyboard focus handling, URL hash navigation, dark-theme toggle and role-preview selector.
- Country search/filter catalogue: 249 unique assigned ISO 3166-1 alpha-2 entries, with tests for unique codes, alphabetical output, territories, aliases and accent-insensitive search.
- Country preferences saved to `sessionStorage` only. The UI explicitly says they are preview-only and are not saved to the member profile or applied to live discovery.
- Existing frontend lifecycle/policy contract modules and dependency-free Node tests across multiple domains.

**Confirmed incomplete:**
- `frontend/src/App.tsx` explicitly labels the workspace as preview mode; tenant context is not connected.
- Overview reports Profile, Introductions, Verification and Chapter activity as “Not connected”.
- Most non-Discover module screens render a generic preview panel rather than a complete workflow.
- No authenticated account/session integration or verified live API binding is present in this app component.
- Country selection is not cross-tab, cross-device or account-persistent.
- Browser E2E, full accessibility and localization acceptance remain outstanding.

**Country catalogue finding:** the previously reported “missing countries” problem is not reproduced in the current data module: the empty search returns 249 unique entries and the test suite explicitly checks the 249-entry dataset and additional assigned ISO areas. This establishes catalogue coverage against the current assigned ISO alpha-2 list; it does not establish live member discovery or political recognition policy.

### API transport

`frontend/src/apiClient.mjs` provides a same-origin JSON transport contract with:
- path confinement to a configured API prefix;
- rejection of encoded path separators/null bytes;
- restricted methods and controlled security headers;
- CSRF token requirement for unsafe methods;
- JSON-only body validation and serialization;
- same-origin credentials, no-store cache and redirect rejection;
- idempotency-key format checks and structured API errors.

Its own module documentation states that it is transport only, not authentication/authorization. The server must derive actor/tenant from authenticated session and enforce CSRF, object-level permissions and tenant isolation. This audit did not establish that the preview App is wired to it or that a complete authenticated server route graph exists.

### Backend and data

Previously audited canonical source contains selected TypeScript/Mongoose models and helpers for accounts, members, tenants, introductions, Wali relationships, verification, reports, moderation cases/evidence/appeals, audit, notifications and data rights/erasure; tenant context/scope/query-safety foundations; privacy projection and account-abuse policy helpers; and index preflight.

Current open candidates:
- PR #452: jurisdiction-versioned cross-border transfer assessment model and policy adapter. No verified TS/Mongoose runtime, authenticated approval route, expiry worker or universal outbound enforcement.
- PR #455: independent data-rights reviewer/approver separation. Schema/lifecycle candidate only; authenticated role enforcement, MongoDB behavior, transaction/outbox, legal holds and worker controls remain open.
- PR #458: tenant-scoped Wali consent expiry model/helper. Source-contract candidate; MongoDB migration, authenticated route/worker enforcement, cache/queue invalidation and E2E remain open.

A complete authenticated backend bootstrap, route registration, worker graph, reproducible full-stack dependency install/build and live MongoDB acceptance are not established by this audit.

### Agent, communications, MAC/MAD and payments

Frontend-side contracts and selected domain models/policies exist. Durable authenticated agent orchestration, production tool registry, signed approval verification, atomic budget/lease persistence, partitioned RAG, live Telegram webhook provisioning, private messaging/media delivery, notification providers, live payment reconciliation, persistent MAC deployment registry, server-only vault references, provider adapters, environment sync, release/rollback/health checks and MAD telemetry remain unverified or planned.

## 3. Workstream status and parallel plan

The 26 workstreams are to continue in parallel where contracts are stable, with serialized integration at shared schema, authorization, migration and release boundaries:

1. Source recovery/provenance: resolve Round20/Iteration16 feature/security deltas and missing historical payloads; do not promote unverified overlays.
2. Frontend/API: complete authenticated shell, session and tenant context; connect profile/discovery/preferences only to verified server routes; add E2E and accessibility.
3. Tenant/privacy/audit: runtime tenant isolation, independent data-rights review, erasure/legal-hold/receipt execution and transactional audit/outbox.
4. Wali/introductions/safety: route/worker expiry enforcement, revocation propagation, verification, moderation, evidence, appeals and safeguarding.
5. Communications/payments: messaging/media, notifications delivery/retry/webhooks, provider reconciliation, refunds and entitlements.
6. Agent/Telegram/RAG: durable authenticated orchestrator, scoped tools, signed approvals, budgets/leases/idempotency/cancellation, kill switch and partitioned retrieval.
7. MAC/MAD/deployment: recovered MAC contract, vault-backed write-only provisioning, environment drift/sync, provider adapters, approvals, health, rollback and demo-data lifecycle.
8. Cross-border governance: counsel-reviewed country rule configuration, transfer approval workflow and universal egress decision points.
9. Release assurance: branch protection, clean install/build, browser E2E, WCAG 2.2 AA, security tests, monitoring, backup/restore and rollback rehearsal.

## 4. Immediate blockers and acceptance gates

1. Enable main branch protection/rulesets with required reviews, resolved conversations, Recovery Governance, relevant application checks and force-push/deletion restrictions.
2. Reproduce clean dependency installation and full frontend/full-stack build; do not confuse frontend package isolation with root full-stack build.
3. Recover and verify missing historical source payloads and exact patch lineage.
4. Establish authenticated API/bootstrap/worker graph and live MongoDB migration/index/tenant adversarial tests.
5. Complete privacy rights, legal holds, processor propagation, erasure executor and durable audit receipts.
6. Complete live agent/Telegram, private communications, payment provider, MAC vault and deployment adapters.
7. Complete browser E2E, WCAG/localization, monitoring, backup/restore and disaster-recovery acceptance.

## 5. Release decision

- Requirements baseline: 97.
- Delivery workstreams: 26.
- Production-certified: 0/97.
- Main branch protection: disabled.
- Production: **NO-GO**.

This is a dated, evidence-bounded snapshot. It does not claim background work between sessions or that a preview, policy helper, source-contract test or model alone is a complete module.
