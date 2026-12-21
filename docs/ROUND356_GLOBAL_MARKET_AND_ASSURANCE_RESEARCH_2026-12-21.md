# Round356 — Global AMMB market, product and assurance research refresh

**Date:** 21 December 2026  
**Purpose:** Translate current public competitor disclosures and international assurance guidance into AMMB product and engineering acceptance criteria.  
**Evidence rule:** Competitor claims below are publisher/developer statements, not independent verification or market-share research.

## 1. Market and product benchmark

### Muzz
The current Google Play listing describes selfie verification and optional ID verification, profile/photo privacy controls, chaperone/Wali participation, detailed discovery filters, voice/video calling and paid membership. The listing reports its own membership and marriage figures; AMMB must treat those as vendor claims, not independently audited performance. The listing also describes a separate social/community product direction. Sources: [Google Play listing](https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp) and [Apple App Store listing](https://apps.apple.com/us/app/muzz-where-muslims-marry/id969997496).

### Salams
The current Google Play listing describes marriage and friendship/community use cases, detailed profiles, selfie verification, messaging, audio/video calling, screenshot protection, discovery filters and paid membership tiers. Its Data safety disclosures are supplied by the developer and should not be treated as an independent security audit. Source: [Google Play listing](https://play.google.com/store/apps/details?id=com.minderapps.minder).

### AMMB differentiation opportunity
AMMB should compete on the complete, accountable bureau lifecycle rather than copying swipe mechanics:
- Verified, consent-based member onboarding and profile lifecycle.
- Optional Wali/family participation with explicit invitation, limited scope, review and revocation.
- Human matchmaker/bureau workflows, introductions, scheduling and follow-up.
- Multi-tenant chapters with auditable staff roles and delegated administration.
- Strong safeguarding, report handling, appeals, evidence access controls and member support.
- Privacy-first discovery with explainable relevance and controls over profile visibility.
- Clear membership billing, cancellation, refunds and financial reconciliation.
- Country-aware language, currency, time-zone, accessibility and privacy controls.

Regional and specialist references retained in the AMMB benchmark register include Pure Matrimony, Nikah.com, SingleMuslim, Muslima, LoveHabibi, Barakameet, MyNikahGuide, NikahNamah, Uganda Muslim Marriage Bureau and Noble Marriage Uganda. Their current feature claims should be revalidated against official sources before being used as factual comparisons.

## 2. Global legal and privacy design baseline

AMMB's first operating markets should be assessed independently, not treated as one generic "Africa" compliance zone.

| Market / region | Baseline to assess | Engineering implications |
|---|---|---|
| EU/EEA | GDPR and applicable national rules | Lawful basis, transparency, purpose limitation, minimisation, accuracy, retention, access controls, rights handling, transfer assessment and privacy by design |
| United Kingdom | UK GDPR and Data Protection Act 2018 | UK-specific controller/processor obligations, rights workflows and international transfer review |
| Uganda | Data Protection and Privacy Act 2019 and applicable regulations | Registration/oversight applicability, consent and purpose controls, data subject rights, security and cross-border transfer assessment |
| Nigeria | Nigeria Data Protection Act 2023 and NDPC requirements | Controller/processor governance, rights, security, breach handling and applicable registration/DPIA duties |
| Kenya | Data Protection Act 2019 and ODPC guidance | Lawful processing, data subject rights, DPIA where required, processor oversight and transfers |
| Ghana | Data Protection Act 2012 and DPC requirements | Registration/compliance applicability, purpose/consent, security and rights handling |
| South Africa | POPIA and Information Regulator requirements | Responsible-party governance, lawful processing, special personal information, operator controls and cross-border transfer assessment |
| Other launch markets | Applicable national privacy, consumer, safeguarding, e-commerce and payments law | Market launch checklist and country-specific approval before activating services |

The European Commission's GDPR guidance highlights lawfulness/fairness/transparency, purpose limitation, data minimisation, storage limitation, accuracy and integrity/confidentiality, alongside data protection by design and default. These principles are particularly material to marriage profiles, identity documents, family/Wali relationships, private communications and safety reports. Sources: [European Commission GDPR principles](https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en), [EUR-Lex GDPR text](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/), and [EDPB SME data protection basics](https://www.edpb.europa.eu/sme/learn-the-basics/data-protection-basics_en).

This table is an engineering planning baseline, not a legal opinion. Each market requires local counsel/regulator review, data mapping, role allocation, transfer analysis and operational evidence before launch.

## 3. Security, AI and accessibility standards

- **OWASP ASVS 5.0:** General application-security verification, including authentication, authorization, session management, input handling, cryptography, file handling, APIs and secure configuration.
- **OWASP AISVS 1.0:** AI-specific, testable security requirements across the AI lifecycle. The stable release is AISVS 1.0; development material for 1.01 should not be mistaken for a stable standard. AISVS explicitly complements general application and infrastructure controls rather than replacing them. Sources: [OWASP AISVS project](https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs/) and [AISVS scope and use](https://github.com/OWASP/AISVS/blob/main/1.0/en/0x03-Using-AISVS.md).
- **NIST AI RMF:** Voluntary risk-management framework for governing, mapping, measuring and managing AI risks; use alongside concrete AI security tests and documented human oversight.
- **WCAG 2.2 AA:** Target for accessible member, Wali, staff and administrative experiences.
- **Payment security:** Minimise AMMB's card-data scope through appropriately assessed payment providers; document PCI DSS responsibilities and webhook integrity.
- **Software supply chain:** Reproducible dependency installation, lockfile integrity, dependency scanning, build provenance, protected branches and signed/reviewed release artifacts.

For AMMB's agent, AISVS needs to become a test matrix for tool authorization, prompt/data boundaries, memory isolation, retrieval integrity, approval bypass resistance, budget exhaustion, tool output validation, tenant isolation, worker identity, replay protection, monitoring and safe retirement.

## 4. Product and operational acceptance implications

| Capability | Minimum acceptance evidence |
|---|---|
| Identity and verification | Authenticated lifecycle tests, abuse resistance, evidence retention/access policy, manual review controls |
| Profiles and consent | Purpose-specific consent records, visibility enforcement, data minimisation, export and deletion workflow |
| Discovery | Server-enforced eligibility and tenant boundaries, explainable ranking, abuse/rate controls |
| Wali/family | Explicit invitation and scope, member visibility, revocation, audit events and conflict handling |
| Messaging/media | Authorization on every access, block/report integration, malware scanning, retention and deletion |
| Moderation/safeguarding | Restricted evidence access, escalation/SLA, appeals, legal holds and immutable audit trail |
| Membership/payments | Idempotent payment webhooks, entitlement reconciliation, cancellation/refund paths and audit |
| Multi-tenancy | Tenant-scoped data access, negative cross-tenant tests and staff role/permission checks |
| Autonomous agent | Durable runs, signed approvals, scoped tools, tenant-bound memory, budget reservations, worker fencing and human handoff |
| MAC/MAD | Secret vault, environment sync, provider capability adapters, change approvals, release/rollback and audited admin operations |
| Data rights/audit | Transactional state changes, tamper-evident audit, deletion/backup propagation and restore tests |
| Global readiness | Country-specific legal review, translations, locale/time-zone/currency tests, WCAG 2.2 AA evidence |

## 5. Current AMMB implementation boundary

The current canonical frontend remains a preview shell: its account/role/tenant controls do not establish authentication or authorization, and module views do not prove connected services. Country preferences are session-scoped preview state and are not persisted to a member profile or used by live discovery. Existing security/lifecycle helpers are bounded foundations, not a production API/database.

Production remains **NO-GO** until complete source recovery, integrated frontend/backend, reproducible build, authenticated tenant isolation, end-to-end member/Wali/staff journeys, operational agent/MAC, durable audit and data rights, backup/restore, accessibility and country-specific launch reviews are accepted with evidence.

## 6. Source register

1. Muzz, Google Play listing: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
2. Muzz, Apple App Store listing: https://apps.apple.com/us/app/muzz-where-muslims-marry/id969997496
3. Salams, Google Play listing: https://play.google.com/store/apps/details?id=com.minderapps.minder
4. European Commission, GDPR principles: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
5. EUR-Lex, Regulation (EU) 2016/679: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
6. European Data Protection Board, SME data protection basics: https://www.edpb.europa.eu/sme/learn-the-basics/data-protection-basics_en
7. OWASP, AISVS: https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs/
8. OWASP AISVS 1.0, using AISVS and scope: https://github.com/OWASP/AISVS/blob/main/1.0/en/0x03-Using-AISVS.md

**Research limitations:** This is a focused public-source refresh, not an exhaustive country-by-country legal opinion, independent competitor product audit, market sizing study or security certification. Regulator-specific African source links and country counsel validation should be added to each launch-country pack before operational activation.
