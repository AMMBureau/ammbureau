# Round 387 — Global market, privacy and AI governance research refresh

**Research date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Status:** Research and product-design input only; not legal advice, regulatory clearance, competitor audit or evidence of AMMB compliance.

## Executive changes since the Round 380 checkpoint

This refresh adds current primary-regulator material and a time-sensitive EU AI Act implementation change. It does not replace the wider market, jurisdiction and assurance inventory in [Round 380](./ROUND380_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_AND_EXECUTION_CHECKPOINT_2026-12-21.md).

### 1. Uganda — annual compliance reporting deadline has passed

The Uganda PDPO Knowledge Center continues to publish the notice requiring registered data controllers, data collectors and data processors to submit Annual Data Protection and Privacy Compliance Reports by **23 November 2026**. As this research is dated 21 December 2026, that deadline has passed.

AMMB must verify its actual PDPO registration status, whether it is in scope as controller/collector/processor, whether a report was required, and whether it was filed. Do not claim registration or filing based on this research. If AMMB was required to file and has not, obtain advice from the PDPO or qualified Uganda counsel on remediation and any applicable late-filing process.

The PDPO's 2026 material also stresses continuing accountability evidence, including DPO documentation, policies/notices, training records, DPIAs, audit evidence, records of processing, data-subject rights and breach processes.

Sources:
- PDPO Knowledge Center and 23 November 2026 notice: https://pdpo.go.ug/knowledge-center
- PDPO 2026 reporting notice: https://pdpo.go.ug/media/2024/01/Data-Controller-Processor-Annual-Compliance-Report-Template.pdf
- PDPO portal: https://pdpo.go.ug/

### 2. Kenya — 2026 cross-border transfer and policy guidance

The ODPC has published 2026 guidance notes for cross-border data transfers and data protection policies. The transfer guidance describes appropriate safeguards, transfer necessity, adequacy or consent routes, written agreements identifying recipient countries, audit access, security, breach cooperation, processing records and return/deletion at termination. The 2026 policy guidance states that sensitive personal data transfers require express and unequivocal consent in addition to applicable safeguards.

AMMB implication: create a provider/subprocessor transfer register covering primary data, backups, telemetry, support access, AI inference, messaging and media; require a documented transfer basis and contract before enabling a provider or tenant in a new country. Treat sensitive marriage-bureau data with elevated safeguards. Validate the exact applicable legal route with Kenyan counsel and the ODPC.

Sources:
- ODPC 2026 Cross-border Data Transfer Guidance: https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf
- ODPC 2026 Data Protection Policy Guidance: https://odpc.go.ke/wp-content/uploads/2026/07/ODPC-%E2%80%93-Guidance-Note-for-Data-Protection-Policies.pdf
- ODPC compliance and registration: https://www.odpc.go.ke/data-protection-compliance/index.html

### 3. Nigeria — NDPA 2023 and GAID 2025

The NDPC's General Application and Implementation Directive (GAID) 2025 provides implementation detail alongside the Nigeria Data Protection Act 2023. Its cross-border transfer schedule identifies adequacy decisions, approved cross-border transfer instruments and other statutory bases; the Act states that absence of an adequacy determination does not itself imply adequacy. GAID material also addresses territorial scope and rights of data subjects connected to Nigeria.

AMMB implication: determine territorial applicability per member/tenant and provider; do not use hosting location alone to decide applicability. Maintain a Nigeria-specific transfer assessment, records and lawful transfer mechanism, and verify the current NDPC instruments before onboarding Nigeria data.

Sources:
- NDPC Nigeria Data Protection Act 2023: https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
- NDPC GAID 2025: https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf
- NDPC 2026 implementation workshop (evidence of current regulator implementation activity): https://forms.ndpc.gov.ng/ndp-act-2023-gaid-2025-implementation-workshop/

### 4. Ghana — controller/processor registration

The Ghana Data Protection Commission's current registration and renewal guidance states that entities processing personal data—including controllers, processors, foreign companies and public/private organisations—must register under section 27(1) of the Data Protection Act 2012 (Act 843).

AMMB implication: before serving Ghana-based members or processing Ghanaian personal data, assess the applicable DPC registration obligations for AMMB and relevant processors, and document renewal and evidence ownership.

Source:
- Ghana DPC registration and renewal guidelines: https://dpc.gov.gh/about/registration/

### 5. South Africa — POPIA prior authorisation screening

The Information Regulator's eServices guidance describes prior authorisation under POPIA section 57 for specified higher-risk processing, including certain transfers of special personal information or children's information to third parties in foreign countries without adequate protection.

AMMB implication: include a POPIA section 57 screening step in the South Africa country launch checklist, especially for sensitive member information and foreign service providers. Do not infer that every cross-border processing activity automatically requires prior authorisation; test the statutory conditions and exceptions.

Sources:
- Information Regulator prior authorisation: https://eservices.inforegulator.org.za/priorauthorisation/
- Information Regulator POPIA overview: https://inforegulator.org.za/popia/

### 6. United Kingdom — updated international transfer guidance

The ICO updated its international transfer guidance on 15 January 2026. It introduces a clearer three-step test for identifying restricted transfers and expands guidance on roles and responsibilities in multi-layered transfer arrangements. Its updated material also addresses appropriate safeguards and transfer risk assessments.

AMMB implication: MAC's provider onboarding and environment registry should record the exporting controller, receiving legal entity, recipient country, subprocessor chain, transfer route, safeguard instrument, transfer risk assessment where required, supplementary measures, and termination/deletion obligations.

Sources:
- ICO update notice: https://cy.ico.org.uk/about-the-ico/media-centre/news-and-blogs/2026/01/updated-guidance-on-international-transfers-published/
- ICO guide to international transfers: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/a-guide-to-international-transfers/
- ICO appropriate safeguards: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/appropriate-safeguards/

### 7. EU AI Act — current application dates must be reflected in AI governance

The European Commission's updated timeline reflects the AI Omnibus changes. As of 21 December 2026:
- AI literacy and prohibited-practice provisions have applied since 2 February 2025.
- General-purpose AI model obligations and governance provisions have applied since 2 August 2025.
- Most AI Act provisions, including applicable transparency requirements, began applying on 2 August 2026.
- The amended timeline moves Annex III high-risk system rules to **2 December 2027** and Annex I product-related high-risk rules to **2 August 2028**.
- New prohibitions relating to non-consensual sexual deepfakes and child sexual abuse material, and the relevant Article 50(2) transition, apply from **2 December 2026**.

AMMB implication: keep an AI system inventory and intended-purpose assessment; document whether member-facing generation, profile/media moderation, matching and staff-support tools are in scope for transparency or other obligations; implement AI literacy, content provenance/labeling where applicable, human review, appealability and prohibited-content safeguards. Do not classify AMMB's matchmaking or agent workflows as high-risk without a documented legal assessment.

Sources:
- European Commission AI Act timeline: https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act
- European Commission AI Act policy page: https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai
- EUR-Lex consolidated AI Act: https://eur-lex.europa.eu/eli/reg/2024/1689/2026-07-27/eng

### 8. Competitive product signals — Muzz listing

Muzz's current Google Play listing describes selfie and ID verification, profile/photo privacy controls, Wali/chaperone participation, targeted filters, messaging and voice/video functionality. These are vendor-described product features and claims, not independent validation of effectiveness or outcomes.

AMMB implication: benchmark these as market expectations, but differentiate through bureau accountability, verified delegation and revocation, explainable consent, human-assisted introductions, community chapters, case management, and tenant-level governance rather than copying feature labels.

Sources:
- Muzz Google Play listing: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
- Muzz matrimony product page: https://muzz.com/us/en/muslim-matrimony/

## Cross-ecosystem architecture actions

1. **Country launch gates:** jurisdiction applicability, regulator registration, DPO/contact ownership, privacy notices, rights workflows, DPIA/PIIA, breach response, retention and transfer basis.
2. **MAC provider onboarding:** data-location map, legal entity and subprocessor inventory, transfer instruments, security review, key management, incident notice, audit rights, deletion/return clauses and offboarding proof.
3. **Member data model:** distinguish ordinary profile data from special/sensitive personal data; capture purpose and lawful basis separately from optional visibility preferences; make consent granular, versioned and revocable.
4. **AI governance:** inventory models/providers, purposes, data inputs/outputs, human oversight, transparency, evaluation, prohibited-use controls, incident reporting and model-change approval.
5. **Member rights and decisions:** export, correction, objection, deletion, retention exceptions, human reconsideration, contestability and auditable outcomes.
6. **Evidence and reporting:** preserve regulator-facing records and proof of controls, not just policy documents or frontend states.

## Implementation status boundary

This research does not implement legal compliance. It does not establish AMMB's regulator registrations, annual filing status, DPIAs, transfer agreements, security certification or AI Act classification. All 97 AMMB requirements remain **UNVERIFIED — NOT ACCEPTED** until mapped to integrated source, tests, runtime evidence and accountable acceptance. Production remains **NO-GO**.

## 9. Muslim marriage market benchmark — current vendor-published feature signals

This is a product-positioning scan, not an independent quality, safety, security, user-outcome or Shariah-compliance audit. Feature descriptions and success metrics below are vendor-published and should be treated as claims until independently validated.

| Platform | Vendor-published product signals | Implication for AMMB |
|---|---|---|
| Muzz | Selfie verification and optional ID verification; photo/profile visibility controls; Wali/chaperone participation; targeted filters; voice/video; screenshot protection claims. | Baseline expectations include layered verification, privacy controls and optional Wali involvement. AMMB should add bureau case accountability, auditable delegated authority and regional operations. |
| Salams | Combines marriage/dating, friendship and networking verticals; swipe-based discovery; broad social/community positioning. | AMMB should remain explicitly marriage-intent and bureau-governed, while chapters and community services can provide a separate, moderated community layer. |
| Pure Matrimony | Vendor describes multi-step profile verification/manual approval, marriage-focused communication, optional Wali chat, detailed profiles and mosque/local matchmaking partnerships. | Strong reference for intentional matching, Wali-friendly journeys and mosque/community relationships. AMMB can differentiate with multi-bureau tenant controls, service workflows, appeals and accountable staff actions. |
| Nikah.com | Vendor describes profile approval, partner preferences, search across multiple parameters, daily matches, shortlist/block tools and privacy controls for contact details. | Benchmark structured search, profile review, member-controlled contact release and shortlist/block lifecycle. |
| LoveHabibi | Positions itself for Arab, Muslim and Arab-Christian singles across international regions, with a broader dating/friendship/marriage positioning. | Benchmark international reach and culturally aware discovery, but maintain AMMB's clearly stated adult marriage-bureau purpose and consent-led eligibility. |

Primary vendor sources:
- Muzz product and safety features: https://muzz.com/us/en/ and https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
- Salams Google Play listing: https://play.google.com/store/apps/details?id=com.minderapps.minder
- Pure Matrimony product/about pages: https://purematrimony.com/about-us and https://purematrimony.com/muslim-marriage-app
- Nikah.com profile approval and search FAQs: https://www.nikah.com/supports/faqHelp and privacy: https://nikah.com/help/privacy
- LoveHabibi: https://www.lovehabibi.com/

### Regional and community-service research watchlist

Continue direct, evidence-led research on Barakameet, MyNikahGuide, NikahNamah, Uganda Muslim Marriage Bureau (including mosque/community operations in Kampala), and Noble Marriage Uganda. These names remain a regional research watchlist; this refresh does not assert current feature sets, market share, registration status, operational quality or endorsements for them.

### Product architecture conclusions

1. **Trust layer:** profile verification must be explainable and layered; selfie/ID checks are signals, not proof of suitability or guaranteed safety.
2. **Consent layer:** profile, photo, contact, family and Wali sharing require separate purposes, granular controls, expiry/revocation and audit history.
3. **Introduction layer:** replace unbounded engagement loops with explicit marriage-intent requests, acceptance/decline, structured next steps, human assistance and outcome tracking.
4. **Wali/family layer:** delegated access must be invited, verified, scoped, visible to the member, revocable and independently auditable; no silent family access.
5. **Bureau layer:** multi-tenant bureau workspaces, staff roles, assignment, SLAs, moderation, complaints and appeals are core differentiators—not optional admin add-ons.
6. **Community layer:** chapters, mosque partnerships, events, education and services should be tenant-scoped, moderated and consent-aware, not mixed into private member discovery by default.
7. **Privacy layer:** minimize disclosure, keep sensitive data out of broad discovery projections, provide rights workflows and human reconsideration of significant automated decisions.
8. **AI layer:** use AI for bounded assistance, safety triage and explainable recommendations under human governance; do not let unreviewed model output make final significant marriage or eligibility decisions.

No competitor's vendor claims establish AMMB compliance or operational acceptance. All 97 requirements remain **UNVERIFIED — NOT ACCEPTED** and production remains **NO-GO**.
