# Round412 — Global Ecosystem Research Refresh and Engineering Implications

**Date:** 21 December 2026  
**Repository:** AMMBureau/ammbureau  
**Base:** `773dcc5c1144f21f630cb73066512cce2efe35c0`  
**Decision:** Production NO-GO; 97 requirements remain unverified / not accepted.

## 1. Scope: AMMB is a full marriage-bureau ecosystem

The product scope spans 15 capability domains:

1. Identity, adult eligibility, registration, verification, sessions, MFA/passkeys and recovery.
2. Member profiles, privacy, consent, correction, export, retention and erasure.
3. Discovery, matching, search, ranking, saved searches and explainability.
4. Introductions, acceptance/decline, staff-assisted case workflows, Wali review and scheduling.
5. Wali/family invitations, relationship checks, delegation, consent, expiry, revocation and audit.
6. Private communications, media, notification delivery, reporting and retention.
7. Verification, safeguarding, blocks, moderation, evidence, escalation and appeals.
8. Bureau staff, matchmakers, counsellors, assignment, complaints and service levels.
9. Chapters, mosques, community services, events, referrals and attendance.
10. Membership, entitlements, payments, invoices, webhooks, refunds and reconciliation.
11. MAC: deployment registry, secret vault, provider adapters, environment synchronization, release approvals, health checks and rollback.
12. MAD: tenant lifecycle, global policy, delegated administration, feature flags and governance.
13. Autonomous agent: orchestrator, specialized agents, durable runs/queues, signed approvals, sandboxed tools, budgets, scoped memory/RAG, evaluations and human handoff.
14. Data/infrastructure: tenant isolation, migrations, transactional audit/outbox, retention, backups, restore, observability and incident response.
15. Global readiness: country launch packs, localization, currencies, time zones, accessibility, low-bandwidth support and local payments.

## 2. International market benchmark

The research benchmark includes Muzz, Salams, Pure Matrimony, NikahForever, Nikah.com, SingleMuslim/Muslima and the regional African/Ugandan watchlist Barakameet, MyNikahGuide, NikahNamah, Uganda Muslim Marriage Bureau, Noble Marriage Uganda, Spouse.ng, Linking Hearts, Zawaaj and Soulful Match.

Current first-party product descriptions observed in this refresh:
- Muzz describes profile discovery, photo privacy, selfie/ID verification options, Wali/chaperone participation and voice/video communications: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
- Salams describes marriage/social positioning, detailed profiles, selfie verification, screenshot protection and subscription features: https://play.google.com/store/apps/details?id=com.minderapps.minder and https://apps.apple.com/us/app/salams-halal-muslim-marriage/id965359176
- Pure Matrimony describes marriage-first positioning, compatibility, moderated communication, privacy and Wali/family support: https://play.google.com/store/apps/details?id=com.purematrimony.purematrimonyapp
- NikahForever describes family-managed adult profiles, compatibility, mobile/selfie/ID verification options and photo privacy: https://www.nikahforever.com/faq and https://www.nikahforever.com/
- SingleMuslim describes international matrimonial search, private photo galleries and paid messaging/membership: https://www.singlemuslim.com/content/site/SingleMuslim
- Connect Nikah describes South African Wali support, optional ID verification, moderated contact and compatibility explanations: https://connect-nikah.co.za/
- Nikah.com South Africa describes mobile-verified profile discovery: https://za.nikah.com/

These are vendor-published descriptions and claims, not independent security, privacy, user-outcome or legal-compliance audits. Market size, success rates, verification quality and operational status must not be inferred from promotional statements.

### Product differentiation

AMMB should differentiate through the combined operating model rather than feature imitation:
- accountable human-assisted bureau operations;
- consent-first profile visibility and private media;
- Wali/family delegation with scoped authority, expiry and revocation;
- transparent matching and meaningful contestability;
- safeguarding, evidence handling, moderation and appeals;
- mosque/chapter services and regional bureau administration;
- multi-tenant operations with strong isolation;
- governed AI assistance with human review of consequential decisions.

## 3. Jurisdictional launch framework

| Market | Primary framework / regulator | Required assessment before launch |
|---|---|---|
| Uganda | Data Protection and Privacy Act 2019; Regulations 2021; PDPO | Registration, lawful basis, special data, transfers, rights, retention, security and reporting |
| Kenya | Data Protection Act 2019; ODPC | Registration, DPIA, rights, processors, transfers and breach response |
| Nigeria | Nigeria Data Protection Act 2023; NDPC | Territorial scope, lawful basis, rights, security, transfers and controller obligations |
| Ghana | Data Protection Act 2012 (Act 843); DPC | Current legal status, registration, transparency, rights and security |
| South Africa | POPIA; Information Regulator | Special personal information, operator controls, rights, security and transfers |
| UK | UK GDPR; Data Protection Act 2018; ICO | Special-category data, lawful basis, DPIA, rights and international transfers |
| EU/EEA | GDPR, EDPB guidance and national law | Territorial scope, special-category data, DPIAs, rights and transfer mechanisms |

Uganda primary legal sources:
- Act: https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31
- Regulations 2021: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf

Regulation 30(1) addresses processing/storage outside Uganda: demonstrate adequate protection or obtain the relevant data-subject consent. Regulation 30(2) requires express consent for onward third-country transfer/processing. Regulation 30(4) assigns the PDPO a Gazette-notice role for adequacy designations. Map primary, backup, log, support, analytics, messaging, AI and subprocessor locations; a cloud-region setting alone is not proof of compliance.

Uganda Act section 9 treats religious/philosophical beliefs and sexual-life information as special personal data. Section 18 concerns purpose-based retention and secure deletion/de-identification. Section 27 provides rights in relation to significant decisions solely based on automated processing, including reconsideration. Matching, eligibility, moderation and AI-assisted workflows therefore require purpose limitation, correct lawful basis, meaningful human review, notice, reasons, contestability and audit.

PDPO operational sources:
- PDPO Knowledge Center: https://pdpo.go.ug/knowledge-center
- Annual report template/notice: https://pdpo.go.ug/media/2024/01/Data-Controller-Processor-Annual-Compliance-Report-Template.pdf
- Registration guidance: https://doingbusiness.finance.go.ug/licensing/pdpo-data-protection-registration

PDPO's published notice required registered controllers, collectors and processors to prepare and submit annual compliance reports by 23 November 2026. AMMB must verify its own registration, filing applicability and receipt directly with PDPO. This research does not establish AMMB registration or filing. Regulation 50 reporting covers complaints and breaches and is tied to the applicable reporting period; confirm current requirements with PDPO.

## 4. Technical assurance baseline

- OWASP ASVS 5.0 for application and service security.
- OWASP AISVS **1.01 is the latest stable release** in the current upstream repository; 1.02 is active development. AISVS is AI-specific and must be applied alongside general application/infrastructure security standards. https://github.com/OWASP/AISVS/releases and https://github.com/OWASP/AISVS
- NIST AI RMF and Generative AI Profile for governance and risk lifecycle.
- WCAG 2.2 AA for member, Wali, staff and admin journeys.
- PCI DSS where AMMB stores, processes or transmits payment-account data or can affect the cardholder-data environment.
- Threat modelling, dependency/supply-chain controls, privacy impact assessment, incident response and independently tested backup/restore.

Pin framework versions and map each requirement to testable controls, evidence and owners. Alignment is not certification.

## 5. Current implementation baseline and newly identified defect

Repository inspection on 21 December 2026:
- 608 tracked tree entries at the baseline SHA above.
- 68 files under the inspected `frontend/src` source paths.
- `server/` contains tenant scope/query safety utilities, member privacy projection, validation and Mongoose model files.
- Root `package.json` and root lockfile are absent.
- Frontend has a separate package manifest and isolated preview/build/test scope.
- No evidence from this inspection establishes a complete authenticated server bootstrap, complete route graph, durable worker runtime or production deployment.

New fail-closed issue discovered and fixed: `server/tenantScope.mjs` accepted non-enumerable own data properties for `tenantId`, `tenantSlug` and `demoBatchId`, although tenant context is authority-bearing data placed into AsyncLocalStorage. PR #411 rejects those hidden fields and adds regression tests; merged after all four exact-head checks passed as `5f8a0b473c27fbebad74543d0a40886797d67337`. https://github.com/AMMBureau/ammbureau/pull/411

Library recovery inventory refresh: the Library currently exposes the 85-archive source handoff and checksum/inventory evidence, including the Round20 source archive and Iteration16 archive. The inventory is not itself a semantic merge. A separately identifiable 322-file Round68 tenant-lifecycle archive and independent Round129–131 / Round161–163 executable payloads were not surfaced in the current targeted Library listing/search. Keep each of these as unresolved until its exact bytes, length, checksum and provenance are independently verified.

## 6. Parallel execution register

P0:
1. #91: reconcile Round20/Round23/Iteration16 path-by-path and integrate the complete frontend/backend with provenance.
2. #160 and #30: recover exact missing historical payloads; do not substitute summary reports or manifests for source bytes.
3. #54: restore Iteration16 concurrency/security controls without losing Round20 controls.
4. #6: reconstruct root dependency graph and reproducible build only from verified package sources; do not fabricate lockfiles.
5. #47: map all 97 requirements to source paths, provenance, test evidence, tenant/role policy and runtime acceptance.
6. #1: configure branch protection/rulesets before canonical application-source integration.
7. #90: implement durable authenticated agent runtime beyond state/policy contracts.

P1 parallel:
- #110 MAC persistent registry, vault, provider adapters, environment sync, release orchestration, health checks and rollback.
- #32 audit transactional outbox, durable idempotency and fail-closed event recording.
- #3/#4 demo-data lifecycle, tenant-owned batch tagging and safe complete cleanup.
- #103 Telegram integration using vault-backed credentials, authenticated webhook, replay protection and tenant routing.
- messaging/media, notifications, payments, chapters, events, moderation, erasure, MAD and tenant management.

## 7. Acceptance and release gates

The 97 requirements remain UNVERIFIED / NOT ACCEPTED. Production remains NO-GO until:
- source recovery and file-level reconciliation are independently reproducible;
- clean root dependency install and full production build pass;
- authenticated API and disposable database runtime tests pass;
- tenant isolation is proven across APIs, models, queues, files, exports and billing;
- member/Wali/staff/moderation workflows pass browser E2E and accessibility checks;
- privacy erasure, audit/outbox, messaging and notification lifecycles are operational;
- autonomous agent queue/workers, approval signatures, budget reservation, sandbox and human handoff are verified;
- MAC deploy/rollback and backup/restore are tested;
- country-specific legal reviews and independent security assessments are complete.

Never claim a vendor feature is independently verified, a legal obligation is satisfied, a control is operational, a requirement accepted, or a deployment live without the corresponding evidence. Never commit secrets, credentials or private member data.
