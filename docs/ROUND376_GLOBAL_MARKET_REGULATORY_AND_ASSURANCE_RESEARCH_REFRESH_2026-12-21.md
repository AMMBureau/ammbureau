# Round376 — whole-ecosystem global market, regulatory and assurance research refresh

**Date:** 21 December 2026  
**Canonical repository:** https://github.com/AMMBureau/ammbureau  
**Release decision:** **PRODUCTION NO-GO**

This report refreshes the ecosystem research baseline. It is product and engineering research, not legal advice, certification or independent competitor security testing.

## 1. AMMB product scope — 15 domains

| Domain | Required capabilities and acceptance focus |
|---|---|
| Identity and account security | Adult eligibility, registration, email/phone verification, secure sessions, MFA/passkeys, recovery, appeals and account abuse controls |
| Member profile and privacy | Profile lifecycle, preferences, visibility, field-level consent, privacy settings, blocking, export, correction and deletion |
| Discovery and matching | Country/region/age/gender filters, saved searches, pagination, ranking quality, relevance explanations and consent-aware projections |
| Introductions | Interest/request, accept/decline, staff-assisted introductions, Wali review, scheduling, meeting outcomes and follow-up |
| Wali and family | Invite, relationship verification, delegated permissions, member consent, expiry, revocation and complete audit |
| Communications | Private messages, attachments/media, notification preferences, delivery retries, abuse reporting, safe contact controls and retention |
| Verification and safeguarding | Identity/eligibility checks, verification cases, reports, evidence preservation, block lists, moderation, escalation and appeals |
| Bureau and staff operations | Matchmakers, counselors, support, complaints, assignments, service-level queues, role separation and staff audit |
| Chapters and community | Mosque/chapter directories, community services, events, attendance, referrals, chapter staff and chapter financial controls |
| Membership and payments | Plans, entitlements, checkout, invoices, provider webhooks, refunds, cancellations, reconciliation, chargeback and financial audit |
| MAC deployment control plane | Secret references/vault, deployment registry, provider adapters, environment sync, release approvals, health checks, rollback and provider-independent operations |
| MAD administration | Tenant onboarding/suspension/closure, global policy, configuration, delegated administration, feature flags and operational oversight |
| Autonomous agent ecosystem | Orchestrator, specialized agents, durable runs/queues, signed approvals, sandboxed tools, budgets, memory/RAG controls, evaluations and human handoff |
| Data and infrastructure | Tenant isolation, migrations, transactional audit/outbox, retention, erasure, legal holds, backup/restore, monitoring, incident response and disaster recovery |
| Global readiness | Country launch packs, languages, currencies, time zones, accessibility, local payments, support coverage and jurisdictional compliance |

The 97-requirement register and 26 workstreams remain the controlling traceability and delivery inventories. Each requirement must map to source paths, provenance, test evidence, runtime acceptance and an accountable owner before it is accepted.

## 2. Competitor and market benchmark

The watchlist spans international and regional products:

- International: Muzz, Salams, Pure Matrimony, Nikah.com, SingleMuslim, Muslima, LoveHabibi, Zeegah, Wali Marriage, Zauj/NikahForever and InshAllah.
- Regional/African: Barakameet, MyNikahGuide, NikahNamah, Uganda Muslim Marriage Bureau and Noble Marriage Uganda.

### Current first-party listing observations

- **Muzz:** its Uganda App Store listing describes selfie verification, optional ID verification, profile/photo privacy controls, screenshot protection, Wali/chaperone participation, targeted filters, voice/video and paid membership. These are vendor disclosures, not independent evidence that controls are effective. Source: https://apps.apple.com/ug/app/muzz-where-muslims-marry/id969997496
- **Salams:** its Google Play listing describes detailed profiles, selfie verification, screenshot protection, messaging/matching and paid membership tiers. These are vendor disclosures, not an independent audit. Source: https://play.google.com/store/apps/details?id=com.minderapps.minder
- **Nikah.com and other global services:** continue to benchmark profile discovery, matrimonial intent, communication, memberships and regional reach. Validate current feature claims directly before implementation decisions.

### AMMB differentiation

AMMB should differentiate through the combined operating model rather than copy individual swipe or chat features:
1. Member-controlled privacy and consent at field and relationship level.
2. Human-assisted marriage introductions with accountable matchmaker workflows.
3. Explicit Wali/family participation and revocation.
4. Safeguarding, evidence, appeals and member response rights.
5. Mosque/chapter/community services alongside marriage workflows.
6. Multi-tenant bureau operations with transparent MAC/MAD controls.
7. A governed autonomous agent that assists members and staff without making unreviewable consequential decisions.

## 3. Jurisdictional launch research

| Market | Primary baseline to assess | Engineering implications |
|---|---|---|
| Uganda | Data Protection and Privacy Act 2019 (Chapter 97); PDPO; Data Protection and Privacy Regulations 2021 | Determine controller/processor registration, lawful basis, notices, member rights, security, breach response and cross-border transfer requirements |
| Nigeria | Nigeria Data Protection Act 2023; Nigeria Data Protection Commission (NDPC) | Assess territorial scope, lawful processing, rights, security, cross-border transfers, registration and enforcement obligations |
| Kenya | Data Protection Act 2019; ODPC; General, Registration and Complaints/Enforcement Regulations 2021 | Assess data-handler registration, DPIA needs, rights handling, breach processes and transfers |
| Ghana | Data Protection Act 2012 (Act 843); Data Protection Commission | Confirm current legal status and Gazette text; assess registration, privacy principles, rights and DPC guidance |
| South Africa | Protection of Personal Information Act (POPIA); Information Regulator | Assess responsible-party duties, special personal information, operator contracts, rights, security safeguards and cross-border transfers |
| United Kingdom | UK GDPR; Data Protection Act 2018; ICO | Assess lawful basis, special-category data, transparency, rights, DPIAs, processors and international transfers |
| EU/EEA | GDPR; EDPB guidance; applicable member-state law | Assess territorial scope, lawful basis, special-category data, DPIAs, transfers, data-subject rights and supervisory obligations |
| United States / Canada / other markets | Federal/state/provincial privacy, consumer, online safety and breach laws | Build a country/state applicability assessment before launch; do not assume one global privacy policy satisfies all regimes |

### Primary legal sources

- Uganda consolidated Data Protection and Privacy Act, Chapter 97: https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31
- Kenya ODPC legal framework, including the 2019 Act and 2021 regulations: https://www.odpc.go.ke/data-protection-laws-kenya/
- Nigeria Data Protection Act 2023, NDPC-hosted official PDF: https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
- Ghana DPC laws and regulations portal: https://dpc.gov.gh/regulation/ (the DPC notes that some legal-record statuses are under review; rely on verified official documents and the Gazette)
- EU GDPR legal framework, EDPB: https://www.edpb.europa.eu/about-edpb/legal-framework_en
- UK data-protection legislation overview: https://www.gov.uk/data-protection
- EU AI Act, Regulation (EU) 2024/1689: https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng

**Launch order:** Uganda/East Africa first, followed by separately approved Nigeria, Ghana and South Africa country packs, then UK/EU and other markets. This is a sequencing proposal, not a finding that any market is already legally cleared.

## 4. Technical and AI assurance baselines

- **OWASP ASVS 5.0.0:** current stable general web-application/service security verification baseline. Apply testable requirements to identity, sessions, authorization, APIs, validation, cryptography, files, business logic, configuration and supply chain. https://asvs.owasp.org/
- **OWASP AISVS 1.01:** latest stable release shown by the OWASP AISVS GitHub repository; 1.02 is active development. Some OWASP project pages still display 1.0, so pin the GitHub repository's stable release and record version in the assurance register. AISVS complements ASVS; it does not replace general application security. https://github.com/OWASP/AISVS
- **NIST AI RMF 1.0 and Generative AI Profile:** governance, mapping, measurement and risk treatment for AMMB's AI agents. These frameworks inform governance but do not replace executable tests. https://www.nist.gov/itl/ai-risk-management-framework
- **EU AI Act:** Regulation (EU) 2024/1689 has a risk-based framework. Its application and transitional provisions are staged; assess actual system role, intended purpose, users and market scope with counsel rather than assume every AMMB agent is high-risk or exempt.
- **WCAG 2.2 AA:** accessibility target for member, Wali, staff and administrative journeys. https://www.w3.org/TR/WCAG22/
- **PCI DSS:** scope payment-card data flows and provider responsibilities; prefer hosted/tokenized payment methods to avoid unnecessary card-data handling.

## 5. Translation into product and platform requirements

Research implies these non-optional engineering workstreams:
- Privacy by design: default-deny discovery, field-level consent, purpose limitation, data minimization, correction/export/erasure and transparent retention.
- Safeguarding by design: age/eligibility controls, abuse reporting, blocks, evidence integrity, reviewer separation, member response and appeal.
- Trustworthy matching: transparent criteria, quality measurement, bias monitoring, no use of protected traits as abuse-risk signals, and explainable staff intervention.
- AI governance: agent identity, scoped tools, tenant-bound context, approval signatures, least privilege, prompt-injection defenses, output validation, budgets, sandboxing, evaluation and incident kill-switch.
- Multi-tenant isolation: server-derived tenant identity, tenant-bound data access, cross-tenant negative tests and audit trails.
- Operational resilience: reproducible builds, deployment provenance, secrets management, rollback, backups, restore drills, observability and incident runbooks.
- Inclusive global delivery: low-bandwidth performance, localization, accessible UI, local payment methods and time-zone-aware scheduling.

## 6. Current implementation and evidence boundary

Canonical main contains a React/Vite/TypeScript frontend shell and paired frontend lifecycle/policy modules; server-side Mongoose models, tenant query/privacy helpers, agent policy contracts, MAC provider-neutral contracts, and multiple focused regression workflows.

Recent implementation evidence:
- PR #372: descriptor-based tenant aggregation/update inspection; exact-head tenant-safety 61/61 and recovery governance passed; post-merge checks passed.
- PR #374: nested update-array accessor/sparse-array rejection; exact-head and post-merge tenant-safety and recovery governance passed.

These are source-level security controls and focused CI evidence. They do not prove full authenticated runtime, payment operation, live agent execution, production deployment or legal compliance.

## 7. Remaining global readiness gates

1. Reconcile recovered Round20/Iteration16/72/73 source candidates with current main file by file.
2. Restore a reproducible dependency graph and complete frontend/backend build.
3. Complete authenticated APIs and prove tenant isolation against a disposable database.
4. Complete member, Wali, staff, moderation and MAC/MAD browser journeys.
5. Operationalize the autonomous agent with durable execution and independently verifiable controls.
6. Implement durable audit/outbox, erasure, retention, backups and recovery drills.
7. Complete payments, subscriptions, refunds, provider webhooks and reconciliation.
8. Complete localization, WCAG 2.2 AA validation, country launch packs and counsel reviews.
9. Trace all 97 requirements and 26 workstreams to accepted evidence.

**Conclusion:** global research informs the AMMB design and launch sequence; it does not establish compliance or production readiness. All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**. Production remains **NO-GO**.
