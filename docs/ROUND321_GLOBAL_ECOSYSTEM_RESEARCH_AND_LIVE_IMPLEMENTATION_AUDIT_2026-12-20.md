# Round321 — Global Ecosystem Research and Live Implementation Audit

**Date:** 20 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Canonical branch:** `main`  
**Release decision:** **NO-GO** — selected lifecycle contracts and frontend workspace CI do not establish a complete authenticated production service.

## Executive summary

This report refreshes Round315 against the current live repository and primary-source research. It records the implementation boundary, not a feature wish list.

The repository has progressed since the earlier audit. Verified merged work now includes member profile lifecycle (#265), discovery eligibility (#266), saved-search lifecycle (#273), member blocking (#271), notification preferences (#272), invoice reconciliation (#259), verification/appeals (#251), support (#244), membership entitlements (#245), chapter events (#246), private messaging/media (#248), chapter registration hardening (#249), Wali/family consent (#239/#241), notification outbox lifecycle (#240), tenant lifecycle/offboarding (#242), introductions/privacy (#233), MAC provider-neutral deployment planning (#234), safety cases/appeals (#235), and autonomous-agent policy/run-lifecycle contracts (#236/#237).

Agent execution was extended by PR #253; PR #281 rejects expired leases for failure transitions, and PR #283 rejects malformed/missing expiry values for both completion and failure. PR-head and post-merge frontend/recovery checks passed. The agent remains a state-machine foundation, not a live authenticated multi-dimensional autonomous agent.

For #265, #266, #271, #272 and #273, the inspected PR-head frontend/navigation/recovery checks passed. Post-merge frontend build/test and recovery-governance checks were verified for #265, #266, #271, #272 and #273. For #259, PR-head checks and post-merge frontend build/test plus recovery governance passed. The contracts remain deliberately separate from live service claims.

The complete recovered application source is not integrated as one coherent root application. The repository still requires historical source reconciliation, complete root build/API bootstrap, authenticated MongoDB-backed workflows, production agent runtime, operational MAC/MAD and authenticated staging acceptance. Production remains NO-GO.

## 1. Whole ecosystem product architecture

AMMB is a multi-tenant marriage and community operations platform. Its product architecture comprises:

1. **Member experience:** registration, email verification, authentication, MFA, profiles, consent, privacy settings, member dashboard, discovery, saved searches, introductions, communications and account lifecycle.
2. **Marriage and family workflows:** Wali/family invitations, scoped delegation, consent, review, meeting coordination, revocation and expiry.
3. **Trust, safety and verification:** identity review, evidence references, blocking, reports, moderation, safety holds, appeals, escalation, retention and deletion.
4. **Community and bureau operations:** tenants, chapters, staff roles, member support, events, attendance, membership entitlements, subscriptions, billing and reporting.
5. **Communication infrastructure:** notification preferences, transactional outbox, email/SMS/push/in-app adapters, messaging, media custody and delivery status.
6. **MAC/MAD control plane:** tenant and environment configuration, secret-vault integration, provider registry, deployment adapters, release approvals, environment synchronization, audit and rollback.
7. **Autonomous intelligence:** user/staff assistance, task orchestration, approved tool registry, memory policy, execution budgets, human approvals, audit, monitoring, recovery and kill switch.
8. **Platform foundation:** API, workers, database, migrations, tenant isolation, authentication/authorization, audit, privacy, observability, backups and disaster recovery.
9. **Global operations:** country availability, language and Arabic RTL, currency/timezone, jurisdiction-specific policy, local bureau/chapter configuration and provider coverage.

### Architectural boundaries

- Tenant identity and permissions must come from trusted server-side authentication, never from browser-supplied tenant/member/role flags.
- Every cross-tenant capability must be an explicit, reviewed policy with auditable purpose and data minimisation.
- Consent must be versioned, purpose-specific, revocable and checked at the point of use; revocation races must be tested.
- High-impact decisions about identity, safety, eligibility, moderation or marriage must not be delegated to an autonomous agent without meaningful human review and appeal.
- Secrets belong in a vault/MAC integration, not source code, issues, logs, examples or research reports.
- Pure lifecycle helpers are domain contracts. They are not authenticated APIs, durable transactions, provider integrations or complete user journeys.

## 2. Global product and competitor research

The market includes global Muslim marriage apps, regional matchmaking services, family-assisted products and community-run marriage bureaux.

### Research set

- **Muzz:** international Muslim marriage positioning; verification, privacy controls, Wali/chaperone participation and communications are useful benchmark areas. Treat vendor feature descriptions as claims to validate, not independent outcome evidence. https://muzzdating.com/
- **NikahForever:** marriage-first discovery, verification, privacy, blocking/reporting and family-managed profiles are useful benchmark areas. https://www.nikahforever.com/
- **Zauj:** family-managed proposals and optional Wali participation provide a relevant family-workflow comparison. https://www.getzauj.com/
- **Nikah.com:** established matrimonial service; its public privacy page describes profile/contact-information handling. https://nikah.com/help/privacy
- **Salams, Muslima, InshAllah, AlKhattaba, Mawada, SingleMuslim and Pure Matrimony:** retain as product/market watchlist for country coverage, pricing, verification, communication and moderation comparisons.
- **AMMB's named regional research set:** Barakameet, MyNikahGuide, LoveHabibi, NikahNamah, Uganda Muslim Marriage Bureau and Noble Marriage (Uganda). Validate current operator, service availability, feature details and pricing directly before using them as benchmark facts.

### Differentiation opportunity

AMMB should combine marriage-intent-first journeys with consent-based Wali/family participation, human bureau/chapter support, accountable introductions, privacy-preserving verification, transparent moderation/appeals, tenant-isolated community operations and optional membership commerce. Avoid a swipe-first clone and avoid inferring religion, ethnicity, health, sexuality or other sensitive attributes to rank or qualify people.

### Capability benchmark translated to product requirements

| Market capability | AMMB requirement |
|---|---|
| Identity/selfie verification | Manual review lifecycle first; vendor adapters only after privacy/security review |
| Photo/contact privacy | Field/media-level visibility, scoped reveal and explicit permission |
| Wali/chaperone | Scoped invitation, subject consent, expiry and revocation |
| Compatibility/discovery | Explainable member-controlled filters; exclude unapproved sensitive dimensions |
| Messaging/media | Secure participant-scoped access, reporting, retention and abuse controls |
| Family-managed proposals | Delegated actions with subject authority and revocation |
| Human matchmaker/bureau | Chapter and case management with confidentiality boundaries |
| Events/community | Chapter event, registration, capacity, waitlist and attendance lifecycle |
| Paid memberships | Provider-verified entitlements, clear renewal/currency/refund disclosures |
| Safety operations | Reports, blocks, moderation, appeal, evidence custody and auditable outcomes |

## 3. Global privacy and legal research baseline

This section is an engineering planning baseline, not legal advice. Applicability depends on AMMB's entity structure, establishment, target markets, user locations, purposes, data flows and provider roles. Obtain local legal review before operating in each jurisdiction.

### European Union / EEA

- GDPR territorial scope can apply to an organisation outside the EU if it offers services to people in the EU or monitors their behaviour in the EU.
- Religious/philosophical beliefs are special-category personal data under GDPR Article 9. Marriage/family context, identity evidence, biometrics, health or sexual-life data may create additional special-category or high-risk processing issues depending on what is collected and why.
- Engineering consequences: map lawful basis and Article 9 condition separately; conduct DPIA screening; minimise collection; define retention; support rights requests; secure processors; record international transfers; implement breach response and access controls.
- Sources: GDPR Article 3 and Article 9, https://eur-lex.europa.eu/eli/reg/2016/679/oj ; European Commission GDPR application, https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/application-gdpr_en ; special categories, https://commission.europa.eu/law/law-topic/data-protection/information-individuals_en

### African jurisdiction examples

- **Uganda:** Data Protection and Privacy Act 2019 (Cap. 97) establishes the Personal Data Protection Office and regulates collection, use, disclosure and processing. Verify registration, controller/processor, security and cross-border transfer obligations with the current regulator and counsel. https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31
- **Nigeria:** Nigeria Data Protection Act 2023 establishes processing duties and cross-border transfer conditions. Build transfer assessment, safeguards, processor records and breach workflows into the country launch checklist. https://cert.gov.ng/ngcert/resources/Nigeria_Data_Protection_Act_2023.pdf
- **Ghana:** Data Protection Act 2012 (Act 843) and the Data Protection Commission's registration/oversight processes are relevant; the Commission's current portal describes controller/processor registration and compliance functions. Verify the legal status of any proposed amendments and applicable registration before launch. https://dpc.gov.gh/ ; https://dpc.gov.gh/regulation/instruments/act-843/
- **South Africa:** POPIA regulates responsible parties and lawful processing conditions; the Information Regulator describes the responsible-party obligations and special personal information framework. https://inforegulator.org.za/popia/
- **Kenya:** Data Protection Act 2019 and General Regulations govern processing and international transfers. The ODPC published 2026 cross-border transfer guidance explaining safeguards and transfer mechanisms; use the current guidance rather than relying only on older summaries. https://www.odpc.go.ke/ ; https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf

This is an illustrative set, not a complete African country register. Before opening a country, add the current statute/amendments, regulator, registration thresholds, lawful basis, sensitive-data rules, transfer mechanism, breach notification, retention, representative and local consumer/platform requirements to the jurisdiction matrix. Legal review must confirm the current position.

### Minimum jurisdiction launch matrix

For every launch country, record: legal entity/establishment; target user group; controller/processor roles; data categories; purpose and lawful basis; special-category condition; registration/representative obligations; DPIA; data residency/transfer mechanism; subprocessors; rights handling; retention/erasure; incident notification; local consumer/payment rules; child/minor exclusion or protection; and local escalation contact.

## 4. Security, accessibility and AI governance standards

- **OWASP ASVS 5.0.0:** testable web/API security control baseline. https://asvs.owasp.org/
- **OWASP API Security Top 10:** object-level/function-level authorization, authentication, property-level authorization, resource consumption and sensitive business-flow abuse. https://owasp.org/API-Security/
- **OWASP MASVS / MASTG:** use if AMMB ships native mobile apps or a mobile wrapper; covers secure storage, cryptography, authentication, network communication, platform interaction, code quality, resilience and privacy. https://mas.owasp.org/MASVS/
- **W3C WCAG 2.2:** target WCAG 2.2 AA across responsive layouts, keyboard/focus, accessible authentication, error handling, contrast and assistive technology. https://www.w3.org/TR/WCAG22/
- **NIST AI RMF 1.0 and Generative AI Profile:** governance, mapping, measurement, management, human oversight, testing, monitoring and incident response. https://www.nist.gov/itl/ai-risk-management-framework ; https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf

### AMMB security acceptance

1. Server-side tenant scoping for every read/write and every asynchronous job.
2. Object- and function-level authorization with negative cross-tenant tests.
3. Step-up authentication for privileged, financial, evidence and destructive actions.
4. Secure session lifecycle, MFA/recovery, CSRF, CSP, rate limits and proxy trust.
5. Webhook signature verification over raw request bytes, provider/account binding, replay defense and durable idempotency.
6. Transactional audit/outbox or fail-closed writes for security-sensitive changes.
7. Encrypted evidence/media storage, least-privilege access, malware/content controls and retention/deletion.
8. Abuse controls for scraping, enumeration, impersonation, stalking, coercive delegated access and unsafe contact disclosure.
9. Backup/restore, key rotation, incident response, monitoring and tested rollback.
10. Independent security review and authenticated browser/API acceptance before release.

### Autonomous agent acceptance

The agent must have authenticated user/staff identity, explicit tenant scope, least-privilege tool registry, allowlisted actions, risk tiers, human approval for high-impact actions, bounded budgets, idempotency, durable execution state, retry/dead-letter handling, immutable audit lineage, prompt-injection-resistant tool boundaries, monitoring, emergency stop and recovery. The agent may assist; it must not autonomously decide identity verification, member eligibility, safety enforcement, legal outcomes or marriage suitability.

## 5. Current implementation inventory — canonical main

### Verified merged domain contracts

| Area | Verified implementation | Remaining runtime boundary |
|---|---|---|
| Member profile | #265: allowlisted edits, review, visibility, pause/archive/hide | Authenticated CRUD, durable profile/media, consent transactions |
| Discovery | #266: tenant/consent/age/country/block/safety eligibility | Trusted server facts, database filtering, ranking, browser journey |
| Saved searches | #273: private versioned lifecycle, consent/quota/filter validation | Persistence, scheduled alerts, query execution, quota concurrency |
| Member blocking | #271: create/revoke, ownership, bilateral check | Enforce in every query, message, media and notification path |
| Notification preferences | #272: category/channel settings and essential-channel safeguard | Durable outbox, provider delivery, quiet hours, receipts, suppression |
| Billing | #259: invoice, payment/refund/dispute/overdue domain reconciliation | Provider adapters, verified webhook, financial persistence/accounting |
| Verification | #251: reviewer assignment, evidence references, resubmission, appeals, expiry | Encrypted evidence custody, vendor integration, authenticated queues |
| Support | #244: support-case lifecycle | Authenticated service, assignment, SLA and notification integration |
| Membership | #245: entitlement lifecycle | Payment provider, renewals, cancellations, entitlement enforcement |
| Chapters/events | #246/#249: event/registration and closure hardening | Full chapter service, attendance, capacity concurrency and live journeys |
| Messaging/media | #248: lifecycle contract | Authenticated messaging, secure media, delivery and abuse controls |
| Wali/family | #239/#241: consent and scope/expiry contracts | Authenticated invitation, delegation and complete family journey |
| Notification outbox | #240: lifecycle contract | Durable transactional outbox and workers |
| Tenant lifecycle | #242: lifecycle/offboarding contract | Production migrations, data export/erasure and tenant runtime |
| Introductions/privacy | #233: lifecycle contract | Authenticated matching/acceptance and privacy enforcement |
| MAC deployment | #234: provider-neutral planning | Vault, provider adapters, live deployment registry and orchestration |
| Safety/appeals | #235: case/appeal contracts | Full moderation runtime, evidence custody and independent review |
| Agent | #236/#237 policy and separation of duties; #253 execution-run lifecycle; #281/#283 lease expiry and malformed-expiry hardening | Authenticated orchestrator, signed approvals, durable queue/leases, sandboxed tools, atomic budgets, monitoring and kill switch |

PR-head and post-merge CI evidence is recorded in the corresponding delivery reports and GitHub workflow runs. The test scope is the isolated frontend workspace, pure lifecycle helpers and selected governance/tenant/privacy contracts. It does not certify full application operation.

### Preview and foundation status

- A React/Vite/TypeScript frontend preview workspace and its focused CI exist.
- Responsive navigation, selected auth/profile/discovery/moderation/chapter/events surfaces and accessibility contracts exist in the preview.
- A 249-entry country/territory catalogue and discovery search/selection preview exist.
- Selected tenant-scoped models, privacy projections, query guards and concurrency/index preflight helpers exist.
- These do not prove the full recovered product frontend, integrated root package graph, API bootstrap/routes/workers, live MongoDB transactions or authenticated end-to-end member journey.
- No application feature is certified fully operational in production. No claim of 97/97 production acceptance is made.

## 6. Recovery, build and deployment blockers

1. Reconcile recovered Round20, Round23 and Iteration16 source with all later security/privacy changes; never wholesale-overlay stale candidates.
2. Exact historical payloads remain recovery targets: Round68, Round72–76, Round129–131 and Round161–163. Documentation, manifests and branch names are not substitutes for source archive bytes.
3. Resolve Round221 CSRF patch identity mismatch and preserve the original source/test lineage.
4. Restore the authentic root dependency manifest and lockfile, full application entry point, API bootstrap, routes, services, workers and migrations.
5. Reproduce clean dependency installation and full root build; distinguish preview-only build from whole-project build.
6. Verify authenticated MongoDB/API runtime, tenant isolation, transactional audit/outbox, erasure and backup/restore.
7. Complete MAC/MAD vault, provider adapters, environment synchronization, deployment registry, release approval and rollback.
8. Complete autonomous agent lifecycle and provider integrations under human approval and audit.
9. Enable required branch protection and required checks on `main`; repository administrator settings are required.
10. Complete authenticated staging browser E2E, security review, accessibility/localisation and country legal acceptance.

## 7. Parallel delivery plan

| Workstream | Parallel deliverable | Required dependency/acceptance |
|---|---|---|
| Source recovery | Hash-verified archive intake and sequential patch replay | Provenance, parent hashes, no unexplained source loss |
| Frontend | Complete route/component integration and accessibility | Authentic source lineage, real API contracts |
| Backend | Auth, profile, discovery, introductions, Wali, messaging, verification | Trusted tenant context, database transactions |
| Trust/safety | Blocks, reports, moderation, evidence, appeals, erasure | Enforced on every data and delivery path |
| Commerce | Entitlements, invoice, refunds, webhook inbox, accounting | Provider verification, idempotency, durable ledger |
| Community | Tenants, chapters, events, support, staff operations | Role/tenant policies and audit |
| Communications | Notification preferences, outbox, messaging/media | Transactional dispatch, opt-out and safety suppression |
| MAC/MAD | Vault, provider adapters, deployments, config sync | No plaintext secrets; approval and rollback |
| Autonomous agent | Orchestrator, tools, approvals, task persistence | Policy sandbox, human oversight, audit and kill switch |
| Global readiness | Jurisdiction matrix, localisation, WCAG, security | Legal sign-off, staging evidence, operational runbooks |

Workstreams may proceed concurrently only with versioned interfaces and shared tenant/auth/audit/consent boundaries. Avoid duplicate competing implementations. Rebase and rerun checks before merging. Merge only non-draft, reviewed, mergeable PRs with all required checks passing; preserve provenance-held recovery drafts.

## 8. Required repository tracking

Continue using and updating these canonical issues:
- #1 branch protection and main governance
- #6 reproducible installation and integrated build
- #30 Round72–76 exact patch replay
- #32 transactional audit/outbox
- #47 traceability for all 97 original requirements
- #54 Iteration16 concurrency/security reconciliation
- #90 autonomous AI agent
- #91 complete frontend
- #103 Telegram integration
- #110 MAC provider-independent deployment control plane
- #160 historical source archive recovery
- #3/#4 MAC demo lifecycle and fail-closed cleanup

The 97-requirement register remains the traceability baseline. Each requirement must link to source, test, runtime evidence, security/privacy review and acceptance status; a source mapping alone is not acceptance.

## 9. Production release gate

Production remains **NO-GO** until all of the following are evidenced:
- Complete application source is provenance-reconciled and integrated into main.
- Clean reproducible root install, typecheck, build and test suites pass.
- Authenticated API, workers and database are operational with tenant isolation.
- Complete member, Wali, staff, safety, finance and admin journeys pass staging E2E.
- Security, privacy, evidence retention/erasure, accessibility and jurisdiction checks pass.
- External payment, messaging, identity and deployment providers are verified.
- Backup/restore, monitoring, incident response and rollback are tested.
- Autonomous agent permissions, approvals, audit and emergency stop are demonstrated.
- Main branch protection and release approvals are enforced.

**No secrets, production credentials or member personal data belong in this report or GitHub source.**
