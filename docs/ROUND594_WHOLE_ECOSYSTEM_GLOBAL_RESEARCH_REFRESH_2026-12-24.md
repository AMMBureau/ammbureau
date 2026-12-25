# Round594 — whole-ecosystem global research refresh and parallel engineering status

**Date:** 24 December 2026  
**Canonical base:** `c139c1dc8a2da0bf28fd17ee2568a805726cc7ac`  
**Scope:** fresh primary-source research delta, current implementation boundary, and active tenant-query hardening  
**Production decision:** **NO-GO**

## 1. Research baseline and new findings

The existing AMMB register remains structured around 18 research domains and 16 delivery tracks. This report does not replace the country dossiers or claim legal clearance.

### Kenya — AI processing, cross-border transfers and privacy-enhancing technologies

The ODPC's November 2026 AI guidance says offshore model inference is a personal-data transfer even where the inference request is transient. AMMB must therefore record provider and destination jurisdictions, categories and purposes, provider terms, safeguards, retention, onward recipients, data-subject rights assistance, incident commitments and exit/portability arrangements. A transfer-risk assessment must consider destination law and practice, public-authority access, technical/organizational safeguards and practical redress.

The ODPC's 2026 cross-border transfer guidance also emphasizes a legal instrument containing appropriate safeguards, recipient-country identification and proportional controls. Its November 2026 privacy-enhancing technology guidance warns that encryption, secret sharing, model updates and other PETs do not automatically remove transfer requirements where data remains attributable to a data subject. Locations of keys, secret shares, computation nodes, model updates and processing environments must be recorded; offshore access for support/administration also matters.

**Engineering consequence:** the transfer registry and egress gateway must cover AI inference, cloud storage, backups, telemetry, analytics, support access, key management and onward processing—not only the primary database region. Record transfer purpose, recipient, country, legal basis, necessity, safeguards, risk assessment, consent where required, retention and revocation/expiry.

### Uganda

Regulation 30 of the Data Protection and Privacy Regulations 2021 addresses processing/storage outside Uganda and subsequent third-country transfers. The regulation provides for demonstrating adequate protection or obtaining data-subject consent for overseas processing/storage; subsequent third-country transfer requires express consent. AMMB must validate the current legal position with Ugandan counsel and the PDPO before launch and encode actual destination/recipient and onward-transfer controls.

### United Kingdom

ICO guidance treats transfers to separate organisations outside the UK as restricted transfers. The transfer must be covered by UK adequacy regulations, appropriate safeguards or a derogation. Where appropriate safeguards are used, a transfer-risk assessment and additional protections identified by it are required.

### EU/EEA

The European Commission describes adequacy decisions, standard contractual clauses, binding corporate rules and other mechanisms as transfer tools. The operational assessment must identify the controller/processor, recipient, destination, access paths and transfer mechanism. Hosting-vendor headquarters alone is not a sufficient transfer analysis.

### Competitor landscape — current public snapshot

- **Connect-Nikah (South Africa):** its public site advertises optional ID verification, Wali dashboard, chaperone mode, structured first contact and explainable multi-dimension matching. It lists Premium at R99 per 30 days and a six-month pass at R450. These are public marketing/pricing claims and must be rechecked before commercial comparison.
- **Spouse.ng (Nigeria):** its public pages promote free member discovery, one-time active-search fees, Wali-supported courtship, no automatic card renewal and declared-genotype matching safeguards. The genotype claim is not independent medical verification.
- **Muzz:** current public app-store materials position it as a large Muslim marriage app, with profile/privacy controls and in-app purchases. Public scale and marriage numbers are platform claims, not independently audited.
- **Pure Matrimony:** current public app-store materials position it as a Shariah-oriented marriage platform and report its own registration/marriage claims; treat these as vendor claims.

Competitor evidence is not a market-share audit, conversion benchmark or verified independent performance assessment. Continue primary-source snapshots, logged-out journey checks, country-specific price capture and interviews with members, families, Walis and safeguarding practitioners.

## 2. Research source register

1. Kenya ODPC, Guidance Note on Artificial Intelligence (November 2026): https://www.odpc.go.ke/wp-content/uploads/2026/11/GUIDANCE-NOTE-ON-ARTIFICIAL-INTELLIGENCE-.pdf
2. Kenya ODPC, Guidance Note on Cross-border Data Transfers (April 2026): https://odpc.go.ke/wp-content/uploads/2026/04/Guidance-Note-on-Cross-border-Data-Transfers.pdf
3. Kenya ODPC, Guidance Notes for Cross-border Data Transfers (September 2026): https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf
4. Kenya ODPC, Guidance Note on Privacy-Enhancing Technologies (November 2026): https://www.odpc.go.ke/wp-content/uploads/2026/11/GUIDANCE-NOTE-ON-PRIVACY-ENHANCING-TECHNOLOGIES.pdf
5. Uganda, Data Protection and Privacy Regulations 2021, regulation 30: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf
6. UK ICO, What is a transfer risk assessment?: https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/completing-a-transfer-risk-assessment/what-s-a-transfer-risk-assessment-tra/
7. European Commission, Rules on international data transfers: https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/rules-international-data-transfers_en
8. European Commission, Adequacy decisions: https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en
9. EUR-Lex, GDPR Article 46: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
10. Connect-Nikah: https://connect-nikah.co.za/
11. Spouse.ng About: https://spouse.ng/about
12. Spouse.ng How it works: https://spouse.ng/how-it-works
13. Muzz App Store listing: https://apps.apple.com/us/app/muzz-where-muslims-marry/id969997496
14. Pure Matrimony App Store listing: https://apps.apple.com/ng/app/pure-matrimony/id1132189906

## 3. Implementation and engineering status

The canonical main snapshot remains the Round592 audit: isolated React 19/Vite/TypeScript frontend preview; 249-entry country/territory catalogue; selected server tenant context, query/write/aggregation safety, member privacy and Mongoose domain models; selected data-rights, erasure/legal-hold, cross-border transfer, audit/outbox and notification policy foundations.

User-facing authentication, dashboard, profiles, discovery, introductions, Wali/family, verification, safety and moderation remain partial/preview-level. Private messaging/media, complete notification delivery, chapters/services, billing and operational MAC/MAD/AI integrations are not end-to-end accepted.

The repository still has `frontend/package.json` but no root `package.json`; the preview build is not a full application/server build. Full authenticated bootstrap/routes/services/workers, live MongoDB integration, browser E2E and production acceptance remain unverified. All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**.

## 4. PR #593 — RegExp scalar hardening

PR: https://github.com/AMMBureau/ammbureau/pull/593  
Branch: `fix/tenant-query-regexp-proxy-validation`  
Latest head at report preparation: `69dcf4d0d325403db050c02d74f9b2ec203e2e02`

The change validates RegExp objects with the intrinsic `RegExp.prototype.source` getter, rejects RegExp proxies in tenant query filters, update documents and aggregation expressions, and preserves genuine RegExp values even when they shadow the instance `source` property. Regression tests cover both genuine and proxied RegExp values.

**Verification status:** PR is open and reported mergeable, but no workflow runs or commit status checks were returned for the latest head. Local test execution was unavailable in the current environment because the GitHub host could not be resolved. Therefore tests are **NOT VERIFIED** and PR #593 must not be merged until exact-head CI or equivalent reproducible local execution passes.

## 5. Remaining parallel delivery tracks

Continue all 16 tracks: (1) source recovery/provenance; (2) root dependency installation/build; (3) authentication/MFA/passkeys; (4) tenant isolation; (5) profiles/discovery/matching; (6) introductions/Wali/family; (7) verification/moderation/safeguarding; (8) messaging/media/notifications; (9) chapters/events/services; (10) billing/entitlements; (11) privacy/export/erasure; (12) transactional audit/outbox/operations; (13) MAC vault/provider adapters; (14) MAD demo-data lifecycle; (15) AI/RAG/Telegram; (16) global legal research/accessibility/localization/performance/disaster recovery.

Critical active issues: #1, #6, #32, #47, #90, #91, #103, #110, #160, #420 and #453. Preserve draft/held recovery candidates #37, #43, #59, #60 and #149 until their provenance and completeness are independently established.

## 6. Release and governance

Main branch protection was reported disabled (`protected=false`) in the previous live audit; repository administrator action is required if the connected GitHub integration cannot configure it. Production remains **NO-GO** pending authentic source reconciliation, reproducible full build, authenticated API/worker integration, live multi-tenant database/storage acceptance, transactional audit, privacy/erasure, universal transfer enforcement, MAC/MAD, AI/RAG/Telegram, accessibility, backup/restore and rollback.

This report is a dated research and status update, not legal advice, independent security certification, or proof of production readiness.
