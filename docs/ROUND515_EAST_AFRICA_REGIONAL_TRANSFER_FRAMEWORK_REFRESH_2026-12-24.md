# Round515 — East African regional transfer framework and jurisdictional controls refresh — 24 December 2026

**Baseline:** `2ec3b38a43991f8ad52b70e03ba60b0af522f568`

## New primary-source research

### East African Community regional framework

The EAC's late-2026 work is progressing toward a regional framework and proposed Bill for trusted cross-border data flows. The EAC report describes experts developing a legislative scheme and a drafting/consolidation target of 15 February 2027. This is a proposal/drafting process, not an enacted EAC-wide transfer permission or a replacement for national laws.

Sources:
- EAC, *EAC Advances Regional Framework for Trusted Cross-Border Data Flows and Data Protection*: https://www.eac.int/eadrip-news-updates/eardip-press-releases/3625-eac-advances-regional-framework-for-trusted-cross-border-data-flows-and-data-protection
- EAC, 25 June 2026 regional framework validation: https://www.eac.int/eadrip-news-updates/eardip-press-releases/3554-eac-advances-development-of-regional-framework-for-secure-cross-border-data-flows-to-power-east-africa-s-digital-economy

### IGAD regional mechanism

IGAD reported on 13 December 2026 that a 14–16 December workshop was planned with DPAs from seven member states to examine a proposed common mechanism. The report describes SCCs as a practical approach for consideration and identifies piloting and further validation as next steps. It does not establish that an IGAD-wide mechanism is already in force or that SCCs alone satisfy every national transfer rule.

Source:
- IGAD, *IGAD Convenes Regional Data Protection Authorities to Advance a Common Framework for Cross-Border Data Transfers* (13 December 2026): https://igad.int/igad-convenes-regional-data-protection-authorities-to-advance-a-common-framework-for-cross-border-data-transfers/

### Kenya

The ODPC's September 2026 *Guidance Notes for Cross-border Data Transfers* describe legal instruments containing appropriate safeguards, standard clauses, recipient identification, onward-transfer restrictions, rights, security, audit and deletion/return terms, alongside DPIA obligations for high-risk processing. The engineering control must store the actual instrument/version and destination/recipient facts, not merely a generic checkbox stating "SCCs applied".

Primary source:
- Kenya ODPC, *Guidance Notes for Cross-border Data Transfers* (2026): https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf

### Uganda

Uganda's Data Protection and Privacy Regulations, Regulation 30, distinguishes processing/storage outside Uganda from a subsequent transfer to or processing in a third country. Regulation 30(2) expressly refers to the data subject's express consent for that subsequent third-country transfer. This needs to remain a distinct onward-transfer event and evidence requirement in the product model.

Primary source:
- Uganda PDPO, *Data Protection and Privacy Regulations, 2021*, Regulation 30: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf

The 2025 PDPO decision clarification, as reported by counsel, says advance permission for each transfer is not required, while transfer basis/safeguard records must be maintained. That clarification must not be misread as removing Regulation 30's distinct subsequent-transfer condition.

### Nigeria

Nigeria's NDPC guidance and NDPA transfer provisions require a documented transfer route such as adequacy, approved instrument or another statutory basis, with records of the transfer basis and adequacy. Consent-based fallback conditions include informing the data subject of risks where adequacy is absent. This reinforces the need for jurisdiction-specific, versioned rule evaluation rather than a global consent toggle.

Primary source:
- Nigeria Data Protection Commission, *Nigeria Data Protection Act General Application and Implementation Directive 2025*, Schedule 5: https://ndpc.gov.ng/wp-content/uploads/2025/07/NDP-ACT-GAID-2025-MARCH-20TH.pdf

## Engineering consequences for AMMB

1. Keep each country rule independently versioned with source, effective date, scope, regulator, and review date.
2. Model initial transfer and every onward transfer as separate events with distinct recipients, destination countries, purposes, data categories, processors, legal instruments and approval/consent evidence.
3. For Kenya, retain the actual safeguard instrument and clauses, recipient identity, onward restrictions and DPIA linkage where required.
4. For Uganda, make subsequent third-country transfer an explicit event with express-consent evidence where Regulation 30(2) applies.
5. For Nigeria, record the statutory route and adequacy/instrument evidence; consent fallback must capture the informed-risk notice and unwithdrawn status where applicable.
6. Treat EAC and IGAD regional frameworks as proposals/development work until formally adopted, effective and applicable. Do not silently substitute them for national rules.
7. Fail closed on missing recipient, destination, rule version, instrument, approval, consent or onward-transfer evidence when the applicable rule requires it.
8. Enforce these controls at every data egress path, including API, workers, object storage, analytics, AI/RAG, support exports, backups and third-party integrations.

## Current implementation boundary

PR #547/#549/#550 protect selected persistence-level ownership and transfer-scope identities. They do not provide the complete authenticated transfer registry, country-rule engine, recipient-chain graph or universal egress enforcement. Issue #453 remains a key implementation target.

## Whole ecosystem scope

The canonical 18 research domains and 16 parallel delivery tracks remain unchanged. Market/competitor, safeguarding, authentication, sensitive profile privacy, matching, introductions/Wali, verification/moderation, messaging/media, payments, chapters/services, privacy rights, AI/RAG, MAC/MAD, accessibility/localization, observability and disaster recovery continue to require implementation and evidence. This research addendum is not legal advice or production acceptance.

**Release status:** Production **NO-GO**. All 97 requirements remain **UNVERIFIED — NOT ACCEPTED** until row-level evidence and acceptance are complete.
