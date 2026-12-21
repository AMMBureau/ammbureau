# Round419 — Global Research Refresh and Privacy Review Independence Fix

**Date:** 21 December 2026  
**Repository:** AMMBureau/ammbureau  
**Base:** `a3bd6d683493902da60c35455f0b2eed3f3dc4c8` (Round418 merge)  
**Scope:** current public research snapshot plus a narrow privacy workflow contract hardening  
**Release decision:** Production NO-GO

## 1. Research scope and evidence rules

This update refreshes product, identity, application security, AI security and regional data-protection references. Vendor feature descriptions are treated as vendor claims, not independently verified outcomes. Laws and regulator guidance require jurisdiction-specific legal review; this report is not legal advice or a compliance attestation.

## 2. Global Muslim marriage product benchmark

### Muzz

Its current public Google Play/App Store descriptions advertise selfie and optional ID verification, private-photo controls, chaperone/Wali participation, targeted discovery filters, voice/video and safety support. The App Store listing also advertises screenshot protection. These statements describe the vendor's marketed features and are not independent evidence of effectiveness, coverage or safety outcomes.

Sources:
- https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
- https://apps.apple.com/us/app/muzz-where-muslims-marry/id969997496

### Salams

Its current public Google Play description advertises detailed profiles, selfie verification, screenshot protection, messaging, voice/video and separate marriage/friendship/community experiences. Public listing descriptions and user reviews are not substitutes for independent product-security or privacy audits.

Sources:
- https://play.google.com/store/apps/details?id=com.minderapps.minder
- https://salams-app.com/privacy-policy
- https://salams-app.com/terms-of-use

### Product implications for AMMB

AMMB should not copy swipe-first engagement as its defining value. The stronger bureau proposition is a human-accountable marriage journey:
- member-controlled visibility, consent and private media;
- identity and profile verification with appeals and clear evidence retention;
- Wali/family participation through scoped, expiring and revocable delegation;
- introductions with explicit state transitions and accountable review;
- safeguarding, blocking, reporting, moderation, appeals and escalation;
- chapter/mosque/community service directories and events;
- multi-tenant administration with server-enforced authorization;
- governed AI assistance with clear disclosure, approval and human handoff.

## 3. Standards baseline and version control

### OWASP ASVS

OWASP identifies ASVS 5.0.0 as the stable release (published 30 May 2025). Use it as the application/API security verification baseline. Pin the release artifact and map each applicable control to implementation, tests and evidence; alignment is not certification.

- https://asvs.owasp.org/
- https://github.com/OWASP/ASVS/releases

### OWASP AISVS — upstream version discrepancy

The OWASP project website currently describes AISVS 1.0 as latest stable and 1.01 as development, while the OWASP/AISVS GitHub repository identifies 1.01 as latest stable and 1.02 as active development. These official upstream surfaces disagree. For audit reproducibility, AMMB must:
1. record the exact downloaded tag/release and artifact checksum;
2. prefer the project repository's release artifact when the project website is stale, while recording the discrepancy;
3. re-check upstream release status before each formal assessment;
4. avoid silently rewriting historical assessment versions.

Sources:
- https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs
- https://github.com/OWASP/AISVS

### NIST identity guidance

NIST SP 800-63-4 is final (July 2025) and covers identity proofing, authentication and federation. Its 63A/63B/63C companion volumes can inform assurance design, authenticator lifecycle and federation. It is a technical reference, not Uganda law.

- https://csrc.nist.gov/pubs/sp/800/63/4/final
- https://pages.nist.gov/800-63-4/

### Accessibility and payment

- WCAG 2.2 AA remains the target for member, Wali, staff and administration journeys: https://www.w3.org/TR/WCAG22/
- Assess PCI DSS scope and payment architecture before handling cardholder data: https://www.pcisecuritystandards.org/

## 4. Regional data-protection launch baseline

| Market | Core reference | Required AMMB work before launch |
|---|---|---|
| Uganda | Data Protection and Privacy Act 2019; Regulations 2021; PDPO | Determine controller/processor/collector roles, registration, annual reporting, DPO duties, DPIA, special-category processing, breach handling, rights requests and transfers |
| Kenya | Data Protection Act 2019; ODPC; 2021 registration regulations | Assess registration obligations, local data-subject scope, controller/processor contracts, DPIA and transfer mechanisms |
| Nigeria | Nigeria Data Protection Act 2023; NDPC | Assess lawful bases, controller/processor duties, NDPC registration where applicable, DPIA and cross-border transfer instrument/adequacy requirements |
| Ghana | Data Protection Act 2012 (Act 843); Data Protection Commission | Verify registration, accountability, data-subject rights, security and transfer requirements |
| South Africa | POPIA; Information Regulator | Assess responsible-party/operator duties, special personal information, prior authorisation where applicable, breach notification and cross-border transfers |
| UK | UK GDPR; Data Protection Act 2018; ICO | Assess territorial scope, lawful basis, special-category conditions, DPIA, international transfers and children's/adult eligibility controls |
| EU/EEA | GDPR; national supervisory authorities | Assess controller/processor roles, Article 9 special-category conditions, DPIA, transfers, data-subject rights and country-specific regulator requirements |

Primary/regulator references:
- Uganda PDPO: https://pdpo.go.ug/knowledge-center
- Uganda Act/regulations: https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31
- Kenya ODPC Act: https://odpc.go.ke/wp-content/uploads/2024/02/TheDataProtectionAct__No24of2019.pdf
- Kenya ODPC registration FAQ: https://odpc.go.ke/faqs/index.html
- Nigeria NDPC: https://ndpc.gov.ng/
- Nigeria NDPA/GAID resource: https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf
- Ghana DPC: https://dataprotection.org.gh/
- Ghana Act 843: https://dataprotection.org.gh/wp-content/uploads/2025/05/Data-Protection-Act-2012-Act-843.pdf
- South Africa Information Regulator: https://inforegulator.org.za/
- UK ICO: https://ico.org.uk/
- EU GDPR text: https://eur-lex.europa.eu/eli/reg/2016/679/oj

### Uganda annual-report deadline discrepancy / follow-up

The PDPO's current public notice/knowledge-centre listing says registered data controllers, collectors and processors should submit the annual compliance report by **23 November 2026**. A separate older PDPO guidance note describes the annual submission window as 1 July–30 September each financial year. Because these published materials describe different dates, AMMB must obtain confirmation from PDPO or Ugandan counsel of the applicable 2026 reporting deadline and retain any submission/extension receipt. The public notice does not establish whether AMMB is registered or whether it filed.

Sources:
- https://pdpo.go.ug/knowledge-center
- https://pdpo.go.ug/media/2024/01/Data-Controller-Processor-Annual-Compliance-Report-Template.pdf
- https://pdpo.go.ug/media/2024/01/Guidance-Note-on-Completion-of-the-Annual-DPP-Compliance-Report.pdf

### AMMB sensitive-data risk

Marriage profiles may reveal religious belief, family relationships, location, identity documents and other sensitive personal information. Treat these as high-impact data:
- collect only fields necessary for a clearly stated purpose;
- separate public profile attributes from private verification evidence;
- use purpose-bound, revocable Wali permissions;
- prevent sensitive attributes from leaking into analytics, notifications, AI prompts, logs or exports;
- document lawful basis/condition, retention, access and deletion for each data class;
- use DPIA and transfer review before new jurisdictions or processors.

## 5. Parallel implementation implications

The research feeds the existing P0/P1 workstreams:
- #91 and #160: provenance-aware complete frontend/backend recovery and source reconciliation;
- #6: reproducible full application dependency graph and build;
- #47: map all 97 requirements to source, controls, tests and runtime evidence;
- #90: apply ASVS + AISVS controls to agent identity, tool allowlists, prompt injection, approval integrity, budget ceilings, data isolation, logging and human escalation;
- #32: durable transactional audit/outbox and fail-closed critical mutations;
- #110: MAC vault references, environment synchronization, provider capability negotiation and release/rollback orchestration;
- #3/#4: tenant-scoped demo-data visibility, lifecycle and complete cleanup;
- #103: Telegram webhook authentication, replay protection, least privilege and shared-agent governance.

Do not treat research or a contract test as a completed live control.

## 6. Narrow code change in this PR: privacy-review independence

The frontend workspace contains a data-rights lifecycle contract helper that explicitly says tenant authorization, identity proofing and legal decisions remain server duties. The helper previously allowed a person who was both the data subject and a `privacy-officer` actor to review, approve, deny, process, retry or fail their own request.

This PR adds an independence guard: a privacy officer cannot act as the reviewer/processor for a request where their actor ID equals the request subject ID. A focused contract test covers self-review, self-approval, self-denial, processing, retry and failure paths.

Files:
- `frontend/src/dataRightsLifecycle.mjs`
- `frontend/src/dataRightsLifecycle.test.mjs`

**Evidence boundary:** this is a frontend-workspace/domain-contract safeguard only. It does not replace authenticated server-side authorization, separation-of-duties enforcement, durable audit, transaction boundaries, or live API/MongoDB tests. The recovered full application still needs the same rule implemented and verified in its canonical backend routes/services.

## 7. Verification and release decision

- Run the exact PR-head frontend build and complete test suite in GitHub Actions.
- Confirm the new self-review tests fail before the guard and pass after it where practical.
- Re-run relevant privacy/data-rights and full frontend contract tests.
- Keep production NO-GO until full source integration, server-side authorization, database runtime, E2E and all release gates pass.

No member data, credentials, provider secrets, database values or production configuration are included in this report.
