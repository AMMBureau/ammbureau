# Round426 — whole-ecosystem global research refresh

**Research date:** 21 December 2026  
**Repository baseline:** `main` at `6588f8d4c990cab8d59ca0f8b175c42c34f9d20d`  
**Purpose:** supplement Rounds420/423 with rechecked global standards, identity assurance and competitor evidence, and map the research to AMMB's complete product/platform lifecycle. This is product/security research, not legal advice, certification or a claim of competitor effectiveness.

## 1. Whole-ecosystem research map

AMMB is a marriage bureau and multi-tenant service platform, not merely a profile-matching application. Research, product decisions and acceptance evidence must cover:

1. Public web, content, discovery landing pages, registration and onboarding.
2. Authentication, sessions, MFA, passkeys, recovery, verification and account appeals.
3. Member profile, preferences, privacy controls, consent history, export, correction and erasure.
4. Discovery, eligibility, compatibility, saved searches, ranking, abuse resistance and pagination.
5. Introduction lifecycle, matchmaker workflow, meeting coordination and outcomes.
6. Wali/family invitations, scoped delegation, member consent, revocation and audit.
7. Identity and profile verification, evidence minimisation, human review and appeals.
8. Reports, blocking, safeguarding, moderation, enforcement, legal holds and escalation.
9. Private messaging, media, notifications, delivery receipts, retention and abuse reporting.
10. Bureau staff, chapters, community services, events, support and multi-location operations.
11. Membership plans, entitlements, invoicing, payment-provider reconciliation, refunds and disputes.
12. Multi-tenant control plane, tenant configuration, staff roles, country settings and audit.
13. MAC deployment registry, secret-vault references, provider adapters, environment sync, release approvals, rollback and disaster recovery.
14. MAD analytics, operational dashboards, privacy-preserving aggregation and fraud monitoring.
15. Autonomous AI agent: identity-bound sessions, retrieval, tool policy, approval, execution workers, memory governance, human handoff, monitoring and shutdown.
16. External channels including Telegram and future communications providers, using the same authenticated policy and audit boundary.
17. Infrastructure: API, database, workers, queues, object storage, search, backups, observability, incident response and supply-chain controls.
18. Global readiness: localization, accessibility, legal review, data residency/transfer, payments, taxes, support and local launch operations.

## 2. Global competitor evidence

### Muzz
The current official website says Muzz has more than 19 million users worldwide and offers religiosity, family and lifestyle filters. Its current Google Play listing describes identity/selfie verification and marriage-oriented matching. These are vendor statements and should not be represented as independently audited membership, marriage or safety outcomes.
- Official product page: https://muzz.com/us/en/muslim-matrimony/
- Google Play listing: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
- App Store listing: https://apps.apple.com/us/app/muzz-where-muslims-marry/id969997496

### Salams
Continue monitoring Salams' current app-store feature set, geographic availability, moderation and privacy disclosures. Capture dated evidence per platform/country before claiming a specific feature is available in Uganda or another AMMB launch market. Do not treat promotional feature descriptions as an independent assurance report.

### Pure Matrimony and regional services
Continue benchmarking Pure Matrimony, SingleMuslim, Nikah.com, Muslima, NikahForever, InshAllah, Barakameet, MyNikahGuide, LoveHabibi, Uganda Muslim Marriage Bureau, Noble Marriage Uganda and NikahNamah. Recheck whether each service is active and available in each target country. Record exact observation date, app/site URL, feature claim, region/platform and verification class.

### AMMB differentiation
The strongest opportunity is accountable bureau operations:
- A member-controlled and auditable marriage journey.
- Human matchmaker responsibility and traceable introduction decisions.
- Wali participation by explicit, limited, revocable member delegation.
- Privacy-by-default discovery and disclosure controls.
- Independent verification and moderation, with appeal rights.
- Safe communications and clear safeguarding escalation.
- Chapter/community operations and local service support.
- AI assistance that is transparent, tenant-isolated, policy-bound and human-supervised for consequential actions.

## 3. Identity and authentication standards

NIST SP 800-63-4 is final (July 2025) and supersedes SP 800-63-3. It covers identity proofing, enrollment, authenticators, authentication management, protocols and federation. NIST's Implementation Resource Hub was announced in October 2026.
- Main publication: https://csrc.nist.gov/pubs/sp/800/63/4/final
- Identity proofing volume: https://csrc.nist.gov/pubs/sp/800/63/a/4/final
- AI/ML identity-system guidance: https://pages.nist.gov/800-63-4/sp800-63/dirm/

NIST specifically addresses AI/ML in identity systems: organisations should document and communicate use of AI/ML, provide information about model methods/training datasets/update frequency/testing to relying entities, and consider NIST AI RMF.

**AMMB implementation actions**
- Keep identity proofing distinct from profile authenticity, marital-status assertions and eligibility decisions.
- Record the assurance level, evidence type, verification method, reviewer, result, expiry and appeal state.
- Minimise and time-limit raw ID/selfie evidence; keep access restricted and audited.
- Record AI vendor/model/version and decision role where AI assists verification or fraud detection.
- Do not permit opaque AI to make final adverse membership or verification decisions without appropriate human review and appeal.

## 4. Application and AI security assurance

### OWASP ASVS
OWASP ASVS 5.0.0 is the stable release, published 30 May 2025. OWASP's official site identifies 5.0.0 as stable; its downloads page distinguishes stable release from bleeding-edge material.
- https://asvs.owasp.org/
- https://asvs.owasp.org/downloads/
- https://github.com/OWASP/ASVS

Pin the exact stable version and source artifact/checksum used for each security assessment. Do not silently track bleeding-edge content for a release gate.

### OWASP AISVS discrepancy
The OWASP AISVS project page currently identifies 1.0 as stable and 1.01 as development, while the AISVS GitHub repository identifies 1.01 as stable and 1.02 as development.
- Project page: https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs
- Repository: https://github.com/OWASP/AISVS

This upstream inconsistency remains unresolved in this research. Pin the precise version/tag, release artifact and SHA-256 in the AMMB security assessment. Use a documented stable baseline for formal acceptance; treat development snapshots as preview material.

### Agent-specific assurance
For the AMMB autonomous agent, security testing must include prompt injection, untrusted retrieved content, cross-tenant retrieval, tool privilege escalation, tool argument tampering, replay/idempotency, approval substitution, stale approval, worker lease expiry, cancellation races, secret exfiltration, unsafe memory writes and audit failure. Test policy enforcement at the server/tool boundary, not only in a UI contract.

## 5. Regional privacy and launch readiness

Existing regional legal baseline remains in Round420 and Round423:
- Uganda: Data Protection and Privacy Act 2019, Regulations 2021 and PDPO.
- Kenya: Data Protection Act 2019 and ODPC.
- Nigeria: Nigeria Data Protection Act 2023 and NDPC.
- Ghana: Data Protection Act 2012 and Data Protection Commission.
- South Africa: POPIA and Information Regulator.
- UK: UK GDPR, Data Protection Act 2018 and ICO.
- EU/EEA: GDPR and national supervisory authorities.

The Kenya ODPC published 2026 guidance on cross-border data transfers. AMMB must inventory personal-data flows, destinations, subprocessors, safeguards and any notification/assessment obligations with local counsel.
- ODPC guidance: https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf

Uganda PDPO's current public notice and older Regulation 50 guidance show reporting-period/deadline details that should be confirmed directly with PDPO. Do not infer AMMB's registration, reporting or filing status from general public guidance.
- PDPO Knowledge Center: https://pdpo.go.ug/knowledge-center
- PDPO annual report guidance: https://pdpo.go.ug/media/2024/01/Guidance-Note-on-Completion-of-the-Annual-DPP-Compliance-Report.pdf

**Required global launch register**
For each country record: controller/processor roles, registration/representative requirements, lawful basis, sensitive data conditions, DPIA triggers, cross-border transfer mechanisms, retention, breach notice, individual rights, cookies/marketing, payment/tax rules, local support and counsel sign-off. Country launch remains blocked until the relevant legal review is complete.

## 6. Platform architecture and operations research

| Domain | Required production architecture and controls |
|---|---|
| Tenant platform | Server-derived tenant identity, scoped data access, tenant isolation tests and admin separation |
| API | Authentication, authorization, CSRF, canonical path handling, validation, rate limiting and safe error handling |
| Data | Transaction boundaries, schema/index migrations, encryption, backup and restore verification |
| Workers | Durable queues, leases, idempotency, cancellation, retries, dead-letter handling and reconciliation |
| Audit | Append-only security evidence, transactional outbox, tamper detection, access controls and retention |
| Agent | Tenant-scoped retrieval, policy-bound tools, approvals, budgets, kill switch, human handoff and red-team testing |
| Messaging | Mutual consent, block checks, rate limits, moderation, encrypted content references and immutable redaction evidence |
| MAC | Provider registry, secret references, adapter capability checks, staged deploy, release approvals and rollback |
| MAD | Aggregation, minimisation, access policy, suppression and provenance for metrics |
| Demo data | Separate synthetic identity, complete dependency graph, deterministic teardown and fail-closed audit |
| Supply chain | Locked dependencies, provenance, vulnerability scanning, SBOM, signed releases and protected CI |
| Resilience | Tested backups, recovery objectives, restore drills, incident playbooks and observability |

Provider adapters for Vercel, Namecheap, Bluehost and future providers should implement a common capability contract. A provider must not be shown as deployable merely because a plan can be constructed; adapter credentials, permissions, region, quota, DNS, backup and rollback capabilities require real verification.

## 7. Current implementation and acceptance status

Repository implementation checkpoint is Round424. Merged foundations include:
- React/Vite/TypeScript frontend preview workspace and committed frontend dependency lock.
- Frontend API transport and security contract tests.
- Account security, member profile, consent, discovery and saved-search contracts.
- Introduction, Wali, verification, safety, data-rights and moderation contracts.
- Tenant-context/query-safety and tenant-scoped model foundations.
- Agent policy/execution lifecycle contracts.
- Notification/outbox, webhook inbox, chapter/event/support and commercial lifecycle contracts.
- Provider-neutral deployment and MAC/MAD foundations.
- Recovery integrity and requirement traceability test foundations.

Not yet accepted as production-operational:
- Complete recovered application source integration and full authenticated server/API graph.
- Reproducible full-stack root build and runtime.
- Durable autonomous agent and Telegram lifecycle.
- Live MAC/MAD control plane and real provider deployments.
- Backend transactional audit/outbox and full privacy/data-rights workflows.
- Live MongoDB tenant isolation, browser E2E, backup/restore and production release.
- Full messaging/media runtime, localization/accessibility and country launch approvals.

The latest main branch checkpoint is recorded in Round424. All 97 requirements remain unaccepted until exact source, test, runtime and operational evidence is linked to each row.

## 8. Research governance and next actions

1. Maintain a dated competitor evidence ledger; distinguish vendor claims from independently verified results.
2. Pin security-standard release artifacts and checksums.
3. Convert legal research into a country-by-country counsel review and data-flow register.
4. Map every research finding to a requirement, architecture decision, issue, source path and acceptance test.
5. Run security verification at the API, database, worker, provider and agent tool boundaries.
6. Continue source recovery/reconciliation before full application integration; never blind-overlay archives.
7. Continue independent MAC, agent, privacy, messaging, audit and traceability work in isolated branches.
8. Keep production NO-GO until all release gates and all 97 requirements have evidence-backed acceptance.

## Sources checked 21 December 2026
- OWASP ASVS stable project and downloads: https://asvs.owasp.org/ ; https://asvs.owasp.org/downloads/
- OWASP AISVS project page and repository: https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs ; https://github.com/OWASP/AISVS
- NIST SP 800-63-4 and SP 800-63A-4: https://csrc.nist.gov/pubs/sp/800/63/4/final ; https://csrc.nist.gov/pubs/sp/800/63/a/4/final
- NIST AI/ML in identity systems: https://pages.nist.gov/800-63-4/sp800-63/dirm/
- Muzz official site and app listings: https://muzz.com/us/en/muslim-matrimony/ ; https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp ; https://apps.apple.com/us/app/muzz-where-muslims-marry/id969997496
- Kenya ODPC cross-border transfer guidance: https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf
- Uganda PDPO Knowledge Center and annual report guidance: https://pdpo.go.ug/knowledge-center ; https://pdpo.go.ug/media/2024/01/Guidance-Note-on-Completion-of-the-Annual-DPP-Compliance-Report.pdf
