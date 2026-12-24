# Round492 — cross-border transfer regulatory refresh and implementation consequences

**Date:** 24 December 2026  
**Repository baseline:** `8d62aedf648218ce9002e1525446c46494bab959`  
**Scope:** research and engineering requirements only; this report does not grant legal clearance or mark any production requirement accepted.

## Executive findings

### Uganda

The official Data Protection and Privacy Regulations 2021, Regulation 30, sets two routes for processing or storing personal data outside Uganda: demonstrate adequate protection at least equivalent to the Act, or obtain the data subject's consent. Regulation 30(2) separately says personal data processed abroad under those routes must not be further transferred to, or processed in, a third country without the data subject's express consent. The regulation also requires consent to be obtained in a manner and form that takes the nature of the data into consideration.

The PDPO's 2025 decision concerning Google was described by Uganda counsel as clarifying that advance permission from the Office is not required for every individual transfer, but the controller/processor must retain records of the legal basis, safeguards and justification. The legal position must be validated against the primary decision and current regulator guidance before deployment.

Sources:
- [Uganda Data Protection and Privacy Regulations 2021, Regulation 30 (official PDPO PDF)](https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf)
- [Uganda counsel's summary of the PDPO Google decision, 23 July 2025](https://www.dlapiperafrica.com/en/uganda/insights/2025/CLIENT-ALERT)

### Kenya

The ODPC's September 2026 Guidance Notes for Cross-border Data Transfers give practical detail on appropriate safeguards and legal instruments. The guidance discusses recipient-country identification, transfer conditions, party roles, technical and organisational safeguards, onward-transfer restrictions, audit/verification, breach notification, data-subject rights and return/deletion at termination. It also treats DPIA work as an important part of high-risk transfers. Kenya's requirements must not be collapsed into a single generic consent flag; the lawful transfer route and any sensitive-data conditions must be represented explicitly.

Sources:
- [Kenya ODPC, Guidance Notes for Cross-border Data Transfers (September 2026)](https://www.odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf)
- [Kenya ODPC guidelines index](https://www.odpc.go.ke/guidelines-2/)

### Nigeria

The Nigeria Data Protection Act 2023 requires a lawful transfer route and records of the transfer basis and adequacy. The NDPC's GAID 2025 Schedule 5 identifies adequacy decisions, approved Cross-Border Data Transfer Instruments and other lawful bases as transfer grounds. The Act's alternative grounds include consent that has not been withdrawn and was given after information about risks where adequacy is absent, alongside specified necessity/public-interest/legal-claims/vital-interest grounds. Implementations should store which route was relied on and the evidence supporting it rather than treating transfer approval as an unqualified boolean.

Sources:
- [Nigeria Data Protection Act 2023 (official NDPC PDF)](https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf)
- [Nigeria Data Protection Commission, GAID 2025 (official PDF)](https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf)

## Engineering implications for AMMB

1. Keep transfer assessments jurisdiction- and version-specific. Persist the source instrument, rule-set version, decision date, controller/processor role and reviewer evidence.
2. Model each recipient and onward recipient as a distinct edge with country, purpose, data categories, processor/subprocessor role, legal basis, safeguard instrument, retention/return terms and approval evidence.
3. For Uganda, distinguish initial offshore processing/storage consent or adequacy from the separate express-consent requirement for subsequent third-country transfers.
4. For Kenya, preserve the selected transfer route, recipient-country details, appropriate-safeguard instrument and DPIA/necessity evidence where applicable; separately evaluate sensitive-data requirements.
5. For Nigeria, record adequacy, approved instrument or the exact statutory alternative relied upon, including whether consent remains unwithdrawn where consent is the chosen route.
6. Re-evaluate authorization at the actual egress boundary. A stored assessment alone does not prevent an unregistered SDK, email, analytics, support or storage integration from transmitting data.
7. Make transfer changes, consent withdrawal, recipient changes and rule-set expiry invalidate or suspend affected authorization until reassessed.
8. Keep human legal review and documented source provenance for country rules; do not encode counsel-dependent legal conclusions as silent defaults.

## Current implementation boundary

The repository has policy and assessment-model foundations, consent lifecycle validation, onward-transfer evidence fields and strict input validation. These are useful source-level controls. They do **not** yet establish an authenticated transfer registry, complete jurisdiction rules engine, universal egress middleware, provider inventory, durable audit transaction, consent capture/revocation workflow or live multi-tenant MongoDB acceptance. Issue #453 remains open.

The whole application frontend remains a preview workspace, not the recovered full product frontend. The root application build and authenticated full-stack runtime remain unverified. MAC/MAD, live Telegram/agent provisioning, demo-data lifecycle and production deployment remain unaccepted.

## Release and evidence decision

- All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**.
- Production remains **NO-GO**.
- No secret values belong in this report or repository.
- This report is research and engineering guidance, not legal advice or a finding that any transfer is lawful.

## Next implementation work

Continue in parallel on (a) authenticated transfer registry and universal egress enforcement; (b) complete frontend source reconciliation and real API integration; (c) transactional audit/outbox; (d) authenticated data-rights and erasure execution; (e) tenant/database trust-boundary audit; and (f) MAC/MAD secure provisioning. Do not mark any track complete without its defined integration and runtime evidence.
