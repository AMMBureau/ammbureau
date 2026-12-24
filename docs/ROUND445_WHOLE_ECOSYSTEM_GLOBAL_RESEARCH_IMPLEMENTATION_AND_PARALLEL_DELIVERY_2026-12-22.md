# Round445 — whole-ecosystem global research, implementation and parallel delivery checkpoint

**Date:** 22 December 2026  
**Baseline:** `main` at `e64621587f384aafd6595b6449f5bbc65f06de08` (PR #450 merged)  
**Scope:** Current repository evidence and delivery planning. This is not a production-readiness declaration.

## Executive status

AMMB has a substantial preview frontend, reusable policy/data-model foundations, tenant/privacy/security contracts, recovery evidence and governance workflows. It does **not** yet have verified complete authenticated application runtime, full end-to-end frontend/backend integration, live autonomous-agent lifecycle, operational MAC/MAD deployment control plane or production acceptance.

Post-merge checks for the baseline commit completed successfully:
- Frontend build and tests: https://github.com/AMMBureau/ammbureau/actions/runs/51177006330
- Recovery governance checks: https://github.com/AMMBureau/ammbureau/actions/runs/51177006461

These checks validate the workflows they execute; they do not establish every runtime, security, privacy, deployment or user-journey acceptance gate.

## Global ecosystem research map

The whole-ecosystem research and product architecture must continuously cover:

1. Global Muslim marriage market, member segments, bureau-led and app-led operating models, trust, acquisition and retention.
2. Competitor benchmarking: Muzz, Salams, Pure Matrimony, Nikah.com, SingleMuslim, Muslima, InshAllah, Mawada, Zauj, LoveHabibi and relevant African/regional services.
3. Uganda launch operations: bureau workflows, member onboarding, verification, Wali/family workflows, regional chapters and service directories.
4. African expansion: Kenya, Nigeria, Ghana and South Africa; market entry, local operations and jurisdiction-specific compliance.
5. Diaspora operations: UK and EU/EEA member journeys, support, hosting, processor locations and cross-border data flows.
6. Marriage-intent governance: consent, Wali/family participation, safeguarding, religious boundaries and clear separation from civil marriage registration.
7. Identity and account integrity: identity assurance, verification, account recovery, impersonation and abuse prevention.
8. Discovery and matching: eligibility, privacy-aware filters, saved searches, ranking safeguards and field-level visibility.
9. Introductions: requests, accept/decline, Wali review, meeting coordination and lifecycle records.
10. Trust and safety: reports, blocks, moderation, evidence, appeals, escalation and safeguarding.
11. Communications: private messaging, media, notifications, delivery state and provider webhooks.
12. Payments: plans, invoices, entitlements, payment-provider boundaries, reconciliation, refunds and PCI scope where applicable.
13. Multi-tenant SaaS: tenant provisioning, staff roles, tenant isolation, chapters and platform administration.
14. Autonomous agent: authenticated task context, tool allowlists, approval gates, budgets, execution monitoring, escalation and human handoff.
15. RAG and knowledge: ingestion, provenance, tenant/member partitioning, retention, access controls and deletion propagation.
16. MAC/MAD control plane: provider-neutral deployment registry, secret references, environment synchronization, release approvals, rollback and monitoring.
17. Accessibility and localization: WCAG 2.2 AA, responsive/mobile usability, language support and region-specific content.
18. Security and resilience: secure identity, abuse resistance, audit integrity, backup/restore, incident response and recovery.

### Jurisdiction and standards baseline

- Uganda: Data Protection and Privacy Act 2019 and Regulations 2021; assess PDPO registration, accountability, rights, processor and transfer obligations.
- Kenya: Data Protection Act 2019 and ODPC guidance, including the 2026 cross-border transfer guidance.
- Nigeria: Nigeria Data Protection Act 2023 and NDPC guidance.
- Ghana: Data Protection Act 2012 (Act 843) and Data Protection Commission requirements.
- South Africa: POPIA, including section 72 transfer controls and special personal information.
- UK: UK GDPR, Data Protection Act 2018 and ICO guidance.
- EU/EEA: GDPR lawful basis, special-category data, DPIAs, data-subject rights, processor governance and international transfers.
- Engineering assurance references: OWASP ASVS 5.0.0, NIST SP 800-63-4, WCAG 2.2 AA and NIST AI RMF. PCI DSS applies only if AMMB enters cardholder-data scope.

Legal rules must be configured by jurisdiction and reviewed by qualified local counsel. A Wali workflow or bureau verification is not civil marriage registration or a substitute for a religious authority.

### Late-2026 cross-border research and Round444 implementation

The Round444 report records EAC regional framework development and IGAD regional discussion. These initiatives are not blanket transfer permissions; national law and documented transfer assessments remain controlling until any regional legal instrument is enacted and effective.

The merged `server/crossBorderTransferPolicy.mjs` helper fails closed on transfer scope, tenant context, recipient, purpose, categories, processors, instrument, evidence, approval validity, onward transfers, security controls, high-risk DPIA status and explicit-consent evidence. It is a policy primitive only. It is not yet a durable MAC transfer registry or universal egress enforcement. Every API, worker, AI provider, telemetry/logging path, backup, support provider and onward processor must be mapped and integrated before claiming operational enforcement.

## Implementation inventory and evidence boundary

| Domain | Implemented foundation | Remaining acceptance |
|---|---|---|
| Frontend | React/Vite preview workspace and navigation; overview, profile, discovery, introductions, Wali/family, verification, reports, services, chapters, events, notifications, MAC, MAD, audit, settings and moderation surfaces. | Complete authenticated routes, persistent API workflows, member/admin end-to-end journeys, responsive/accessibility/localization acceptance. |
| Frontend tests | Navigation and frontend build/test workflows; frontend test command includes explicit frontend and server MJS test globs. | Full production build against reproducible dependency install, browser E2E and real backend integration. |
| Backend/domain | Mongoose model definitions and reusable contracts for accounts, members, tenants, introductions, Wali, verification, safety/moderation, audit, notifications, rights requests and erasure records. | Complete server bootstrap, authenticated route graph, durable workers, MongoDB integration and runtime acceptance. |
| Tenant isolation | Tenant context/scope/query-safety foundations and model/plugin checks. | Live adversarial MongoDB tests, route/worker coverage and verified cross-tenant denial. |
| Privacy/data rights | Rights/erasure models, policy and reviewer foundations, active-request index preflight. | Authenticated rights routes, independent authorization, export/erasure executor, legal holds, processor propagation and evidence receipts. |
| Trust and safety | Risk/policy contracts and moderation/evidence/appeal model foundations. | Live case lifecycle, evidence storage integrity, reviewer permissions, enforcement, appeal and safeguarding acceptance. |
| Wali/family | Consent and relationship workflow contracts. | Complete invitation, revocation, member-controlled consent and persistent review journeys. |
| Discovery/community | Discovery, saved-search, introduction, chapter, event and service contracts. | Persisted workflows, notification delivery, moderation controls and browser acceptance. |
| Messaging/media | Private-message, media and notification contracts. | Secure live transport/storage, abuse controls, retention, delivery/retry and deletion propagation. |
| Payments | Invoice and entitlement contracts. | Provider integration, webhook verification, idempotent reconciliation, refunds and entitlement lifecycle. |
| Autonomous agent | Frontend policy and execution-lifecycle contracts/tests; policy timestamp hardening in prior merged work. | Durable server orchestrator/queue/worker, authenticated scoped tool registry, signed approvals, budgets/leases/fencing, partitioned RAG, kill switch, audit/handoff and Telegram lifecycle. |
| MAC/MAD | Provider-neutral deployment planning contract and governance documentation. | Persistent registry, server-only secret references/vault, Vercel/Namecheap/Bluehost adapters, environment sync/drift, staged release, health checks, rollback, demo-data lifecycle and telemetry. |
| Cross-border transfers | Round444 fail-closed policy helper and tests. | Counsel-reviewed jurisdiction rules, durable assessment registry, trusted persistence, all-egress integration, revocation/expiry and monitoring. |
| Recovery/governance | Archive manifests, integrity tooling, source-lineage reports, CI governance and documented release gates. | Resolve Round20/23/Iteration16 and later patch lineage; verify missing payloads; branch protection/rulesets need administrator capability. |
| Operations | CI workflows and documented operational requirements. | Full build/runtime, backup/restore rehearsal, incident response, monitoring, deployment rollback and release sign-off. |

## Recovery and open pull-request disposition

The Round20, Round23 and Iteration16 lineages contain material source differences. The documented comparison identifies 66 divergent shared paths. Historical source must be replayed against exact verified parents, with hashes and tests; no wholesale overlay is safe.

Current open draft PRs from the live audit:
- #149 — Round221 CSRF test patch has a repository-stored blob identity mismatch; retain draft until exact artifact is replaced, fetched back, hash-checked and replayed against its verified parent.
- #60 — audit-integrity lineage reconciliation; evidence only, unresolved source lineage.
- #59 — partial durable audit-intent candidate; not global audit-integrity remediation.
- #43 — two Round29 source files preserved as partial evidence; incomplete chain and missing files.
- #37 — transactional audit outbox design; design-only, not runtime implementation.

Do not merge these drafts solely to reduce backlog. Promote only after provenance, security review, exact-head checks and acceptance criteria pass.

## Parallel delivery tracks

Run these workstreams concurrently, with explicit dependencies and evidence:

1. **Source recovery and traceability:** reconcile Round20/23/Iteration16 and later security patches; recover missing Round129–131 and Round161–163 payloads; maintain 97-requirement/26-workstream mapping.
2. **Frontend and authentication:** finish route guards, auth/session lifecycle, MFA/recovery, API-backed member/admin flows, browser E2E, WCAG and localization.
3. **Tenant and privacy runtime:** complete authenticated tenant middleware, model/query coverage, data export, erasure executor, legal holds and processor propagation.
4. **Trust, safety and Wali:** implement durable reports, blocks, evidence, moderation, appeals, escalation, consent and revocation.
5. **Community lifecycle:** persist discovery, introductions, verification, messaging/media, notifications, chapters, events and services.
6. **Autonomous agent and Telegram:** durable queue/worker, scoped tools, signed approval, budgets, lease fencing, tenant-partitioned retrieval, kill switch, audit, retries/cancellation and human handoff.
7. **MAC/MAD and deployment:** deployment registry, secret references, provider adapters, environment drift, approval/release orchestration, rollback, demo data and operational telemetry.
8. **Quality and operations:** reproducible install/build, full-stack tests, tenant/security tests, browser E2E, accessibility, observability, backup/restore and incident drills.
9. **Cross-border privacy enforcement:** persist counsel-reviewed assessments, bind every outbound processor/recipient to tenant and data-flow context, enforce on all egress paths, and monitor expiry, revocation and onward transfers.

## Immediate sequencing and exit criteria

- First: establish reproducible dependency installation and canonical source lineage; do not fabricate lockfiles or promote unverified archives.
- In parallel: complete backend bootstrap/authentication and frontend API integration; tenant/privacy and trust/safety runtime; agent/MAC architecture and isolated provider adapters.
- Then: integrate all outbound transfer enforcement, payments and communication providers; run adversarial tenant, privacy, abuse and failure-injection tests.
- Release only after the full authenticated lifecycle, browser acceptance, data-rights execution, agent approval/kill-switch lifecycle, MAC release/rollback, monitoring and backup/restore rehearsal pass on a controlled deployment.

## Production decision

**NO-GO.** Passing preview/frontend and recovery-governance CI is necessary but insufficient. No production-ready claim is made for complete authenticated runtime, end-to-end tenant isolation, privacy erasure, autonomous agent, Telegram, MAC/MAD provider deployment or full ecosystem lifecycle.

Secrets, credentials, tokens and production values must remain outside source control and reports. Store only secret references and handling procedures in repository documentation.
