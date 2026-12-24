# Round482 — global market, competitor and regulatory research refresh

**Date:** 24 December 2026  
**Repository baseline:** `84061b81768b118952caaa8aacb114a2c0827597`

## Executive findings

This addendum refreshes two research areas that materially affect the AMMB product: competitor positioning and African cross-border data-transfer governance.

1. Muslim matrimonial competitors increasingly make privacy, verification, reporting, and family/Wali participation visible product capabilities. AMMB should benchmark the workflows, not copy their policies or claims.
2. Uganda's transfer rules and the regulator's 2025 decision should not be collapsed into a simplistic "permission required for every transfer" model. The law and Regulations require a documented legal basis and appropriate safeguards/consent conditions; Regulation 30(2) imposes an express-consent condition for subsequent transfers to a third country. A 2025 PDPO decision reportedly clarified no advance permission is required for each transfer, while records of basis, safeguards and justification must be maintained.
3. Kenya's ODPC published 2026 cross-border transfer guidance, including safeguards, adequacy, necessity and consent pathways, standard clauses and transfer-risk factors. Kenya's sensitive-data transfers require consent plus safeguards under the Act.
4. Existing AMMB cross-border policy is a fail-closed engineering primitive, not a jurisdiction-specific legal rules engine. Its generic `onwardTransfersApproved` boolean does not itself demonstrate the express-consent evidence required for a Uganda onward third-country transfer, nor does it encode Kenya's distinct legal pathways. Issue #453 remains open.

## Competitor landscape — product implications

The following observations are from competitor-owned public pages, not independent testing. Features and claims may change and should be rechecked before a formal benchmark or launch.

| Competitor | Publicly described capabilities | AMMB research implication |
|---|---|---|
| Muzz | Selfie verification, photo blur/privacy controls, Chaperone Mode sharing chat transcripts with a wali, reporting, profile discovery and messaging | Benchmark verification UX, photo visibility controls, family participation, reporting and consent around transcript sharing |
| Pure Matrimony | Wali involvement with member permission, Wali verification, monitored/joinable conversations with permission, manual profile verification, purpose-limited messaging | Benchmark granular delegated access, revocation, evidence and family permissions |
| SingleMuslim | Free registration/browsing with paid messaging features; its terms state adult membership; privacy/security and member responsibility are described in its policies | Benchmark tier design and assess whether responsibility language adequately supports platform safeguarding |

### Product differentiation opportunities

- Bureau-assisted and chapter-based matchmaking with accountable human case ownership.
- Explicit consent scopes and revocable Wali/family delegation.
- Configurable modesty and privacy controls that do not force unnecessary disclosure.
- Transparent verification states: verified, pending, not verified, expired, disputed.
- Independent moderation appeals and safety escalation.
- African-first payment, language, chapter and support workflows.
- No claim that matching or marriage outcomes are guaranteed.

## Uganda — data protection and cross-border transfer research

Primary legal source: [Uganda Data Protection and Privacy Act, Cap. 97](https://ulii.org/sw/akn/ug/act/2019/9/eng%402023-12-31). Section 19 addresses processing or storage outside Uganda, requiring adequate protection at least equivalent to the Act or data-subject consent. The [Data Protection and Privacy Regulations 2021, Regulation 30](https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf) further addresses processing/storage outside Uganda and subsequent third-country transfers. Regulation 30(2) says personal data processed outside Uganda under the preceding provision must not be further transferred to, or processed in, a third country without the data subject's express consent.

A 23 July 2025 legal update describing the PDPO's 18 July 2025 decision in *Ssekamwa Frank & 3 others v Google LLC*, Complaint No. 08/11/24/6683, reports that the PDPO clarified that advance permission is not required before each cross-border transfer or storage event; controllers/processors should maintain records of the legal basis, safeguards and justification for inspection. See [DLA Piper Africa / S&L Advocates client alert](https://www.dlapiperafrica.com/en/uganda/insights/2025/CLIENT-ALERT).

**Engineering consequences for AMMB**
- Maintain a transfer inventory with controller/processor role, origin, destination, recipient, purpose, categories, systems and onward-transfer chain.
- Record the actual legal basis, safeguard/instrument, recipient contract, security assessment, review authority, rule-set version and evidence.
- Distinguish an initial transfer from subsequent onward transfers to a third country.
- For Uganda Regulation 30(2), capture explicit consent evidence for the onward transfer itself where applicable; a generic boolean approval must not substitute for the consent record.
- Store evidence references and timestamps; do not put raw identity documents or secret values in audit metadata.
- Provide expiry, revocation, recipient changes and egress-blocking controls.
- Route legal interpretation and country adequacy determinations through qualified counsel and current regulator notices.

## Kenya — 2026 ODPC guidance

The [ODPC Guidance Notes for Cross-border Data Transfers (2026)](https://www.odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf) describe pathways including appropriate safeguards, adequacy, necessity and data-subject consent. They discuss binding legal instruments, standard clauses for controller-to-controller and controller-to-processor transfers, and assessment of destination law, data sensitivity, enforceability, technical/organizational safeguards, onward transfers and effective remedies.

The [Kenya Data Protection Act 2019](https://www.odpc.go.ke/wp-content/uploads/2024/02/TheDataProtectionAct__No24of2019.pdf) includes additional requirements for sensitive personal data transferred outside Kenya, including consent and appropriate safeguards. The 2021 General Regulations address necessity, consent and subsequent transfers.

**Engineering consequences**
- Do not use a single generic cross-border rule for all African jurisdictions.
- Represent jurisdiction, data category sensitivity, transfer purpose, legal basis, safeguard instrument, necessity assessment and onward-transfer permissions as versioned evidence.
- For sensitive categories, make the applicable consent and safeguard conditions explicit.
- Track regulator guidance and rule-set effective dates; a policy version alone is not a legal determination.

## Global product, privacy and AI research domains to continue

1. Market sizing, member segments and marriage-bureau economics.
2. Competitor features, trust signals and pricing models.
3. Country-specific legal obligations and regulator guidance.
4. Adult eligibility, consent, non-coercion and safeguarding.
5. Identity proofing, MFA, passkeys and account recovery.
6. Profile privacy, sensitive data and photo visibility.
7. Discovery fairness, ranking explainability and abuse resistance.
8. Wali/family permissions, expiry and revocation.
9. Verification evidence, moderation and independent appeals.
10. Messaging safety, encryption, media scanning and reporting.
11. Subscription fairness, refunds, payment security and entitlement enforcement.
12. Multi-tenant chapters, staff roles and auditability.
13. Data rights, retention, legal holds, deletion and backup propagation.
14. AI agent permissions, human oversight, prompt injection and budget controls.
15. Tenant-isolated RAG, provenance and source deletion.
16. MAC vault, provider adapters, environment synchronization and release control.
17. MAD demo-data ownership, visibility and complete cleanup.
18. Accessibility, localization, observability, incident response and disaster recovery.

## Implementation and acceptance boundary

The current main branch contains selected frontend preview code, Mongoose models, tenant/query safety helpers, privacy projection, data-rights lifecycle primitives, cross-border policy/assessment primitives, and tests. The data-rights lifecycle helper is not the authenticated canonical server workflow; the transfer policy is not a persistent registry or universal egress interceptor.

No legal approval, full application operational status, production readiness or completed 97-requirement acceptance is implied by this research refresh.

## Active repository follow-ups

- #453 — authenticated transfer assessment registry and universal egress enforcement.
- #420 — independent privacy review in canonical data-rights workflows.
- #6 — reproducible install and production build.
- #47 — map all 97 requirements to source and evidence.
- #91 — recover, reconcile and operationalise the complete frontend.
- #160 — historical archive payload recovery.
- #54 — Round20/Iteration16 concurrency and security reconciliation.
- #110 — MAC provider-independent deployment control plane.
- #90/#103 — autonomous agent and Telegram integration.

## Sources

- Uganda Data Protection and Privacy Act, Cap. 97: https://ulii.org/sw/akn/ug/act/2019/9/eng%402023-12-31
- Uganda Data Protection and Privacy Regulations 2021, Regulation 30: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf
- Uganda PDPO decision summary, 23 July 2025: https://www.dlapiperafrica.com/en/uganda/insights/2025/CLIENT-ALERT
- Kenya ODPC Guidance Notes for Cross-border Data Transfers, September 2026: https://www.odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf
- Kenya Data Protection Act 2019: https://www.odpc.go.ke/wp-content/uploads/2024/02/TheDataProtectionAct__No24of2019.pdf
- Muzz safety, verification and Chaperone Mode: https://muzz.com/us/en/help/getting-started/how-is-muzz-halal/
- Muzz Chaperone Mode help: https://muzz.com/us/en/help/muzz-101/how-do-i-include-a-chaperone-on-muzz/
- Pure Matrimony terms and Wali feature: https://purematrimony.com/terms-and-conditions
- Pure Matrimony public product description: https://purematrimony.com/about-us
- SingleMuslim membership: https://singlemuslim.com/pages/helpandsupport/detail/whatisgoldmembership/Membership%20Packages
- SingleMuslim privacy/security: https://singlemuslim.com/page/privacy_security

Research note: competitor feature statements are self-published claims; no independent account testing was performed. Legal summaries require local counsel review before product rules or transfer decisions are finalized.
