# Round326 — whole ecosystem global research and live implementation audit

**Audit date:** 20 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Default branch:** `main`  
**Release decision:** **NO-GO**

## 1. Executive summary

This report refreshes the global ecosystem research and implementation inventory against the live canonical repository after Round325 account-security/MFA delivery and Round324 agent-worker lease renewal.

Verified new milestones:
- PR #288 / Round324 merged: a worker can renew only its own matching, valid, unexpired lease and only to a strictly later expiry. Atomic distributed renewal and fencing remain runtime work.
- PR #289 / Round325 merged: sessionVersion-based revocation, ten-minute step-up freshness, MFA enrollment/recovery-code lifecycle, alternate-factor MFA disable and password-change session invalidation. TOTP/passkey cryptography, KMS, JWT/session middleware and live authenticated routes remain outstanding.
- PR #291 / Round325 documentation refresh merged at `a54304ea8d4f319616f350896e2710d386b35051` after its recovery-governance PR check passed. The post-merge recovery-governance run was queued when inspected; its final result must be checked before claiming post-merge success.

The canonical repository is active and contains selected domain contracts, a frontend preview workspace, tenant/privacy foundations and recovery/governance CI. It is not a complete integrated product application. The preview build and pure lifecycle tests do not establish production operation.

## 2. Whole ecosystem scope

AMMB is a global, multi-tenant marriage and community operations ecosystem with these integrated domains:

1. **Member experience:** public pages, registration, email verification, login, password reset, MFA, profile creation/editing, consent, privacy settings, dashboard, discovery, saved searches and account lifecycle.
2. **Marriage journey:** marriage intent, preferences, explainable discovery, mutual interest, introductions, acceptance/decline, meeting coordination and outcome recording.
3. **Wali and family:** invitations, identity/scope checks, member consent, delegated review, communication boundaries, expiry, revocation and audit.
4. **Trust, safety and verification:** identity review, evidence custody, blocking, reports, moderation, safety holds, appeals, escalation, retention and deletion.
5. **Communication:** private messaging, media, notification preferences, transactional outbox, email/SMS/push/in-app providers, delivery receipts and abuse controls.
6. **Bureau/community operations:** tenant lifecycle, chapters, staff and role administration, support, events, attendance, membership entitlements, subscriptions, invoicing, refunds and reporting.
7. **MAC/MAD control plane:** provider catalogue, environment configuration, secret-vault integration, deployment registry, provider adapters, dry-run planning, approvals, release orchestration, environment synchronization, audit, backup and rollback.
8. **Autonomous intelligence:** shared assistant across web/admin/Telegram, authenticated identity, tenant scope, task orchestration, approved tool registry, memory policy, risk tiers, signed human approvals, execution budgets, durable state, retry/recovery, audit, monitoring and kill switch.
9. **Platform foundation:** API/bootstrap, workers, database, migrations, authorization, tenant isolation, consent, audit/outbox, observability, security monitoring, backups and disaster recovery.
10. **Global operations:** country catalogue, jurisdiction-specific policy, languages, Arabic RTL, local currencies/timezones, local bureau/chapter configuration, provider coverage and country launch gates.

## 3. Global product and competitor research

### Product landscape and research set

Public vendor claims are not independent performance evidence. Revalidate availability, features, terms and pricing directly before making product or market claims.

- **Muzz** — international Muslim marriage positioning; public product materials describe privacy controls, identity verification, family/chaperone participation, 190+ country coverage and multiple languages. Benchmark profile privacy, verified identity, Wali/chaperone participation, communications and safety support. https://muzzdating.com/
- **NikahForever** — benchmark marriage-first discovery, verification, privacy, blocking/reporting and family-managed profiles. https://www.nikahforever.com/
- **Zauj** — benchmark family-assisted proposals and optional Wali participation. https://www.getzauj.com/
- **Nikah.com** — established matrimonial marketplace; benchmark profile/contact-information privacy and member journey. https://nikah.com/
- **Salams, Muslima, InshAllah, AlKhattaba, Mawada, SingleMuslim and Pure Matrimony** — continuing watchlist for positioning, country reach, verification, privacy, communication, moderation and pricing.
- **AMMB's previously identified regional set:** Barakameet, MyNikahGuide, LoveHabibi, NikahNamah, Uganda Muslim Marriage Bureau and Noble Marriage (Uganda). Validate current operator, service status, feature details and prices directly; do not infer capabilities from brand names.

### AMMB differentiation

Build a trusted marriage-bureau ecosystem rather than a swipe-first clone:
- marriage-intent-first member journeys;
- member-controlled privacy and explicit, revocable Wali/family delegation;
- human bureau/chapter involvement and accountable case handling;
- transparent verification, blocking, moderation and independent appeals;
- safe, consent-scoped communications;
- multi-tenant governance and provider-independent administration;
- optional memberships and community operations with transparent commercial terms.

Do not infer religion, ethnicity, health, sexuality or other sensitive characteristics for opaque ranking, eligibility or ad targeting. Any compatibility dimensions must be transparent, member-controlled, purpose-limited and legally reviewed.

## 4. Global legal and privacy research baseline

This is an engineering planning baseline, not legal advice. Applicability depends on entity establishment, target markets, member location, processing purpose, controller/processor roles and actual data flows. Local counsel must validate every country launch.

### European Union / EEA and United Kingdom

- GDPR territorial scope can apply to non-EU organisations offering services to people in the EU or monitoring their behaviour there. Official text: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- Religious or philosophical beliefs are special-category personal data under GDPR Article 9. Depending on actual collection and use, biometric identification, health, sexual-life and other data may create additional special-category requirements.
- Identify an Article 6 lawful basis and a separate Article 9 condition where applicable. Do not assume consent is automatically the only or always valid basis.
- Engineering requirements: data inventory, purpose limitation, minimisation, explicit consent where relied upon, privacy notices, DPIA screening, processor contracts, data-subject rights, retention/erasure, incident response and international-transfer controls.
- Official European Commission explainers: https://commission.europa.eu/law/law-topic/data-protection/information-individuals_en and https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/legal-grounds-processing-data_en
- UK GDPR and Data Protection Act 2018 must be separately considered for UK users and operations; verify current ICO guidance and transfer rules before launch.

### African jurisdiction examples

- **Uganda:** Data Protection and Privacy Act 2019; verify PDPO registration, controller/processor obligations, security, rights and cross-border transfer requirements. Official regulator: https://www.pdpo.go.ug/ ; legislation: https://ulii.org/
- **Nigeria:** Nigeria Data Protection Act 2023; verify NDPC guidance, registration/compliance thresholds, data-subject rights, breach response and transfer mechanisms. https://ndpc.gov.ng/ ; Act/guidance: https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf
- **Ghana:** Data Protection Act 2012 (Act 843), Data Protection Commission registration and current guidance. https://dpc.gov.gh/
- **South Africa:** Protection of Personal Information Act (POPIA), Information Regulator guidance, special personal information, operator arrangements and cross-border transfers. https://inforegulator.org.za/popia/
- **Kenya:** Data Protection Act 2019 and ODPC guidance. ODPC's 2026 cross-border transfer notes address safeguards, transfer mechanisms and notification/supervisory requirements. https://www.odpc.go.ke/ ; 2026 guidance: https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf

This is not a complete Africa-wide legal register. Before activating any additional country, record its current law and amendments, regulator, controller/processor registration thresholds, lawful basis, special-category rules, representative requirements, cross-border mechanism, breach notification, retention, local consumer/payment requirements and operational escalation contacts. Recheck all current law and regulator guidance at launch.

### Required country launch matrix

For every country, maintain: entity/establishment; target user group; controller/processor roles; data categories; purpose and lawful basis; special-category condition; registration/representative obligations; DPIA; data residency/transfer mechanism; subprocessors; rights handling; retention/erasure; incident notification; local consumer/payment rules; minimum-age/child-safety controls; and local escalation owner.

## 5. Security, accessibility and AI governance baseline

- **OWASP ASVS 5.0.0** is the stable application security verification release. Use its testable requirements as the web/API security control baseline: https://asvs.owasp.org/ (release information: https://asvs.owasp.org/downloads/).
- **OWASP Top 10 2025** is the latest released web application awareness edition at this audit: https://owasp.org/www-project-top-ten/
- **OWASP API Security Top 10 2023** remains the published API-specific risk catalogue referenced here. Cover object-level and function-level authorization, broken authentication, property-level authorization, unrestricted resource use, sensitive business-flow abuse, SSRF, misconfiguration, inventory and unsafe API consumption: https://api-security.owasp.org/editions/2023/en/0x11-t10/
- **W3C WCAG 2.2** is the Recommendation baseline. Target AA for all member, Wali, staff, moderation and MAC/MAD journeys: https://www.w3.org/TR/WCAG22/
- **NIST AI RMF 1.0 and Generative AI Profile** remain governance references for trustworthiness, risk mapping, measurement, management, oversight, evaluation and monitoring: https://www.nist.gov/itl/ai-risk-management-framework ; https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf

### AMMB acceptance controls

1. Server-derived tenant identity and authorization on every route, query, mutation, background job and media access.
2. Object/function/property authorization and negative cross-tenant tests.
3. Step-up authentication for privileged, financial, evidence and destructive actions.
4. Secure session lifecycle, MFA/recovery, CSRF, CSP, rate limits and proxy trust.
5. Raw-body webhook signature verification, provider/account binding, replay defense and durable idempotency.
6. Transactional audit/outbox or fail-closed privileged writes.
7. Encrypted evidence/media storage, least privilege, malware/content checks, retention and deletion.
8. Anti-scraping, enumeration, impersonation, stalking, coercive delegation and unsafe contact-disclosure controls.
9. Backup/restore, key rotation, incident response, monitoring and tested rollback.
10. Independent security review and authenticated browser/API acceptance before release.

### Autonomous agent acceptance

Require authenticated user/staff identity, explicit tenant scope, least-privilege tool registry, allowlisted actions, risk tiers, signed human approvals for high-impact actions, bounded budgets, idempotency, durable task state, retries/dead-letter handling, immutable audit lineage, prompt-injection-resistant tool boundaries, monitoring, emergency stop and recovery. The agent may assist but must not autonomously decide identity verification, member eligibility, safety enforcement, legal outcomes or marriage suitability.

## 6. Verified implementation inventory — canonical main

### Recent merged milestones

- **#288 / Round324:** worker lease renewal limited to the owning worker's matching valid, unexpired lease and a strictly later expiry. Atomic distributed renewal/fencing remain runtime work.
- **#289 / Round325:** sessionVersion revocation, step-up freshness, MFA enrollment/recovery-code contracts, alternate-factor MFA disable and password-change invalidation. Cryptography, KMS, JWT/session integration and live authenticated routes remain outstanding.
- **#291:** Round325 documentation and implementation-inventory refresh merged at `a54304ea8d4f319616f350896e2710d386b35051`. PR-head recovery governance passed; post-merge run was queued at the time of this audit and must be rechecked.

Earlier merged domain contracts include:
- Member profile #265; discovery eligibility #266; saved searches #273.
- Member blocking #271; notification preferences #272; invoice reconciliation #259.
- Verification/appeals #251; support #244; membership entitlements #245.
- Chapter events #246 and registration hardening #249.
- Private messaging/media #248; Wali/family consent #239/#241; notification outbox #240; tenant lifecycle/offboarding #242.
- Introductions/privacy #233; MAC provider-neutral deployment planning #234; safety cases/appeals #235; agent policy/run lifecycle #236/#237; subsequent lease hardening #281/#283/#288.

### What these implementations mean

| Area | Verified source-level capability | Remaining operational boundary |
|---|---|---|
| Frontend | React/Vite/TypeScript preview workspace, navigation/accessibility surfaces, 249-entry country catalogue, isolated package/lockfile/CI | Complete recovered frontend, real auth/API integration, all role journeys and full root build |
| Account security | #289 session/MFA/recovery lifecycle contracts | TOTP/WebAuthn cryptography, KMS, JWT/refresh middleware, session store, authenticated routes |
| Profile/discovery | #265/#266 lifecycle and eligibility contracts | Authenticated CRUD, durable storage, trusted facts, real query/ranking and E2E |
| Saved searches | #273 private/versioned lifecycle | Persistent search, scheduled execution, alerts and quota concurrency |
| Blocking/notifications | #271/#272 contracts | Enforce blocks across every data/message/media/notification path; provider delivery |
| Billing | #259 invoice/payment/refund/dispute reconciliation helper | Real payment provider, verified webhooks, ledger, tax/accounting, finance API |
| Verification | #251 reviewer/evidence-reference/appeal/expiry lifecycle | Encrypted evidence custody, queues, vendor adapters and authenticated review |
| Support/membership/chapters | #244/#245/#246/#249 contracts | Complete services, payment, registration concurrency, attendance and staff operations |
| Messaging/media | #248 lifecycle contract | Authenticated delivery, secure storage, encryption, abuse controls and retention |
| Wali/family | #239/#241 consent/scope/expiry contracts | Authenticated invitations/delegation, notifications and complete family journey |
| Tenant/offboarding | #242 lifecycle contract; selected tenant/privacy foundations | Production migrations, transactional export/erasure and complete runtime |
| MAC/MAD | #234 provider-neutral deployment planning | Vault, provider adapters, environment sync, live deployment registry and rollback |
| Autonomous agent | #236/#237 policy/run lifecycle; #281/#283/#288 lease invariants | Authenticated orchestrator, atomic distributed queue/leases/fencing, sandboxed tools, approvals, budgets, monitoring, kill switch |

### Operational status distinctions

- **Implemented:** source and focused tests exist in canonical main.
- **CI-verified:** specified checks passed for the exact PR head or merge commit.
- **Partially integrated:** some frontend/server/domain components exist, but the full user journey is not connected.
- **Operational:** requires authenticated live service, durable state, provider integration and end-to-end evidence.
- **Production-ready:** requires full security, privacy, accessibility, recovery and release acceptance.

No full ecosystem module is certified production-operational by this report. Do not claim all 97 requirements are complete.

## 7. Recovery and integration blockers

1. Reconcile recovered Round20, Round23 and Iteration16 source with all later security/privacy changes path-by-path; never wholesale-overlay stale candidates.
2. Verify and recover historical archive payloads still outstanding in the recovery register: Round68, Round72–76, Round129–131 and Round161–163. A report, hash or filename is not the archive bytes.
3. Resolve Round221 CSRF patch identity mismatch and preserve original source/test lineage.
4. Restore the authentic root dependency manifest/lockfile, complete app entry point, API bootstrap, routes, services, workers and migrations.
5. Reproduce clean dependency installation and whole-project root build; distinguish preview-only build from full application build.
6. Verify authenticated MongoDB/API runtime, tenant isolation, transactional audit/outbox, erasure and backup/restore.
7. Complete MAC/MAD vault, adapters, environment sync, deployment registry, approval and rollback.
8. Complete autonomous agent lifecycle and provider integrations under human approval and audit.
9. Enable required branch protection/rulesets on main. This requires an administrator settings action if the connected integration cannot configure it.
10. Complete authenticated staging browser E2E, security review, accessibility/localisation and country-specific legal acceptance.

## 8. Parallel delivery plan

| Workstream | Parallel deliverable | Required dependency and acceptance |
|---|---|---|
| Source recovery | Hash-verified archive intake and ordered patch replay | Provenance, parent hashes, no unexplained source loss |
| Frontend | Complete route/component integration and accessibility | Authentic source lineage, real API contracts |
| Backend | Auth, profile, discovery, introductions, Wali, messaging, verification | Trusted tenant context, database transactions |
| Trust/safety | Blocks, reports, moderation, evidence, appeals, erasure | Enforcement on every data and delivery path |
| Commerce | Entitlements, invoice/refunds, webhook inbox, accounting | Provider verification, idempotency, durable ledger |
| Community | Tenants, chapters, events, support and staff operations | Role/tenant policies and audit |
| Communications | Notification preferences/outbox, email/SMS/push and messaging | Durable delivery, consent and suppression |
| MAC/MAD | Vault, provider catalogue/adapters, deployment registry and release control | Least privilege, dry-run, approvals, rollback |
| Autonomous agent | Orchestrator, tools, durable runs, leases, approvals and monitoring | Authenticated identity, tenant scope, atomic budgets and kill switch |
| Global readiness | Jurisdiction matrix, localisation, accessibility and incident response | Local legal review and authenticated staging acceptance |

Parallel branches must share explicit API, tenant, consent, audit and data ownership contracts. Rebase before integration, run the full required CI suite and avoid duplicate implementations.

## 9. Repository and release gate

Production remains **NO-GO** until:
- complete application source is reconciled and integrated;
- full root install/build is reproducible;
- authenticated APIs/workers are tenant-isolated;
- security/privacy/browser tests pass;
- payment, identity, communications and deployment providers are verified;
- audit, erasure, backup/restore and rollback are tested;
- the autonomous agent passes permission, abuse, budget, recovery and human-approval tests;
- country-specific legal and accessibility acceptance is recorded;
- authenticated staging demonstrates complete member, Wali, staff and administrator journeys.

Never commit credentials, secrets, private member data or production tokens. Keep secrets in the approved vault/MAC provisioning process.

## 10. Primary research references

- Muzz product: https://muzzdating.com/
- NikahForever: https://www.nikahforever.com/
- Zauj: https://www.getzauj.com/
- Nikah.com: https://nikah.com/
- GDPR text: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- European Commission special-category data: https://commission.europa.eu/law/law-topic/data-protection/information-individuals_en
- Kenya ODPC 2026 cross-border guidance: https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf
- Nigeria NDPA guidance: https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf
- OWASP ASVS 5.0: https://asvs.owasp.org/
- OWASP Top 10 2025: https://owasp.org/www-project-top-ten/
- OWASP API Security Top 10 2023: https://api-security.owasp.org/editions/2023/en/0x11-t10/
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
- NIST AI RMF: https://www.nist.gov/itl/ai-risk-management-framework
- NIST Generative AI Profile: https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf

Research sources are design inputs, not legal advice, independent product audits or evidence of AMMB compliance.
