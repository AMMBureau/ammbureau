# Round407 — global ecosystem research and assurance refresh

**Date:** 21 December 2026  
**Base:** d79e3a6770cb7ad9f41ea01d454476dc37a323e6  
**Purpose:** update the ecosystem benchmark and correct the AI assurance-standard version reference against current upstream sources.

## 1. Global Muslim marriage market

### Global product benchmark

- **Muzz:** current public app listing describes selfie verification, optional ID verification, profile privacy controls, screenshot protection, chaperone/Wali participation, filters, voice/video and community/social functions. These are vendor-published claims, not independently audited control evidence.
- **Salams:** benchmark Muslim-focused matching, profile discovery, identity/trust, community and subscription journeys; validate the live feature set before treating any claim as fact.
- **Pure Matrimony:** benchmark family- and marriage-intent positioning, privacy, guided introductions and values-led onboarding.
- **Nikah.com / Muslima / SingleMuslim:** benchmark geographic reach, search/filtering, profile management, communications and monetisation; do not infer safety efficacy from marketing copy.

### Africa and regional benchmark

Continue tracking Barakameet, NobleMarriage, Connect Nikah, Linking Hearts, Spouse.ng, Zawaaj, Soulful Match and Nikah.com South Africa, alongside mosque and bureau-based services in Uganda. Publicly available service descriptions are uneven; maintain an evidence grade and date for every capability rather than assuming that a website proves a live, secure service.

### AMMB product strategy

The defensible product opportunity remains a multi-tenant bureau ecosystem joining:

1. Local mosque/bureau identity and assisted member onboarding.
2. Privacy-first profiles, discovery and consent-controlled visibility.
3. Human-reviewed introductions and revocable Wali/family delegation.
4. Verification, reporting, safeguarding, moderation and appeal workflows.
5. Chapters, events and community-service directories.
6. Regional payment and membership operations.
7. Auditable tenant administration, deployment governance and accountable AI assistance.

Do not copy competitor interface patterns that weaken consent, privacy or safeguarding. AI must not autonomously make final consequential eligibility or relationship decisions; provide explanation, human review and contestability.

## 2. Privacy and jurisdictional obligations

### Uganda

Uganda Data Protection and Privacy Regulations 2021, Regulation 30, requires a controller, processor or collector processing/storing personal data outside Uganda to demonstrate adequate protection or obtain data-subject consent. Further transfer to or processing in a third country requires express consent under Regulation 30(2). Obtain specialist review of transfer mechanisms, vendor/subprocessor chains, data residency, onward transfers and evidence before enabling foreign hosting. Confirm the current adequacy notices directly with PDPO; do not assume a country is approved.

The product handles highly sensitive context including religious beliefs and potentially sexual-life data. Apply purpose limitation, minimisation, access restriction, retention schedules, secure deletion, breach response and meaningful rights handling. Verify PDPO registration and applicable reporting obligations for the actual controller/processor roles; this report does not assert AMMB registration or filing.

### Regional and international launch map

For Nigeria, Kenya, Ghana, South Africa, UK and EU, complete a jurisdiction-specific assessment before launch: territorial scope, controller/processor roles, lawful basis, special-category data, DPIA/impact assessment, transfer restrictions, data-subject rights, breach notification, retention, children/age controls, vendor contracts and local representative/registration obligations where applicable. This is a launch checklist, not legal advice or a conclusion that AMMB currently complies.

## 3. AI and application assurance update

### OWASP AISVS version correction

The current OWASP AISVS GitHub upstream now identifies **AISVS 1.01** as the latest stable version and **1.02** as active development. Older repository research that names 1.0 as the latest stable release is stale and should be superseded for new traceability. AISVS provides AI-specific testable controls and must be applied alongside general application security (ASVS), software supply-chain assurance and governance/risk frameworks. Pin the exact version and requirement identifiers in AMMB evidence; do not cite moving main as an immutable standard snapshot.

### AMMB agent assurance mapping

Map requirements to: agent identity and credential rotation; tenant-scoped authorization; tool allowlists and least privilege; prompt/data injection boundaries; model/provider supply chain; memory/RAG access isolation; approval provenance and expiry; atomic budgets; worker lease fencing and cancellation; human handoff; immutable audit evidence; monitoring/anomaly detection; red-team and adversarial testing; kill switch; safe rollback and incident response.

Use AISVS for AI-specific verification, OWASP ASVS for the underlying application, NIST AI RMF / ISO management-system guidance for governance, and relevant privacy and accessibility standards. Do not treat one standard as a substitute for another.

## 4. Evidence and implementation boundaries

- Vendor feature claims are public self-descriptions; not proof of effectiveness, security or regulatory compliance.
- Research alone does not satisfy any of the 97 AMMB requirements.
- Existing AMMB tenant, privacy, notification, chapter and agent modules are source-level lifecycle/contract foundations; they are not proof of authenticated end-to-end production services.
- The current main tree audit recorded 606 entries and found no root package manifest/lockfile, conventional server bootstrap, or conventional API routes tree. The frontend package and preview shell exist. A path audit is not a runtime test.
- Production remains NO-GO until source lineage, reproducible builds, authenticated integration, runtime isolation, operational controls and requirement-level acceptance evidence are complete.

## 5. Sources

- Muzz current Google Play listing: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
- Muzz Uganda App Store listing: https://apps.apple.com/ug/app/muzz-where-muslims-marry/id969997496
- OWASP AISVS project (current version/release status): https://github.com/OWASP/AISVS/
- OWASP AISVS documentation: https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs
- Uganda Data Protection and Privacy Regulations 2021, Regulation 30: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf
- Uganda PDPO: https://pdpo.go.ug/
- Uganda Data Protection and Privacy Act 2019: https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31
- OWASP ASVS: https://asvs.owasp.org/
- NIST AI RMF: https://www.nist.gov/itl/ai-risk-management-framework
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

---

**Acceptance note:** This refresh corrects the AISVS version reference and updates the research baseline. It does not certify competitors, AMMB compliance, implementation completeness or production readiness.


## 6. Historical source-recovery evidence rechecked against Library

A targeted Library search surfaced:
- Round20 offline test/preflight report and Round23 erasure-default remediation report. These describe a substantial recovered candidate, but not a canonical integrated application.
- A Round68 verification summary. It documents route-inventory freshness and authorization-contract checks against an isolated Round67 candidate; it is **not** the missing 322-file Round68 tenant-lifecycle archive.
- The archive manifest and conflicting-path inventory, which are useful provenance evidence but do not themselves resolve source conflicts.
- Round22/continuation records documenting 143 divergent normalized paths, and the need for reviewed file-level merge decisions before importing the recovered application.

No exact 322-file archive payload was surfaced in this targeted search. No Round129–131 or Round161–163 executable payload was verified by this search. These are still separate recovery targets; a summary, manifest, reverse-patch check or evidence-only PR must not be treated as the executable source payload.

Round20 archive-specific offline tests and candidate checksums are useful evidence, but remain scoped to that isolated candidate. They do not prove root dependency installation, a clean production build, a live database/API, browser E2E or deployment readiness.
