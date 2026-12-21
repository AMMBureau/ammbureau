# Round333 — global ecosystem research refresh and delivery gap map

**Research snapshot:** 20 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Status:** Research addendum; not a legal opinion, security certification or production-readiness attestation.  
**Release gate:** **NO-GO**

## 1. Executive direction

AMMB should be designed as a marriage-first, multi-tenant bureau operating system with member-controlled privacy, explicit Wali/family permissions, accountable human review and safe communications. It should not simply imitate swipe-based matchmaking. The global market shows that discovery, identity checks, privacy controls, chaperone/Wali participation, messaging and community features are established user expectations; AMMB's differentiator is to make the bureau governance, consent, safeguarding and operational lifecycle first-class.

This report extends Round326 with a refreshed public benchmark and standards snapshot. Competitor feature descriptions and scale statements are vendor/platform claims, not independently audited performance.

## 2. Global product benchmark

| Benchmark | Publicly visible positioning / capabilities to investigate | AMMB product implication |
|---|---|---|
| Muzz | Muslim marriage/social app; store listing describes identity verification, privacy/photo controls, chaperone participation, filters and voice/video | Benchmark discovery and trust UX, but keep Wali permissions granular, auditable and member-revocable |
| Salams | Muslim social, dating and marriage positioning | Separate marriage-intent journeys from general social engagement; clear member intent and safety |
| Nikah.com | Matrimonial discovery and profile-based matchmaking | Structured profiles, search, privacy and verified contact workflows |
| Pure Matrimony | Marriage-focused Muslim matrimonial service | Serious-intent positioning, guided member journey and values/preferences |
| Zauj / NikahForever | Muslim marriage/matrimonial positioning | Benchmark onboarding, profile completeness and matching journey |
| LoveHabibi / Muslima / SingleMuslim / InshAllah | International matchmaking and matrimonial alternatives | Cross-border language, location, cultural preference and trust expectations |
| Barakameet / MyNikahGuide / NikahNamah | User-identified competitor/research targets | Validate geography, active product status, actual feature sets and market fit before comparison claims |
| Uganda Muslim Marriage Bureau / Noble Marriage Uganda | User-identified regional/bureau reference targets | Research mosque/bureau governance, local referral practices, safeguarding and member support |

Muzz's current Google Play listing is a primary platform listing and describes verification, private photos, chaperone participation, search filters and voice/video. These descriptions should be treated as claims in a listing, not independently verified service outcomes: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp

### AMMB differentiated product requirements

1. Member decides who sees profile fields, images, contact channels and relationship status.
2. Wali/family access is an explicit, scoped, time-bound, revocable permission—not blanket account access.
3. Bureau review actions require staff roles, reason codes, audit evidence and appeal paths.
4. Verification status must distinguish identity, age, marital-status and other checks; never imply one proves all.
5. Search and recommendation systems must explain eligibility and avoid exposing sensitive attributes unnecessarily.
6. Private messaging and media require abuse reporting, blocking, retention controls, safe defaults and evidence procedures.
7. Cross-border journeys need clear language, time-zone, currency and jurisdiction handling.

## 3. Global security and AI governance standards

### Application and API security

- OWASP ASVS 5.0.0 is the stable application-security verification baseline (published 30 May 2025): https://asvs.owasp.org/
- OWASP Top 10 2025 is the latest released web-application awareness edition: https://owasp.org/Top10/2025/
- OWASP API Security Top 10 2023 remains the published API risk list: https://owasp.org/www-project-api-security/
- API controls must explicitly test object-level authorization, authentication, property-level authorization, function-level authorization, resource limits, sensitive business flows, SSRF, configuration, inventory and unsafe third-party API consumption.

AMMB acceptance mapping: use ASVS as testable requirements, not merely a security checklist. Every API endpoint must be tenant-scoped from trusted server identity; object IDs supplied by clients must never confer authority. Sensitive actions require step-up and audit. Add automated negative tests for cross-tenant access and unauthorized property mutation.

### Accessibility and internationalization

- WCAG 2.2 AA: https://www.w3.org/TR/WCAG22/
- Test keyboard-only use, focus visibility/order, labels, error identification, contrast, zoom/reflow, screen-reader semantics, reduced motion and accessible authentication.
- Treat Arabic RTL as a layout and content requirement, not just a translated string file. Include locale-aware dates, calendars, number formats, pluralization and time zones.
- Country, language, currency and time zone are separate concepts; do not infer one from another.

### AI and autonomous-agent governance

- NIST AI RMF: https://www.nist.gov/itl/ai-risk-management-framework
- NIST Generative AI Profile (NIST AI 600-1): https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf
- NIST's site records a draft Super Intelligence Risk Management Framework 2.0 released 9 December 2026 for public comment. It is a draft and should be monitored, not treated as a final compliance standard: https://www.nist.gov/itl/si-risk-management-framework

AMMB agent controls should include: scoped identity; explicit tool allowlists; least privilege; tenant-bound context; approval for consequential actions; atomic spend/time/action budgets; idempotency; sandboxing; prompt-injection isolation; provenance for retrieval; data minimization; durable audit; human handoff; emergency stop; post-deployment monitoring; incident response and safe decommissioning.

No agent should independently make marriage decisions, override member consent, approve identity verification, suppress safety reports, or execute irreversible privacy/payment actions without the required human and policy controls.

## 4. Privacy and jurisdiction launch matrix

Initial jurisdiction watchlist; this is not exhaustive and does not establish legal compliance.

| Jurisdiction | Primary framework / authority to validate | AMMB launch work |
|---|---|---|
| EU / EEA | GDPR; national supervisory authorities | Lawful basis, special-category data analysis, DPIA, rights, transfers, processor contracts, breach response |
| United Kingdom | UK GDPR and Data Protection Act 2018; ICO | UK representative/establishment analysis, rights, transfers and direct-marketing rules |
| Uganda | Data Protection and Privacy Act 2019; Personal Data Protection Office | Controller/processor registration applicability, cross-border transfers, security and rights |
| Nigeria | Nigeria Data Protection Act 2023; NDPC | Lawful basis, DPIA where required, controller obligations, transfers and breach handling |
| Kenya | Data Protection Act 2019; ODPC | Registration applicability, sensitive data, impact assessments and transfers |
| Ghana | Data Protection Act 2012; Data Protection Commission | Registration, purpose limitation, security and rights |
| South Africa | POPIA; Information Regulator | Responsible-party duties, special personal information, operator agreements and cross-border transfers |

Before opening each market, create a country launch dossier covering current consolidated law, regulator guidance, registration, data localization/transfer, age assurance, marriage-related records, sensitive/religious data, retention, lawful basis, children/minors exclusion, consumer rules, marketing, payments/tax, incident reporting and local counsel sign-off. Never rely on a single global privacy notice to satisfy every jurisdiction.

## 5. Whole ecosystem capability map

The research maps to these product and platform domains:

1. Identity, registration, verification, MFA and recovery.
2. Member profile, preferences, consent, privacy and data rights.
3. Search, discovery, eligibility, matching and saved searches.
4. Introductions, requests, acceptance/decline and meeting coordination.
5. Wali/family invitations, delegated review, scopes, expiry and revocation.
6. Messaging, voice/video, media, notifications and abuse controls.
7. Trust, safety, blocking, reporting, moderation, appeals and evidence.
8. Bureau staff, case management, support and operational workflows.
9. Tenant, chapter, mosque/community directory and event management.
10. Membership, entitlements, invoices, payment, refund and ledger.
11. MAC/MAD configuration, secret references, provider adapters, environment sync, deployment registry, releases and rollback.
12. Autonomous agent, tool registry, memory/RAG, policy, approvals, sandbox, budgets, human handoff and observability.
13. Data platform, migrations, audit/outbox, backups, restore, retention and erasure.
14. Globalization, localization, accessibility, legal controls and country rollout.
15. Platform engineering, CI/CD, supply-chain security, monitoring and incident response.

## 6. Implementation status and evidence boundaries

Round326 and the current implementation-status register remain the canonical detailed inventory. The repo contains selected source-level lifecycle helpers/contracts for profiles, discovery, introductions, Wali/family consent, verification, safety/moderation, notifications, chapters/events, messaging/media, billing/refunds, tenant lifecycle, account security and autonomous-agent execution.

Recent verified agent work:
- PR #300 merge `bda5aa9873ab5f3731585ba66e50b2725d8790d8`: running cancellation waits for acknowledgement from the lease-owning worker.
- PR #301 merge `6159527fe7cde416aee08d211d399b217a0ba597`: system-only expiry transition for overdue approved runs.
- PR #302 merge `fc08d10b3b7ff30452874edf5e4a9fa02ca713ca`: README, docs index and implementation-status links updated; applicable tenant/privacy and recovery-governance jobs passed.

These are not a live authenticated autonomous agent. Durable scheduler/reaper, transactional state/audit, distributed fencing, process interruption, sandboxed provider tools, budgets and authenticated runtime remain outstanding.

## 7. Priority workstreams and acceptance gates

| Priority | Workstream | Required evidence |
|---|---|---|
| P0 | Historical recovery | Exact parent/patch hashes, sequential replay, complete manifests and independent byte comparisons |
| P0 | Frontend integration | Complete recovered routes/components, authenticated role journeys, accessibility tests |
| P0 | Backend/runtime | Reproducible install/build, API bootstrap, migrations, MongoDB, workers and integration tests |
| P0 | Tenant/security/audit | Server-derived tenant scope, negative isolation tests, transactional audit/outbox, CSRF/CSP and session controls |
| P0 | Agent runtime | Durable scheduler, transactional lifecycle, worker fencing/cancel recovery, sandbox, budgets, human approvals and kill switch |
| P1 | Privacy and safety | Export/erasure, retention, evidence custody, moderation/appeals and incident drills |
| P1 | MAC/MAD | Secret vault, provider-independent registry, adapters, sync, staged release and rollback |
| P1 | Communications | Authenticated messaging, media custody, provider delivery, block/report enforcement |
| P1 | Commercial | Payment provider, verified webhooks, idempotency, ledger and reconciliation |
| P1 | Global operations | Country dossier, RTL/localization, accessibility and country launch sign-off |

The user's 97 requirements and 26 workstreams must remain traceable to a named owner, source path, acceptance test, CI evidence, runtime evidence and release decision. A module is only "operational" after its authenticated runtime and failure paths are demonstrated.

## 8. Recovery and release blockers retained

- Round20 / Round23 / Iteration16 reconciliation remains P0.
- Round68, Round72–76, Round129–131 and Round161–163 payloads remain recovery targets; only exact artifact evidence may authorize replay.
- PR #149 Round221 CSRF patch remains draft because the repository artifact hash differs from the reported replay-tested blob hash.
- PR #59 / #60 audit lineage candidates remain evidence-only pending source replay and conflict resolution.
- PR #43 contains partial Round29 evidence only and must not be promoted into application paths.
- PR #37 is a design candidate, not an implementation.

**Production remains NO-GO** until complete source integration, reproducible build, authenticated API/worker runtime, tenant/privacy/security acceptance, accessibility, staging E2E and operational rollback are verified.

## 9. Sources

- OWASP ASVS 5.0.0: https://asvs.owasp.org/
- OWASP Top 10 2025: https://owasp.org/Top10/2025/
- OWASP API Security Project: https://owasp.org/www-project-api-security/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- NIST AI RMF: https://www.nist.gov/itl/ai-risk-management-framework
- NIST GenAI Profile: https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf
- NIST SI RMF 2.0 draft notice: https://www.nist.gov/itl/si-risk-management-framework
- EU GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj
- Muzz public app listing (vendor claims): https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp

No secrets, credentials or member data are included.


## Round341 — primary-source research verification addendum (20 December 2026)

This addendum records a fresh primary-source review of selected global benchmark, security, accessibility and privacy references. It does not replace the country-by-country legal dossier requirement or independently validate vendor claims.

### Product benchmark — current vendor-described trust features

Muzz's public Apple App Store and Google Play listings describe selfie verification, optional ID verification, profile/photo privacy controls, chaperone/Wali participation, targeted filters and voice/video features. These are vendor-published descriptions and should be treated as competitor feature claims, not independently tested performance:
- Apple App Store: https://apps.apple.com/us/app/muzz-where-muslims-marry/id969997496
- Google Play: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp

AMMB implication: benchmark the complete trust journey, but differentiate through bureau accountability, auditable member/Wali permissions, clear revocation, human case ownership and enforceable privacy controls. Do not copy any competitor's sensitive-data defaults without a privacy/legal assessment.

### Security and accessibility source check

- OWASP confirms ASVS 5.0.0 as its stable release (published 30 May 2025): https://asvs.owasp.org/ . Its release page distinguishes stable 5.0.0 from the continuously changing bleeding-edge branch: https://github.com/OWASP/ASVS/releases .
- OWASP Top 10:2025 is the current awareness edition. OWASP recommends using ASVS for comprehensive, testable security requirements rather than claiming the Top 10 alone proves coverage: https://owasp.org/Top10/2025/ .
- WCAG 2.2 is a W3C Recommendation dated 12 December 2024. W3C encourages using the latest WCAG version for new and updated accessibility work: https://www.w3.org/TR/wcag/ .

AMMB engineering consequence: maintain a versioned ASVS control-to-test map; include API object/property/function authorization, abuse/resource limits, secure design and supply-chain controls; and use WCAG 2.2 AA as the product accessibility target, including keyboard, focus, accessible authentication, responsive reflow and Arabic RTL verification.

### Privacy and jurisdiction source check

- EU GDPR official consolidated legal text: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- UK Government overview identifies UK GDPR and Data Protection Act 2018: https://www.gov.uk/data-protection
- Kenya ODPC lists the Data Protection Act 2019 and related 2021 regulations: https://www.odpc.go.ke/data-protection-laws-kenya
- Nigeria NDPA 2023, Uganda PDPA 2019, Ghana DPA 2012 and South Africa POPIA remain in the jurisdiction matrix and require fresh regulator/legal-source validation in each launch dossier.

AMMB must specifically assess whether religious affiliation, family/Wali information, marriage intentions, verification evidence and communications constitute sensitive/special-category or otherwise high-risk personal data in each applicable jurisdiction. Legal basis, DPIA/impact assessment, controller/processor roles, transfers, retention, rights and breach response require local legal review before launch.

### Research quality and unresolved questions

- Competitor comparisons are feature-level desk research; no controlled product testing, market-share validation, pricing audit or independent security audit is claimed.
- Jurisdiction coverage is an initial launch watchlist, not a complete worldwide legal register.
- The standards list is a design/verification baseline, not evidence that AMMB conforms.
- New market entry requires local counsel and regulator-source checks immediately before launch because laws and guidance can change.

### Round341 source references

1. Muzz Apple App Store listing: https://apps.apple.com/us/app/muzz-where-muslims-marry/id969997496
2. Muzz Google Play listing: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
3. OWASP ASVS: https://asvs.owasp.org/
4. OWASP ASVS release history: https://github.com/OWASP/ASVS/releases
5. OWASP Top 10:2025: https://owasp.org/Top10/2025/
6. W3C WCAG 2.2: https://www.w3.org/TR/wcag/
7. EU GDPR: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
8. UK data protection legislation: https://www.gov.uk/data-protection
9. Kenya ODPC laws: https://www.odpc.go.ke/data-protection-laws-kenya

**Release status unchanged: PRODUCTION NO-GO.**
