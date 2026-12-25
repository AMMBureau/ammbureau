# Round567 — Kenya AI governance, Uganda offshore processing and EU–Kenya adequacy status

**Research checkpoint:** 24 December 2026  
**Scope:** primary-source refresh for AMMB's AI/data-transfer architecture. This is research, not legal advice or launch clearance.

## 1. Kenya ODPC AI Guidance Note (November 2026 publication; document footer identifies 2027)

The ODPC's AI Guidance Note treats AI use involving personal data as subject to Kenya's Data Protection Act and its existing requirements. Its cross-border section specifically identifies overseas AI inference as a personal-data transfer even where the transfer is transient. It calls for assessment and documentation of destination jurisdictions and the data categories, purpose, provider use (including model training), destination law/practice, safeguards, encryption/pseudonymisation or in-country processing, and practical data-subject rights/redress.

The guidance also calls for written processor arrangements with AI vendors; clear rules on whether submitted personal data may be used for provider model training; human review where AI makes or materially contributes to decisions affecting people; minimisation of inference/training inputs; monitoring for bias and drift; and incident response, including the guidance's 72-hour ODPC notification reference where applicable.

**AMMB consequence:** all model inference, embeddings, retrieval, translation, summarisation, moderation, analytics and agent tool calls that expose personal data must be treated as potential egress. Add a provider/model inventory with owner, purpose, data categories, training-use setting, subprocessors, processing regions, retention, transfer basis, safeguards, human review and exit controls. Default to no model training on member content absent a documented lawful basis and explicit contractual authorisation. Block an unapproved provider/destination before any sensitive data is sent.

## 2. Kenya ODPC Cross-Border Data Transfer Guidance (2026)

The ODPC's 2026 guidance describes written recipient agreements and transfer records, including recipient-country identification, verification/audit access, security, breach cooperation, processing records, return/deletion at termination, and the legal transfer condition relied upon. The AMMB transfer registry should store the executed instrument and recipient, not merely a generic "adequate" boolean.

**AMMB consequence:** model each data flow separately, including cloud hosting, backups, support access, telemetry, email/SMS, payment processors, AI vendors and onward subprocessors. Require evidence, review dates and change triggers before enabling a route.

## 3. Uganda offshore processing and onward transfer

Uganda's Data Protection and Privacy Act section 19 and Data Protection and Privacy Regulations 2021 regulation 30 address personal data processed or stored outside Uganda. Regulation 30 describes the adequate-protection or data-subject-consent route and separately restricts further transfer/processing in a third country for data processed abroad under that provision.

A July 2025 legal-sector report describing the PDPO's 18 July 2025 decision in *Ssekamwa Frank & 3 others v Google LLC*, Complaint No. 08/11/24/6683, reports that the Office clarified the law applies to foreign entities handling Ugandan citizens' personal data, and that advance approval for each individual transfer is not required; it nevertheless expects records of legal basis, safeguards and justification. Treat the legal alert as secondary reporting of a regulator decision, not a substitute for obtaining the primary decision/order and confirming current registration guidance with PDPO.

**AMMB consequence:** maintain an Uganda-specific rule set; identify Ugandan data subjects and AMMB's controller/processor role; assess registration and DPO obligations with local counsel; record the transfer basis and safeguards; and separately assess third-country onward processing. Do not equate absence of per-transfer prior approval with absence of transfer obligations.

## 4. EU–Kenya adequacy process — not yet an effective adequacy decision

The European Commission's 16 November 2026 joint statement says the EU and Kenya acknowledged convergence and would soon launch the process for adoption of their respective adequacy decisions. The statement describes a process to be launched, not an adopted or effective adequacy decision.

**AMMB consequence:** do not configure Kenya as an EU/EEA adequate destination on the strength of this announcement. Continue using the currently applicable transfer mechanisms and assessments until the European Commission publishes a formal adopted decision with its effective date and scope, and Kenya's corresponding measure is independently confirmed.

## 5. Engineering work items to add to the canonical register

- Maintain an AI system/provider inventory, including embedded AI features and shadow-AI prevention.
- Track model, vendor, region, subprocessor, data categories, training use, retention and deletion.
- Add a preflight transfer decision before outbound inference or any AI-mediated external disclosure.
- Bind provider/model configuration to tenant, purpose, jurisdiction, consent and policy version.
- Require human review for high-impact matching, verification, moderation, eligibility or safety outcomes.
- Preserve prompt/output minimisation, retention limits, redaction and audit evidence without logging sensitive prompt payloads by default.
- Add provider exit, portability, deletion and incident-notification commitments.
- Add tests proving unapproved regions/providers are blocked and that onward transfers are separately evaluated.
- Keep EU–Kenya adequacy as pending until formal adoption and effective date are verified.

## Sources

1. Kenya ODPC, [Guidance Note on Artificial Intelligence](https://www.odpc.go.ke/wp-content/uploads/2026/11/GUIDANCE-NOTE-ON-ARTIFICIAL-INTELLIGENCE-.pdf). The official document's footer identifies it as an ODPC AI Guidance Note | 2027; verify version/date with ODPC when operationalising.
2. Kenya ODPC, [Guidance Notes for Cross-Border Data Transfers](https://odpc.go.ke/wp-content/uploads/2026/04/Guidance-Note-on-Cross-border-Data-Transfers.pdf).
3. Uganda, [Data Protection and Privacy Regulations, 2021 — regulation 30](https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf).
4. Uganda Legal Reform Commission, [Data Protection and Privacy Act — section 19](https://publications.ulrc.go.ug/laws-of-uganda/19/acts/218).
5. DLA Piper Africa / S&L Advocates, [Uganda PDPO offshore-entity compliance alert, 23 July 2025](https://www.dlapiperafrica.com/en/uganda/insights/2025/CLIENT-ALERT) — secondary account of the 18 July 2025 PDPO decision.
6. European Commission, [EU–Kenya joint press statement, 16 November 2026](https://commission.europa.eu/news-and-media/news/joint-press-statement-michael-mcgrath-commissioner-democracy-justice-rule-law-and-consumer-2026-11-16_en).

## Evidence boundary

This addendum does not determine AMMB's legal role, lawful basis, adequacy status, registration requirements or local-law compliance. Obtain primary decision copies and qualified Kenya/Uganda/EU counsel review before enabling affected processing. The transfer registry and universal egress enforcement issue #453 remains open until authenticated server enforcement and runtime tests pass.
