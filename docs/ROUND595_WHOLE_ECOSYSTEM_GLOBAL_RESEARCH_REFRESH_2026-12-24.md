# Round595 — whole-ecosystem global research refresh and parallel engineering status

**Date:** 24 December 2026  
**Base:** main after PR #593 merge `ddae008afe59cc1ba778a4ec572fd79006479299`  
**Scope:** primary-source research refresh, implementation boundary and current security work  
**Production decision:** **NO-GO**

## 1. Research baseline

AMMB's canonical research register remains organized into 18 domains: market/operating model; competitors; country law; safeguarding; identity/account security; member privacy; discovery/matching/fairness; introductions/Wali/family; verification/moderation; messaging/media; payments/subscriptions; chapters/tenants; data rights; autonomous AI; knowledge/RAG; MAC; MAD; and quality/operations.

Geographic programme: East Africa (Uganda, Kenya, Tanzania, Rwanda, Burundi); West Africa (Nigeria, Ghana, Senegal, Côte d'Ivoire and neighbours); North Africa; Southern Africa; wider African expansion; and diaspora markets (UK, EU/EEA, US, Canada and Gulf states). The programme requires country-level legal and market validation, not assumptions from regional frameworks.

## 2. New primary-source findings

### Kenya — AI and cross-border transfers

The ODPC's November 2026 AI guidance says offshore model inference is a personal-data transfer even when the inference request is transient. It calls for destination tracking and a documented transfer-risk assessment considering data categories, purpose (including model training), destination law and public-authority access, safeguards, data-subject rights and redress.

The ODPC's 2026 cross-border guidance emphasizes necessity, a legal instrument containing appropriate safeguards, recipient-country identification and proportional technical/organizational protections. Its November 2026 privacy-enhancing technology guidance warns that encryption, secret sharing and other PETs do not automatically remove transfer requirements if data remains attributable to a data subject. Locations of keys, secret shares, computation nodes, model updates and processing environments matter; offshore support/administration access must also be assessed.

**AMMB engineering consequence:** transfer controls must cover AI inference, cloud storage, backups, telemetry, analytics, support access, key management, model updates and onward processing—not only the primary database region. Persist destination, recipient, purpose, legal basis, necessity, safeguards, risk assessment, retention, onward recipients, rights assistance and incident/exit obligations.

### Uganda

Regulation 30 of the Data Protection and Privacy Regulations 2021 addresses processing/storage outside Uganda and subsequent third-country processing. It provides for demonstrating adequate protection or obtaining data-subject consent for overseas processing/storage; subsequent third-country transfer requires express consent. Validate current application with Ugandan counsel and the PDPO before launch.

### United Kingdom

ICO guidance treats transfers to separate organisations outside the UK as restricted transfers. They must be covered by UK adequacy regulations, appropriate safeguards or a derogation. Where appropriate safeguards are used, a transfer-risk assessment and additional protections identified by it are required.

### EU/EEA

The European Commission describes adequacy decisions, standard contractual clauses, binding corporate rules and other mechanisms as transfer tools. AMMB must identify the controller/processor, recipient, destination, access paths and transfer mechanism. A vendor's headquarters alone is not a sufficient transfer analysis.

### Competitor public snapshot

- **Connect-Nikah (South Africa):** public site advertises optional ID verification, Wali dashboard, chaperone mode, structured first contact and multi-dimension matching. It lists Premium at R99 per 30 days and a six-month pass at R450.
- **Spouse.ng (Nigeria):** public pages promote free member discovery, one-time active-search fees, Wali-supported courtship, no automatic card renewal and declared-genotype matching safeguards. Genotype claims are not independent medical verification.
- **Muzz:** public app-store materials position it as a large Muslim marriage app with privacy controls and in-app purchases. Public scale and marriage numbers are platform claims, not independently audited.
- **Pure Matrimony:** public app-store materials position it as a Shariah-oriented marriage platform and report its own registration/marriage claims; treat these as vendor claims.

Competitor evidence is not market share, independently audited performance or a validated willingness-to-pay study. Continue dated price snapshots, lawful logged-out journey checks, local member/family/Wali interviews and safeguarding practitioner research.

## 3. Source register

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

This source register is a research baseline, not a full legal opinion, competitor audit or market sizing study.

## 4. Implementation status

The canonical main snapshot includes an isolated React 19/Vite/TypeScript frontend preview, a 249-entry country/territory catalogue, selected server tenant context, tenant query/write/aggregation safety, member privacy and Mongoose domain models, plus selected data-rights, erasure/legal-hold, cross-border transfer, audit/outbox and notification policy foundations.

Authentication, dashboard, profiles, discovery, introductions, Wali/family, verification, safety and moderation remain partial/preview-level. Private messaging/media, complete notification delivery, chapters/services, billing and operational MAC/MAD/AI integrations are not end-to-end accepted.

The repository has `frontend/package.json` but no root `package.json`; frontend preview CI is not a full application/server build. Full authenticated bootstrap/routes/services/workers, live MongoDB integration, browser E2E and production acceptance remain unverified. All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**.

## 5. PR #593 — merged tenant-query RegExp hardening

PR: https://github.com/AMMBureau/ammbureau/pull/593  
Merge commit: `ddae008afe59cc1ba778a4ec572fd79006479299`

The shared tenant-query policy validates RegExp objects using the intrinsic `RegExp.prototype.source` getter. It rejects RegExp proxies in filters, update documents and aggregation expressions while preserving genuine RegExp values, including instances shadowing their own `source` property.

Exact-head GitHub Actions passed:
- Tenant query safety: run 51740508646.
- Frontend build, TypeScript and contract tests: run 51740508658.
- Tenant isolation/privacy and recovery governance: run 51740508640 (all three jobs successful).

This is shared-policy hardening. It does not prove every route/worker invokes the policy or replace live multi-tenant MongoDB tests.

## 6. Remaining parallel delivery tracks

Continue all 16 tracks: (1) source recovery/provenance; (2) root dependency installation/build; (3) authentication/MFA/passkeys; (4) tenant isolation; (5) profiles/discovery/matching; (6) introductions/Wali/family; (7) verification/moderation/safeguarding; (8) messaging/media/notifications; (9) chapters/events/services; (10) billing/entitlements; (11) privacy/export/erasure; (12) transactional audit/outbox/operations; (13) MAC vault/provider adapters; (14) MAD demo-data lifecycle; (15) AI/RAG/Telegram; (16) global legal research/accessibility/localization/performance/disaster recovery.

Critical active issues: #1, #6, #32, #47, #90, #91, #103, #110, #160, #420 and #453. Preserve draft/held recovery candidates #37, #43, #59, #60 and #149 until their provenance and completeness are independently established.

## 7. Release and governance

Main branch protection was reported disabled (`protected=false`) in the prior live audit; repository administrator action is required if the connected integration cannot configure it. Production remains **NO-GO** pending authentic source reconciliation, reproducible full build, authenticated API/worker integration, live multi-tenant database/storage acceptance, transactional audit, privacy/erasure, universal transfer enforcement, MAC/MAD, AI/RAG/Telegram, accessibility, backup/restore and rollback.

This report is a dated research/status update, not legal advice, independent security certification or proof of production readiness.
