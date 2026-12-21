# Round367 — global ecosystem research refresh and agent lifecycle input hardening

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Base:** `main` after PR #366  
**Release decision:** **PRODUCTION NO-GO**

## 1. Whole-ecosystem research map

AMMB is a multi-tenant marriage bureau and community-services platform, not merely a swipe-based matchmaking app. The product and operational architecture spans:

1. Identity and access: adult-only registration, email/phone verification, login, MFA/passkeys, recovery, session/device management, account appeals, tenant/role/object authorization.
2. Member profile and privacy: profile creation/editing, preferences, visibility, field-level consent, notification controls, blocking, export, correction, deletion and retention.
3. Discovery and matching: country/region/age and member-selected criteria, saved searches, ranking, relevance, explainability, pagination, duplicate/scam signals and privacy-preserving analytics.
4. Introductions: requests, accept/decline, matchmaker assistance, Wali review, meeting scheduling, status history and follow-up.
5. Wali and family: invitations, relationship verification, explicit consent, limited delegated access, expiry, revocation and complete audit.
6. Communications: private messaging, attachments/media, voice/video, notification preferences, delivery, abuse reporting and evidence preservation.
7. Trust and safeguarding: identity/profile verification, reports, blocking, case triage, moderation, appeals, escalation, legal holds, evidence access and retention.
8. Bureau operations: matchmakers, counselors, staff permissions, case queues, assignment, service-level targets, support, complaints and outcomes.
9. Community: chapters, mosques, community services, events, education, local directories, chapter roles and chapter financial administration.
10. Commercial: membership plans, entitlements, subscriptions, invoices, payment authorization, refunds, cancellation, reconciliation, webhook verification and multi-currency accounting.
11. MAC: provider-neutral deployment control plane, provider capability registry, vault-backed secret references, environment synchronization, drift detection, deployment registry, approvals, release orchestration, health checks and rollback.
12. MAD: global platform administration, tenant lifecycle, policy, roles, configuration, feature flags, staff oversight and governance.
13. Autonomous intelligence: agent orchestration, planning, model/provider routing, least-privilege tools, multi-agent delegation, consented memory, authorized RAG, signed approvals, human handoff, budgets, evaluation and kill switches.
14. Data/infrastructure: tenant isolation, schemas/migrations, storage, audit/outbox, retention, erasure, backups, restore, observability, incident response and disaster recovery.
15. Global readiness: country launch packs, localization, accessibility, translation, currencies, time zones, data residency/transfer analysis, legal reviews and operational support.

Cross-cutting requirements: consent and purpose limitation; protection against coercion, harassment, impersonation, scams and account abuse; data minimization; transparent human review; accessible user journeys; tenant isolation across APIs, queues, files, search, billing, logs, exports and analytics.

## 2. Market and competitor benchmark

The comparison set includes Muzz, Salams, Pure Matrimony, Nikah.com, SingleMuslim, Muslima, LoveHabibi, Zeegah, Wali Marriage, Zauj/NikahForever, InshAllah, Barakameet, MyNikahGuide, NikahNamah, Uganda Muslim Marriage Bureau and Noble Marriage Uganda.

Current first-party marketplace descriptions for Muzz and Salams advertise combinations of selfie/ID verification, privacy controls, screenshot protection, filters, messaging, paid memberships and, for Muzz, Wali/chaperone participation. These are vendor claims and product descriptions—not independently audited evidence of control effectiveness:
- Muzz listing: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
- Salams listing: https://play.google.com/store/apps/details?id=com.minderapps.minder

**Product strategy:** compete through a trustworthy, accountable marriage-bureau lifecycle: clear member control, transparent consent, carefully scoped Wali/family participation, human-assisted introductions, safeguarding and appeals, local chapter/community services, and enforceable privacy/data rights. Do not copy sensitive or discriminatory matching filters simply because a competitor lists them. Any preference field needs purpose, consent, fairness and legal review.

The competitor list is a research watchlist, not a verified feature-by-feature scorecard. Revalidate each product's current first-party disclosures, availability by country, price, terms, privacy notices and safety process before making investment or launch decisions.

## 3. Country and regulatory research baseline

Initial operating focus is Uganda/East Africa, with expansion only after country launch packs and legal approvals.

- **Uganda:** Data Protection and Privacy Act 2019, consolidated as Chapter 97; Personal Data Protection Office (PDPO) oversight; Data Protection and Privacy Regulations 2021. The Regulations include security measures and breach-notification requirements. Legal counsel must validate registration, controller/processor duties, incident response timing, cross-border transfers and special-category processing for AMMB's actual data flows.
  - Consolidated Act: https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31
  - PDPO: https://pdpo.go.ug/
  - Regulations: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf
- **Nigeria:** Nigeria Data Protection Act 2023 and Nigeria Data Protection Commission: https://ndpc.gov.ng/
- **Kenya:** Data Protection Act 2019 and Office of the Data Protection Commissioner: https://www.odpc.go.ke/
- **Ghana:** Data Protection Act 2012 and Data Protection Commission: https://dataprotection.org.gh/
- **South Africa:** POPIA and Information Regulator: https://inforegulator.org.za/
- **United Kingdom:** UK GDPR, Data Protection Act 2018 and ICO guidance: https://ico.org.uk/
- **EU/EEA:** GDPR and European Data Protection Board guidance: https://www.edpb.europa.eu/
- **Other launch regions:** require local review of privacy, consumer protection, marriage/family, safeguarding, electronic communications, payments, tax, sanctions and cross-border transfer obligations before activation.

These references are planning baselines, not legal advice, DPIAs, registrations, regulator approvals or proof of compliance.

## 4. Security, AI and accessibility assurance — refreshed

- **OWASP ASVS 5.0.0** remains the general web-application and service security verification baseline. Use its testable requirements for identity, sessions, authorization, input/output handling, APIs, cryptography, files, business logic, configuration and supply chain. https://asvs.owasp.org/ (stable 5.0.0, published 30 May 2025).
- **OWASP AISVS 1.01** is now the latest stable AI security verification release found in the current OWASP repository; 1.02 is in development. This supersedes the earlier Round357/Round359 references to AISVS 1.0 as latest stable. AISVS covers AI-specific data, models, retrieval, agents, tools, MCP and runtime security; pair it with ASVS rather than treating it as a replacement. https://github.com/OWASP/AISVS and https://github.com/OWASP/AISVS/releases
- **NIST AI RMF 1.0** remains the published voluntary AI risk-management framework and is being revised. NIST's site now reports a draft **Super Intelligence Risk Management Framework 2.0** released 9 December 2026, with public comments requested by 8 February 2027. Treat this as a draft development signal—not a final standard and not an automatic replacement for the AI RMF 1.0 baseline. The Generative AI Profile NIST-AI-600-1 remains a useful companion reference. https://www.nist.gov/itl/ai-risk-management-framework
- **W3C WCAG 2.2** is the current accessibility target baseline; W3C Recommendation published 12 December 2024. Target AA conformance with automated checks plus manual assistive-technology and user testing. https://www.w3.org/TR/WCAG22/
- **Payments:** minimize card-data exposure through hosted/tokenized provider flows, provider-side controls and documented PCI DSS scope; independently validate the chosen provider and acquiring arrangements. https://www.pcisecuritystandards.org/

## 5. Current canonical implementation snapshot

The repository contains a React 19/Vite/TypeScript frontend preview workspace, route/navigation shell, country catalogue, selected privacy/tenant/security helpers, Mongoose domain models and 28 frontend lifecycle/policy modules with paired tests as recorded in prior audit reports. It also contains focused CI workflows for frontend build/tests, navigation, tenant-query safety, account-abuse policy and recovery governance.

This does not establish a complete integrated application. The preview shell is not an authenticated product; role selection is not authorization; browser-local discovery preferences are not live discovery. The reviewed tree does not establish a complete authenticated API bootstrap, durable service runtime or live MongoDB-backed deployment.

## 6. New implementation — PR #366

PR [#366](https://github.com/AMMBureau/ammbureau/pull/366) merged at `d32b7de9d84dbe94180ec5b04043260506b64c48`.

Changed:
- `frontend/src/agentExecutionLifecycle.mjs`
- `frontend/src/agentExecutionLifecycle.test.mjs`

The agent execution state-machine contract now rejects non-plain objects, custom prototypes and accessor-backed own properties for run requests, actors, contexts, persisted runs and transition commands. Persisted approval and worker-lease records receive the same checks. This prevents inherited authority/decision values and getter side effects from influencing state transitions.

Regression coverage includes inherited actor/context/command values, accessor-backed inputs, and malformed nested approval/lease records.

Exact final PR-head workflows passed:
- Frontend build and contract tests: https://github.com/AMMBureau/ammbureau/actions/runs/50786353611
- Frontend navigation tests: https://github.com/AMMBureau/ammbureau/actions/runs/50786353629
- Recovery governance: https://github.com/AMMBureau/ammbureau/actions/runs/50786353757

Post-merge checks for `d32b7de9d84dbe94180ec5b04043260506b64c48` were queued when this report was prepared; verify their completion separately.

**Scope boundary:** this is still a pure lifecycle state-machine contract. It does not implement a durable queue, trusted worker identity, cryptographic approval verification, atomic budget reservation, sandboxing, tool execution, transactional persistence or a live agent service. Those remain required before agent operationalisation.

## 7. Source recovery — updated evidence distinction

The Library search found a Round68 verification summary based on a Round67 candidate ZIP, but did not locate the exact 322-file Round68 archive with the previously recorded SHA-256 `6c8f5c590530de712af8a65976239d2bee12c3a19946a701eb2e8a0961774ad4`.

The preserved 85-archive manifest includes an item named `AMMBureau_latest_no_omission_audit_remediation.zip` with a different checksum (`afefadc8106f86a062c9f51cc7fc0dcdb71ee339c024fb593f8c216131b9f511`) and 133 entries. It is **not** the expected Round68 322-file archive and must not be substituted for it.

The Library also surfaces a Round20 archive manifest entry (`AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip`, SHA-256 `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`, 244 entries) and an Iteration16 recovery archive entry (`AMMBureau_iteration16_recovery_2026-11-29.zip`, SHA-256 `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`, 176 entries). Manifest presence is not byte-level access, checksum re-verification or semantic reconciliation. Exact archive bytes and lineage still need to be materialized and checked before source integration.

The archive reconciliation inventory previously reported 85 distinct archives, 10,931 file entries, 376 normalized paths and 143 divergent path contents. This is why blind archive overlays remain prohibited.

## 8. Parallel remaining work and acceptance

### P0 — recovery and integration
- Reconcile Round20, Round23 and Iteration16 with per-file provenance and exact hashes.
- Recover and verify Round68 exact bytes; resolve Round72–76, Round129–131 and Round161–163 source lineage.
- Build an isolated canonical candidate and compare it against current main without replacing verified security fixes.

### P0 — product and runtime
- Complete frontend member, Wali/family, matchmaker, support, moderation, MAC and MAD journeys.
- Build authenticated API bootstrap, sessions/MFA, server-derived tenant context, object authorization, persistence, migrations and rate limits.
- Integrate profile, discovery, introductions, messaging, verification, moderation, notifications, chapters, payments and data rights end to end.
- Complete clean dependency installation, whole-project build, backend build, browser E2E and accessibility testing.

### P0 — agent and privacy
- Durable queue/run persistence, atomic lease fencing, retries/cancellation/idempotency, signed approvals, sandbox, secret isolation, atomic budgets and human handoff.
- Tenant/user-bound memory and RAG, citations, data-rights propagation, model/tool evaluation and adversarial tests.
- Transactional audit/outbox, evidence access logs, legal holds, actual erasure execution, retention scheduler and backup/processor propagation.

### P1 — MAC/MAD, commerce and global operations
- Vault-backed secret references, provider registry/adapters, environment sync, drift detection, deployment registry, approvals, health checks and rollback.
- Tenant administration, chapter/community services, subscriptions, payments, refunds, reconciliation and webhooks.
- Country launch packs, translations, currencies, time zones, accessibility and legal/safeguarding acceptance.

## 9. Release decision

All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**. The 26 workstreams are not production-accepted. Production remains **NO-GO** until complete source integration, reproducible builds, authenticated tenant-safe runtime, end-to-end journeys, autonomous-agent safeguards, MAC/MAD deployment operations, privacy/erasure, payments, safeguarding, backup/restore, accessibility and country-specific legal reviews are accepted with evidence.

Never commit secrets, production connection strings or private member data. Never treat candidate archive test results as live runtime proof.
