# Round353 — Salams benchmark and African privacy-source refresh

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Release decision:** **PRODUCTION NO-GO**

## 1. Salams current marketplace benchmark

The Salams Google Play listing was updated on 16 December 2026 and currently describes:
- Separate marriage, friendship and networking positioning.
- Detailed member profiles, including education, career and other personal preference fields.
- Selfie verification.
- Screenshot protection.
- Matching and in-app messaging.
- Paid membership tiers and recurring subscriptions.
- A developer-provided data-safety disclosure that lists location and personal-information categories as collected, messages/app activity/app-performance categories as potentially shared, encryption in transit and a data-deletion request option.

The listing's own scale claims vary across regional storefronts and snapshots. Treat membership, couple and marriage figures as self-reported promotional information, not independently audited market data. Marketplace data-safety disclosures are also developer-supplied and are not an independent security audit.

Primary sources:
- https://play.google.com/store/apps/details?id=com.minderapps.minder
- https://play.google.com/store/apps/details?hl=es&id=com.minderapps.minder
- https://apps.apple.com/us/app/salams-halal-muslim-marriage/id965359176

## 2. Competitor comparison implications

| Capability | Muzz marketplace descriptions | Salams marketplace descriptions | AMMB product requirement |
|---|---|---|---|
| Identity signals | Selfie and optional ID verification | Selfie verification | Separate, evidence-backed verification levels |
| Privacy | Profile/photo controls and screenshot protection | Screenshot protection | Field-level visibility, consent and access logs |
| Family involvement | Optional Wali/chaperone in conversations | Mentions family/Wali preferences and family contact options | Scoped, time-bound, revocable Wali/family delegation |
| Discovery | Detailed filters, travel/global discovery | Detailed profiles and preference filters | Explainable search and privacy-safe eligibility |
| Communication | Text, voice and video | Messaging; other features vary by listing | Safe communications with reporting, retention and abuse controls |
| Commercial | Paid membership tiers | Gold/Diamond subscriptions | Transparent entitlements, renewals, cancellation, refunds and ledger reconciliation |
| Community | Marriage-first positioning with social features | Marriage, friendship and networking | Bureau-led marriage services, chapters, mosque/community partnerships |

This comparison is a product research aid, not a ranking or claim of independently verified competitor security.

## 3. African privacy regulator/source pointers

The launch-country register should link the law and the responsible regulator/authority, not just a generic legal summary.

- **Uganda:** Data Protection and Privacy Act 2019; Personal Data Protection Office (PDPO) within NITA-U. The Data Protection and Privacy Regulations 2021 describe the Office's establishment, functions and register responsibilities. Source: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf
- **Nigeria:** Nigeria Data Protection Act 2023; Nigeria Data Protection Commission (NDPC). The NDPC's annual report identifies its establishment under the 2023 Act. Source: https://ndpc.gov.ng/Files/AnnualReport2023.pdf
- **Kenya:** Data Protection Act 2019; Office of the Data Protection Commissioner (ODPC). The ODPC DPIA guidance describes its mandate to regulate personal-data processing and protect data-subject rights. Source: https://www.odpc.go.ke/wp-content/uploads/2024/02/ODPC-guidance-note-on-Data-Protection-Impact-assessment.pdf
- **Ghana:** Data Protection Act 2012 (Act 843); Data Protection Commission. Official regulator: https://dataprotection.org.gh/
- **South Africa:** Protection of Personal Information Act (POPIA); Information Regulator. Official regulator: https://inforegulator.org.za/
- **EU/EEA:** GDPR and national supervisory authorities. Official Commission overview: https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en
- **United Kingdom:** UK GDPR and Data Protection Act 2018; Information Commissioner's Office. Official regulator: https://ico.org.uk/

These are regulator/source pointers, not a completed legal analysis. Each AMMB market dossier must determine controller/processor roles, lawful bases, special-category data, DPIA requirements, registration, international transfers, retention, rights handling, incident notification, consumer rules and local support requirements. Obtain jurisdiction-specific legal review before launch.

## 4. AMMB acceptance backlog

1. Make verification labels precise: selfie presence, identity-document review, age review and marital-status evidence must be distinct claims.
2. Implement profile-field and image visibility controls with consent receipts and access audit.
3. Build Wali/family invitation, scope, expiry, consent renewal and revocation as first-class workflows.
4. Provide member-accessible data-use and deletion explanations, including messages, media, moderation evidence and backups.
5. Ensure subscriptions disclose recurring terms, cancellation path, refunds and invoice history.
6. Test discovery filters against sensitive-data leakage, proxy discrimination and cross-tenant access.
7. Add local country launch checklists and legal sign-off to MAC/MAD release gates.

## 5. Implementation boundary

The research above does not mean these features are live in AMMB. Existing frontend previews and lifecycle contracts are not accepted as authenticated runtime workflows. All 97 original requirements remain **UNVERIFIED — NOT ACCEPTED** until their source, tests and appropriate runtime evidence are individually accepted. Production remains **NO-GO**.
