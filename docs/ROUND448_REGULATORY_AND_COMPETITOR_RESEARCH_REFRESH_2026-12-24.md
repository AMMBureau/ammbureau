# Round448 — regulatory and competitor research refresh

**Date:** 24 December 2026  
**Scope:** UK transfer-law amendments, African transfer controls and current Muslim-marriage product disclosures.

## Material UK legal update — Data (Use and Access) Act 2025

The UK transfer regime must not be documented simply as an unchanged copy of EU GDPR Chapter V. Schedule 7 of the Data (Use and Access) Act 2025 came into force on 5 February 2026 and amended the UK GDPR transfer chapter. In particular, it replaces the former Article 44 general transfer principle with Article 44A, introduces an Article 45A regulations-based approval route, and provides for transfer restrictions through Article 49A regulations. The legislation text and commencement are available from the official legislation source below.

For AMMB this means:
- MAC/MAD and the transfer registry must distinguish UK GDPR transfer rules from EU GDPR rules.
- A generic "adequacy" boolean is insufficient. The system needs jurisdiction, governing regime, instrument/legal basis, effective date, evidence, recipient, onward-transfer scope and review/expiry.
- The amended UK GDPR Article 46 also requires the controller/processor using appropriate safeguards to act reasonably and proportionately when considering whether the data-protection test is met; the statute defines that test by reference to the protection after transfer. Article 49A permits public-interest restrictions on categories of transfers. Therefore UK records must distinguish Article 45A regulations-based approval from the Article 46 safeguards route and specific Article 49 derogations. The word "adequacy" alone is not a sufficiently precise UK route identifier.
- UK restricted-transfer analysis must determine whether the UK GDPR applies, whether AMMB initiates the transfer, and whether the recipient is a separate legal entity. Remote access by an overseas separate organisation can count; mere routing/transit without access is not necessarily the same.
- The current applicable route must be verified against regulations in force at the time of each transfer. Do not hard-code country adequacy or assume the UK and EU lists are identical.
- Where appropriate safeguards are used, record the applicable instrument and transfer risk assessment. If no valid route applies, deny the transfer.
- The law is not a substitute for counsel review of AMMB's controller/processor roles, group structure, hosting and actual data flows.

Official sources:
- Data (Use and Access) Act 2025, Schedule 7 and amendments to UK GDPR transfer provisions: https://www.legislation.gov.uk/ukpga/2025/18/schedule/7
- Commencement evidence for Schedule 7: https://www.legislation.gov.uk/uksi/2026/82/regulation/2/made
- ICO international transfer overview and three-step test: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/a-brief-guide-to-international-transfers/
- ICO safeguards and transfer risk assessment: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/a-guide-to-international-transfers/how-do-we-comply-with-the-transfer-rules-if-were-initiating-the-restricted-transfer/

## EU/EEA distinction

The EU GDPR Chapter V framework remains separately grounded in Articles 44–49: adequacy decisions, appropriate safeguards and limited derogations, with enforceable rights/remedies and onward-transfer controls. Do not apply the UK-specific Article 44A/45A amendment to EU GDPR. Official source: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/

## African transfer-control research

### Uganda
Regulation 30 of the Data Protection and Privacy Regulations 2021 addresses processing or storage outside Uganda. It requires the controller/processor/data collector to demonstrate adequate protection at least equivalent to the Act or obtain data-subject consent; onward transfers to a third country are separately restricted absent express consent. This should be treated as a specific Uganda rule, not generalized into a universal Africa policy.
Official text: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf

### Kenya
The ODPC's 2026 Cross-border Data Transfers Guidance Notes describe safeguards, legal instruments, onward-transfer provisions, security measures and DPIA expectations. The 2026 Data Protection Policy Guidance also links transfer compliance to sections 48 and 49 and the published transfer guidance. Sensitive personal data requires particular care, including express and unequivocal consent where applicable alongside other safeguards. The applicable route must be assessed against the Act and Regulations rather than assumed from a contract label.
Official sources:
- https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf
- https://odpc.go.ke/wp-content/uploads/2026/07/ODPC-%E2%80%93-Guidance-Note-for-Data-Protection-Policies.pdf

### Nigeria
Sections 42–43 of the Nigeria Data Protection Act 2023 provide for adequacy and alternative transfer conditions. The Act states that absence of a determination does not itself imply adequacy. The NDPC GAID 2025 provides explanatory implementation guidance. AMMB must not treat a generic contractual clause as a blanket approval for all Nigeria-originating transfers.
Official sources:
- https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
- https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf

### South Africa
POPIA section 72 controls transfers of personal information to third parties in foreign countries and includes adequacy, binding corporate rules/agreements and other statutory conditions. The Information Regulator's current guidance and actual transfer facts should be checked for each deployment.
Official Act: https://www.justice.gov.za/legislation/acts/2013-004.pdf

## Competitor product disclosures — product research, not independent validation

Current public product pages reinforce several market expectations:
- Muzz publicly describes detailed marriage filters, profile/photo privacy controls, verification, chaperone support, video/voice communication and a large international audience. Its app-store audience and marriage counts are vendor-provided claims, not independently audited market statistics.
- Salams publicly describes separate marriage/friendship/networking use cases, detailed profiles, selfie verification and screenshot protection.
- Pure Matrimony publicly emphasizes manual profile approval, privacy controls, purpose-led messaging and Wali participation, with community/masjid partnerships.

Public product sources:
- Muzz App Store: https://apps.apple.com/us/app/muzz-where-muslims-marry/id969997496
- Salams App Store: https://apps.apple.com/es/app/salams-halal-muslim-marriage/id965359176
- Pure Matrimony product overview: https://purematrimony.com/muslim-marriage-app
- Pure Matrimony privacy policy: https://purematrimony.com/privacy-policy

## AMMB product and engineering implications

1. Differentiate AMMB through bureau-assisted workflows, regional chapters, family/Wali coordination, transparent verification and safeguarding, not by copying swipe-first engagement alone.
2. Keep marriage intent explicit and separate friendship/community features from marriage introductions and approvals.
3. Build privacy controls around field-level profile visibility, photo consent, access revocation, Wali permissions and retention/deletion.
4. Treat verification as risk-based evidence with human review and appeal; do not imply identity checks guarantee character or marriage suitability.
5. Maintain country-specific legal configuration and processor/recipient registers; do not infer legal adequacy from hosting region or vendor marketing.
6. Ensure product claims and launch messaging distinguish preview/development functionality from live operational services.

## Additional assessment governance control

The transfer assessment model now rejects approval where `createdBy` and `approvedBy` identify the same account. This is a defence-in-depth schema validation rule, not a substitute for service-level role checks, step-up authentication, reviewer independence policy, immutable audit events or transactional approval.

## Implementation boundary

This research updates the legal/product requirements only. It does not certify AMMB's compliance or make PR #452 an operational registry. PR #452 still needs a pinned backend compile path, MongoDB-backed model/index/tenant tests, authenticated services, atomic approvals/audit, expiry/revocation propagation and enforcement at all outbound processing boundaries. Production remains NO-GO.
