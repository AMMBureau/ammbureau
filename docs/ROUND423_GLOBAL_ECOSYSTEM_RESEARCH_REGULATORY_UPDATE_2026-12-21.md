# Round423 — global ecosystem research and regulatory update

**Date:** 21 December 2026  
**Repository baseline:** `main` at `2f90963fb567473af1fef2376723675da3bc08f6`  
**Purpose:** supplemental research update to Round420. This document adds newly rechecked primary-source findings and translates them into AMMB design and launch actions. It is not legal advice or a compliance attestation.

## 1. Global Muslim marriage product benchmark

### Muzz
The current Google Play listing advertises selfie and ID verification, profile visibility controls, private photos, Wali/chaperone participation, location/interests/profession/language/education filters, voice and video features. Its claims are vendor statements and are not independent validation of verification quality, moderation outcomes, marriage outcomes or privacy controls.
- Listing: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp

### Pure Matrimony
The current Google Play listing positions the service around serious marriage intent, compatibility values, faith-based search, Wali/family support, moderated communication and privacy/reporting features. The listing claims over 400,000 practising Muslims have joined since 2010; that is a vendor claim, not independently audited user or marriage data.
- Listing: https://play.google.com/store/apps/details?id=com.purematrimony.purematrimonyapp

### Competitive implications for AMMB
AMMB should not compete only on filters or a larger discovery catalogue. Prioritise a bureau-operated and auditable marriage journey:
- Member-controlled profile disclosure and consent history.
- Wali/family participation that is explicitly delegated, scoped, revocable and never overrides the member's rights.
- Human-led matchmaker accountability and clear introduction states.
- Independent identity/verification review, appeal rights and evidence retention limits.
- Reporting, blocking, safeguarding and moderation escalation.
- Transparent AI assistance with human approval for consequential actions.
- Community/chapter operations and local support.
- Export, correction, erasure and complaint workflows.

Benchmark every competitor across the same dimensions and capture country, platform, observation date, source URL, exact vendor claim and whether independently verified. Do not infer feature availability in Uganda from a global app listing.

## 2. Uganda — PDPO annual report deadline and Regulation 50

The PDPO Knowledge Center currently displays a public notice requiring registered data controllers, data collectors and processors to prepare and submit annual compliance reports by **23 November 2026**. The PDPO notice says the reporting cycle applies to organisations registered by 31 May 2026.
- PDPO Knowledge Center: https://pdpo.go.ug/knowledge-center

The PDPO's older Guidance Note on the Annual Data Protection and Privacy Compliance Report explains Regulation 50: a registered organisation submits the report within 90 days after the end of each Government financial year (1 July–30 June), covering complaints and data breaches, among other expanded reporting content.
- Guidance Note PDF: https://pdpo.go.ug/media/2024/01/Guidance-Note-on-Completion-of-the-Annual-DPP-Compliance-Report.pdf

**Interpretation and required action:** the notice and guidance may describe a specific 2026 reporting cycle versus the standing Regulation 50 rule. Do not assume one silently overrides the other. AMMB must confirm its registration category, applicable reporting period, filing status and any corrective action directly with PDPO and Ugandan counsel. This research does not establish AMMB registration or filing.

## 3. Kenya — new cross-border transfer guidance

The Office of the Data Protection Commissioner published 2026 Guidance Notes for Cross-border Data Transfers. The guidance discusses the Commissioner's supervisory role, appropriate safeguards for transfers to destinations without adequate protection, and notification/oversight expectations for transfers outside Kenya. It also references the Data Sharing Code 2025.
- ODPC 2026 guidance PDF: https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf

**AMMB engineering actions:**
1. Build a country-aware data-flow register: member, Wali, staff, verification evidence, support, analytics, agent prompts, backups, logs and subprocessors.
2. Identify controller/processor roles and each recipient/location for every data flow.
3. Document lawful transfer mechanism, contractual safeguards, risk assessment, notice/notification and onward-transfer controls as advised by Kenya counsel.
4. Do not treat hosting-region selection or generic consent as automatically satisfying cross-border obligations.
5. Apply retention/deletion propagation to backups, search indexes, analytics and AI retrieval stores.

## 4. NIST identity guidance — AI/ML used in identity systems

NIST SP 800-63-4 is final (July 2025) and covers identity proofing, enrollment, authenticators, management processes, authentication protocols and federation. The publication also discusses AI/ML use in identity systems, including documentation and disclosure expectations about model methods, training data, update frequency and testing results, and recommends AI RMF risk management.
- NIST SP 800-63-4: https://csrc.nist.gov/pubs/sp/800/63/4/final
- NIST publication PDF: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-63-4.pdf

**AMMB implication:** where automated tools support identity or verification, maintain a model/service register, purpose and decision-impact assessment, provider/model version, training-data transparency available from the provider, evaluation evidence, human review, appeal path, monitoring and fallback. Do not let an opaque model make final adverse eligibility decisions without appropriate human governance.

## 5. OWASP assurance versions — pin artifacts

- OWASP ASVS project site identifies stable version **5.0.0**, published 30 May 2025: https://asvs.owasp.org/
- OWASP AISVS project page currently says **1.0** is stable and 1.01 is development: https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs
- OWASP AISVS GitHub repository currently says **1.01** is stable and **1.02** is active development: https://github.com/OWASP/AISVS

This discrepancy is still unresolved upstream. Each AMMB security assessment must record the exact tag/version, artifact URL and SHA-256. Use a stable pinned release for formal acceptance and label any development snapshot as non-normative preview.

## 6. Cross-ecosystem implementation actions

| Area | Required product/control action |
|---|---|
| Member identity | Risk-based identity assurance, secure recovery, authenticator lifecycle and independent review |
| Wali/family | Member-granted scope, clear visibility, expiry/revocation and audit |
| Discovery | Privacy-by-default, consent-aware visibility, abuse controls and explainable ranking |
| Verification | Evidence minimisation, retention schedule, human review, appeals and access audit |
| AI agent | Disclose AI use, isolate untrusted content, tenant-scoped retrieval, tool allowlists, approval and immutable audit |
| Communications | Consent and preference ledger, secure delivery, retention and abuse escalation |
| MAC | Data-flow/region registry, subprocessor inventory, provider capability evidence and secret references |
| MAD | Aggregate analytics with small-cell suppression and no unauthorized sensitive inference |
| Erasure | Propagate deletion/retention decisions to files, derived data, indexes, logs and backups under legal-hold rules |
| Global launch | Country-specific legal sign-off, localization, accessibility, payment and communications-provider review |

## 7. Status boundary

This update is research, not implementation. It does not change AMMB production settings, claim regulatory registration, certify any competitor feature, or make a module production-ready. All 97 requirements remain unaccepted until the canonical traceability register contains exact source, test and runtime evidence. Production remains **NO-GO**.

## Sources
- PDPO Uganda Knowledge Center: https://pdpo.go.ug/knowledge-center
- PDPO Annual Report Guidance Note: https://pdpo.go.ug/media/2024/01/Guidance-Note-on-Completion-of-the-Annual-DPP-Compliance-Report.pdf
- ODPC Kenya 2026 Cross-border Data Transfers Guidance: https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf
- NIST SP 800-63-4: https://csrc.nist.gov/pubs/sp/800/63/4/final
- OWASP ASVS: https://asvs.owasp.org/
- OWASP AISVS: https://github.com/OWASP/AISVS and https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs
- Muzz Google Play listing: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
- Pure Matrimony Google Play listing: https://play.google.com/store/apps/details?id=com.purematrimony.purematrimonyapp
