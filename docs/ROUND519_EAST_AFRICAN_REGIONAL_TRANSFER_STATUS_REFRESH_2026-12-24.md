# Round519 — East African regional transfer developments and Kenya–EU adequacy status

**Research date:** 24 December 2026  
**Repository baseline:** `ee80792a6b7ed297d672339bd9daeaded8fff18b`

## Primary-source developments

### East African Community — proposed regional Bill

The EAC Secretariat reported on 23 November 2026 that Partner State legislative drafters and data-protection/cybersecurity experts met in Moshi from 17–21 November to advance the proposed EAC Bill on Cross-Border Data Flows and Data Protection. The meeting produced a legislative scheme; the Secretariat said clause-by-clause drafting and consolidation were to be fast-tracked toward 15 February 2027. The report describes a proposed Bill and drafting work, not an enacted regional law or presently operative transfer permission.

Primary source: [EAC, 23 November 2026](https://www.eac.int/eadrip-news-updates/eardip-press-releases/3625-eac-advances-regional-framework-for-trusted-cross-border-data-flows-and-data-protection).

### IGAD — proposed common mechanism

IGAD reported on 13 December 2026 that a 14–16 December Nairobi workshop would examine a common regional mechanism, including Standard Contractual Clauses as a possible approach. Its 16 December report says regulators discussed applicability under national laws, alternatives, pilot countries/corridors, institutional roles and next steps. This is progress toward a proposed pilot and regional alignment, not evidence that a common SCC mechanism has already become legally recognised or universally operative in all participating states.

Primary sources: [IGAD, 13 December 2026](https://igad.int/igad-convenes-regional-data-protection-authorities-to-advance-a-common-framework-for-cross-border-data-transfers/) and [IGAD, 16 December 2026](https://igad.int/igad-concludes-regional-workshop-to-advance-a-common-framework-for-cross-border-data-transfers/).

### Kenya ODPC — 2026 transfer guidance

The ODPC's 2026 Guidance Notes apply to entities handling personal data in Kenya and transfers outside Kenya. They explain the statutory framework, transfer conditions and safeguards and are complementary guidance, not a replacement for the Act or General Regulations. AMMB's transfer register should preserve the applicable instrument, recipient, onward-transfer conditions, security, rights and evidence rather than relying on a generic regional flag.

Primary source: [ODPC Guidance Notes for Cross-border Data Transfers (2026)](https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf).

### Kenya–EU adequacy discussions — status caution

A 19 November 2026 legal-sector report says technical discussions on a mutual Kenya–EU adequacy arrangement concluded and formal adoption steps were to follow. That report explicitly says formal implementation had not started. No adequacy decision should be treated as adopted or effective on this evidence. Until an official adoption decision is verified from the competent EU and Kenyan authorities, continue to assess transfers under existing safeguards and Kenya's ODPC guidance.

Secondary status source: [Bowmans, 19 November 2026](https://bowmanslaw.com/insights/kenya-personal-data-without-borders-what-the-kenya-eu-adequacy-deal-means-for-your-business/). This is not a substitute for an official adequacy decision.

## AMMB engineering consequences

1. Keep EAC and IGAD instruments in a monitored `proposed / consultation / pilot` state until official adoption, scope, effective date and national implementation are verified.
2. Do not infer intra-EAC or IGAD-wide permission from a regional workshop or draft Bill.
3. Model transfer routes by origin, destination, recipient, processor/subprocessor chain, purpose, data categories, legal basis, safeguard instrument/version, effective dates and onward-transfer constraints.
4. Keep separate evidence for initial overseas processing/storage and later onward transfer events.
5. For Kenya–EU, do not switch to an adequacy pathway until the formal decision is located, adopted, effective and applicable to the actual recipient and data flow.
6. Apply egress controls to APIs, workers, storage, analytics, AI/RAG, support exports, backups and integrations.
7. Require local counsel/regulatory review for country-specific legal conclusions before production processing.

## Implementation classification

This round is a research refresh and engineering requirement update. It does not claim that a transfer registry, universal egress enforcement or legal clearance is operational. Issue #453 remains a key implementation gate. Production remains **NO-GO** until country-specific rules, actual recipients/instruments and runtime enforcement are verified.
