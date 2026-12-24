# Round451 — whole AMMB ecosystem global research and live implementation audit — 23 December 2026

## Executive status

A fresh GitHub inspection on 23 December 2026 found 633 entries in the recursive canonical `main` tree (not truncated). Main was at `f5c9b557f84637cffc3a9181e5d2d237514145e8`. The branch protection API returned `protected=false`; administrator action remains necessary.

The frontend workspace is a buildable React/Vite preview and contains numerous lifecycle/policy contracts and tests. It is not evidence of a complete authenticated, persistent, production marriage-bureau runtime. The repository has selected TypeScript Mongoose models and server-side policy helpers, but no verified complete server bootstrap/API/worker graph or reproducible full-stack root dependency/build path. The frontend build workflow is passing; that must not be conflated with a backend or production build.

## Whole ecosystem global research — 18 domains

1. **Global Muslim matrimony market:** segments, marriage intent, trust, conversion, retention, bureau-led and app-led models, acquisition and pricing.
2. **Competitor landscape:** Muzz, Salams, Pure Matrimony, Nikah.com, SingleMuslim, Muslima, InshAllah, Mawada, Zauj, LoveHabibi and African/regional services. Public product descriptions are vendor claims, not independent product audits or verified market-size evidence.
3. **Uganda launch and bureau operations:** onboarding, human matchmaking, verification, Wali/family processes, staff roles, case management and community partnerships.
4. **African expansion:** Kenya, Nigeria, Ghana and South Africa; localized operations, languages, payments, privacy and cross-border processing.
5. **Diaspora expansion:** UK, EU/EEA and other international communities; localization, support and international transfer governance.
6. **Marriage governance:** member choice, consent, Wali/family participation, safeguarding and separation from civil marriage registration or claims of religious authority.
7. **Identity and account integrity:** assurance, verification, recovery, impersonation, fraud and abuse prevention.
8. **Member profiles and privacy:** data minimization, sensitive profile fields, visibility, consent and lifecycle.
9. **Discovery and matching:** eligibility, country availability, filters, saved searches, ranking safeguards and field-level privacy.
10. **Introductions:** request, accept/decline, Wali review, meeting coordination, cancellation and lifecycle.
11. **Trust and safety:** reports, blocks, moderation, evidence, appeals, escalation and safeguarding.
12. **Communications:** private messaging, media, notifications, delivery, retries, provider webhooks and abuse controls.
13. **Payments and subscriptions:** plans, invoices, entitlements, payment providers, reconciliation, refunds and PCI scope.
14. **Multi-tenant SaaS:** tenant provisioning, chapters, staff roles, tenant isolation and platform administration.
15. **Autonomous AI agent:** authenticated task context, tool allowlists, approvals, risk controls, budgets, leases, cancellation, retry, audit and human handoff.
16. **RAG and knowledge:** ingestion, tenant/member partitioning, source provenance, access, retention and deletion propagation.
17. **MAC/MAD:** provider-neutral deployment registry, secret references, environment synchronization, release approvals, provider adapters, monitoring and rollback.
18. **Accessibility, security and resilience:** WCAG 2.2 AA, localization, secure development, incident response, backup, restore and recovery.

## Regulatory and assurance baseline

- Uganda: Data Protection and Privacy Act 2019 and Regulations 2021, including Regulation 30 considerations for processing/storage outside Uganda.
- Kenya: Data Protection Act 2019 and ODPC guidance on transfers, safeguards and DPIAs.
- Nigeria: Nigeria Data Protection Act 2023 and NDPC implementation guidance.
- Ghana: Data Protection Act 2012 (Act 843).
- South Africa: POPIA, including section 72 transfer requirements.
- UK: UK GDPR and Data (Use and Access) Act 2025 transfer amendments; ICO restricted-transfer guidance.
- EU/EEA: GDPR Chapter V (Articles 44–49).
- Engineering baselines: OWASP ASVS 5.0.0, NIST SP 800-63-4, NIST AI RMF and WCAG 2.2 AA. PCI DSS applies where payment-card data scope requires it.

These are research baselines, not compliance certifications or launch clearance. Country counsel, controller/processor mapping, DPIA and transfer assessments remain necessary. Wali/verification features must not be represented as civil marriage registration or proof of religious/legal authority.

## Implementation inventory

### Verified foundations / components
- React/Vite frontend workspace and committed frontend lockfile.
- Country catalogue with 249 ISO 3166-1 alpha-2 entries and common search aliases (PR #454 merged).
- Frontend build/test, navigation and recovery-governance workflows.
- Frontend lifecycle contracts/tests for account security, profiles, discovery, introductions, Wali consent, verification, safety cases, private messaging, notifications, invoices/entitlements, chapters/events, tenants, agent lifecycle, deployment-provider plans and data rights.
- Backend foundations: tenant context/scope/query-safety helpers; Mongoose models for accounts, members, tenants, introductions, Wali relationships, verification, reports, moderation, audit, notifications and data-rights/erasure; privacy and account-abuse policy helpers.
- Cross-border transfer policy helper and assessment registry candidate (PR #452, unmerged).
- Independent data-rights reviewer/approver model and lifecycle hardening (PR #455, unmerged).

### Partial / not yet production-operational
- Authentication: complete authenticated route/middleware graph, MFA/passkey integration, session rotation and recovery.
- Profiles/discovery: persisted authenticated APIs, member privacy and cross-device preferences.
- Introductions/Wali: backend authorization, trusted identity, consent expiry/revocation propagation and transactional persistence.
- Verification/moderation: live staff authorization, evidence handling, appeals and safeguarding.
- Privacy: authenticated rights routes, reviewer/approver role authorization, transactional audit, legal holds, deletion executor and processor propagation.
- Messaging/media/notifications: secure transport, storage/scanning, provider delivery and retries.
- Payments: live provider processing and reconciliation.
- Chapters/events/services: authenticated persistent workflows.
- Autonomous agent/Telegram: durable scheduler/queue/worker, scoped tool registry, signed approvals, webhook security and live handoff.
- MAC/MAD: persistent deployment registry, server-only vault references, provider adapters, environment sync, release orchestration, health and rollback.
- Cross-border transfers: authenticated assessment service and universal outbound enforcement.
- Operations: full-stack build, browser E2E, accessibility acceptance, backup/restore and incident drills.

## Live repository PR and workflow snapshot

- PR #454 country search aliases: merged; post-merge frontend build/tests and recovery governance passed.
- PR #452 cross-border transfer assessment: open; its branch is 30 commits ahead and 5 behind current main. It has policy/model-registration tests but no authenticated route, Mongoose runtime or universal egress enforcement. Do not merge solely on source-contract checks.
- PR #455 independent data-rights reviewer/approver: open; branch is 14 commits ahead and 5 behind current main. All four latest workflows on head `4c2756dc8c336619323c2fd09ac12034c2e78f1e` passed (frontend build/tests, navigation, tenant query safety, recovery governance). It still lacks backend Mongoose compilation and MongoDB runtime acceptance.
- Recovery/draft PRs #149, #60, #59, #43 and #37 remain held for exact source identity, incomplete lineage, partial evidence or design-only scope. They must not be merged merely to clear the queue.
- Open P0/P1 issues include #1 branch protection, #6 reproducible full-stack dependencies/build, #47 requirements traceability, #54 security/concurrency reconciliation, #90 agent, #91 frontend recovery, #103 Telegram, #110 MAC, #160 historical payload recovery, #420 privacy review and #453 cross-border registry enforcement.

## New finding: Wali consent expiry

The live `hasWaliConsent` policy previously checked accepted status and granted scope but did not check the invitation's expiry. This could leave stale accepted Wali/family scopes authorized after their deadline. PR #456 adds an expiry-aware, fail-closed check and deterministic tests. Backend routes/workers must enforce the same rule with trusted server time and propagate expiry/revocation to caches, queued work and downstream processors.

## Parallel delivery tracks

1. Historical source recovery and semantic reconciliation.
2. Authenticated frontend/API integration and reproducible build.
3. Tenant isolation, privacy rights and transactional audit.
4. Introductions, Wali/family, verification, safety and moderation.
5. Messaging, media, notifications and payments.
6. Durable agent, Telegram and RAG boundaries.
7. MAC/MAD vault, provider adapters and release orchestration.
8. Cross-border transfer authorization and universal egress enforcement.
9. Accessibility, E2E, backup/restore and release assurance.

## Release decision

**Production remains NO-GO.** No module is promoted from policy contract to live operation without authenticated route, persistence, adversarial tests and end-to-end acceptance evidence. The 97-requirement register remains the traceability baseline; requirements must be individually evidenced rather than assumed complete.
