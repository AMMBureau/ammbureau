# Round583 — whole-ecosystem global research and implementation checkpoint

**Date:** 24 December 2026  
**Canonical repository:** AMMBureau/ammbureau  
**Baseline main before this documentation PR:** `a90a0e9cd319c5b988a594ddc231645b19bbb1f9`  
**Release decision:** PRODUCTION NO-GO  
**Requirements acceptance:** 0/97 formally accepted; do not infer acceptance from helper tests or preview UI.

## 1. Purpose and evidence discipline

This checkpoint consolidates the 18-domain research programme, 16 delivery tracks, current implementation evidence and new repository changes. It is not a declaration that all jurisdictions, competitors or requirements have been fully researched or legally cleared. Every material claim needs a primary source where available, source date, jurisdiction, effective date, confidence, review owner and affected acceptance test. Distinguish enacted law from regulator guidance, announcements, draft instruments, secondary commentary and proposals. Obtain qualified local counsel approval before country launch.

## 2. Global research — 18 domains

1. **Market and operating model:** market sizing, Muslim member segments, diaspora demand, marriage-bureau economics, pricing, acquisition, trust, chapter model and launch sequencing.
2. **Competitors:** Muzz, Pure Matrimony, SingleMuslim and African/regional alternatives including Spouse.ng, Connect-Nikah, Linking Hearts, Nikah.com South Africa, JoDate and LoveHabibi. Recheck product journeys, eligibility, Wali/chaperone support, privacy, verification, moderation, pricing and terms using dated primary evidence.
3. **Country law and regulation:** privacy/data protection, marriage-related service rules, consumer protection, online safety, identity, advertising, payments, tax, regulator registration and effective dates.
4. **Safeguarding:** adult eligibility, informed consent, non-coercion, family participation boundaries, reporting, escalation, safety planning and referral partners.
5. **Identity and account security:** proofing, MFA, passkeys, recovery, session/device security, account integrity, impersonation and abuse detection.
6. **Member privacy:** sensitive profile data, privacy by default, visibility controls, data minimisation, image/media privacy, retention and deletion.
7. **Discovery and matching:** matching quality, fairness, explainability, filters, saved searches, block enforcement, ranking evaluation and abuse resistance.
8. **Introductions and Wali/family:** delegated authority, granular scopes, identity verification, expiry, consent capture/revocation, supervised communication and audit evidence.
9. **Verification and moderation:** evidence collection, reviewer separation, moderation queues, independent appeals, safety cases, reviewer accountability and evidence access.
10. **Messaging and media:** private messaging, image/audio/video lifecycle, reporting, encryption, retention, notification safety and abuse response.
11. **Payments and subscriptions:** provider-verified payments, invoices, refunds, disputes, chargebacks, entitlements, tax and financial controls.
12. **Chapters and tenants:** country chapters, regional operations, staff access, matchmakers, counselors, service providers, tenant provisioning and closure.
13. **Data rights:** access, export, correction, erasure, retention, legal holds, backup propagation, receipts, independent review and auditability.
14. **Autonomous AI agent:** human oversight, least-privilege tools, approvals, prompt-injection resistance, usage/cost limits, monitoring, escalation and safe handoff.
15. **Knowledge/RAG:** tenant-isolated retrieval, source provenance, permission filtering, citation, deletion propagation, freshness and evaluation.
16. **MAC deployment control plane:** provider-independent deployment registry, write-only secret vault, provider adapters, environment sync, rotation, release orchestration and rollback.
17. **MAD operations:** demo-data ownership, enable/disable/hide/delete, complete cleanup, audit and isolation from production data.
18. **Quality and operations:** accessibility, localisation, RTL, responsive design, observability, incident response, backup/restore, disaster recovery, performance and release assurance.

## 3. Geographic and jurisdiction coverage

The programme covers East Africa (Uganda, Kenya, Tanzania, Rwanda, Burundi); West Africa (Nigeria, Ghana, Senegal, Côte d'Ivoire and neighbouring markets); North Africa; Southern Africa; wider African markets as evidence is added; and diaspora markets in the UK, EU/EEA, US, Canada and Gulf states.

A 249-country/territory catalogue is product reference data, not legal research or launch clearance for 249 jurisdictions. Each launch jurisdiction needs a dossier covering applicable laws and regulator guidance, commencement/amendments, controller/processor roles, lawful bases, special-category data, transfer mechanisms, onward transfers, retention, rights, breach response, consumer rules, payment constraints, safeguarding and local partner requirements.

## 4. Research findings and product implications

### Competitor landscape

The recorded benchmark includes Muzz, Pure Matrimony, SingleMuslim, Spouse.ng, Connect-Nikah (South Africa), Linking Hearts, Nikah.com South Africa, JoDate and LoveHabibi. Public claims and price snapshots are time-sensitive and require revalidation. Spouse.ng's captured public price points and Connect-Nikah's advertised R99 Premium snapshot are not a comprehensive or independently verified price survey. Some competitor identity/genotype claims must not be presented as medical verification without evidence.

AMMB differentiation hypotheses to validate with members: chapter/community network; consent-governed Wali participation; human-led safeguarding; privacy-first discovery; explainable matching; verified identity with proportionate evidence; transparent local pricing; community services. Required research: member interviews across Africa and diaspora, bottom-up demand sizing, dated product-journey tests, safety/privacy claim verification and local counsel review.

### Cross-border data and AI

The repository's recent research tracks Kenya ODPC cross-border transfer and AI guidance, Uganda's Data Protection and Privacy Act and Regulations (including offshore processing and onward transfer), Nigeria's NDPA/NDPC guidance, UK transfer rules and GDPR Chapter V, plus EU–Kenya adequacy developments. The EU–Kenya adequacy process described in the November 2026 joint statement must not be represented as an adopted/effective adequacy decision. EAC/IGAD regional initiatives and draft bills are not blanket transfer permissions.

Engineering consequences:
- record the origin, destination, recipient, purpose, data categories, processor/subprocessor chain, legal rule-set version, transfer instrument and safeguard evidence;
- assess every onward recipient independently;
- separately govern consent capture, scope, chronology and revocation;
- inventory AI provider/model, inference destination, subprocessors, retention and model-training terms;
- treat transient overseas inference as a possible transfer requiring jurisdiction-specific analysis;
- block unapproved recipients/destinations and unknown or expired evidence;
- maintain human review for consequential decisions and prevent member content from being used for model training absent a lawful basis and contractual authorization.

This research is not legal advice or legal clearance. Country counsel and regulator-specific analysis remain required.

## 5. Implementation evidence — implemented foundations vs operational product

### Frontend and member product
- React 19/Vite/TypeScript preview workspace, shell and navigation.
- 249-entry country/territory catalogue; the Discover catalogue remediation is present in prior merged work.
- Dashboard: basic.
- Authentication/account lifecycle: partial; MFA QR rendering and passkeys UI/runtime remain gaps.
- Member profiles, discovery, introductions, Wali/family, verification, safety reports and moderation workspace: partial.
- Frontend lifecycle/domain contracts, API transport/client foundation and selected tests exist.
- Private messaging/media, complete notification delivery, full API integration, accessibility/localisation and complete E2E remain incomplete.

### Server and security foundations
- Selected Mongoose models for account/member/tenant/chapter/appointment/introduction/consent/moderation/verification/notification/audit/data-rights/erasure/transfer domains.
- Tenant query/write safety and selected ownership immutability protections.
- Data-rights lifecycle/reviewer policies; erasure legal-hold and plan-preview policies.
- Cross-border assessment policy, persisted adapter, consent-state and onward-transfer evidence checks.
- Member block policies and selected frontend/server lifecycle guards.
- Audit-integrity, notification outbox and AI agent policy foundations.
- These are selected policy/model primitives. They do not prove complete authenticated routes, services, queues, workers, universal egress enforcement, live MongoDB integration or complete app bootstrap.

### MAC, MAD and integrations
- PR #580 adds `test` and `preview` to the MAC frontend deployment-environment contract; production approval/change-window gates remain. This is not a vault, provider adapter or deployment executor.
- MAC backend persistence, secure write-only vault, connected Vercel/Namecheap/Bluehost adapters, environment synchronization and release orchestration remain incomplete.
- MAD enable/disable/hide/delete and exhaustive cleanup are not operationally accepted.
- AI/RAG and Telegram provisioning remain non-operational pending secure provider inventory, vault provisioning, webhook authentication, replay protection, rotation/revocation, audit and staging acceptance.

## 6. Sixteen parallel delivery tracks

1. Historical source archive recovery and byte-level provenance reconciliation.
2. Root dependency installation, type-checking, reproducible build and CI.
3. Authentication, MFA, passkeys, recovery and account integrity.
4. Tenant isolation and authorization across every route, service and worker.
5. Member profiles, discovery, matching, fairness and block enforcement.
6. Introductions and consent-scoped Wali/family delegation.
7. Verification, moderation, safeguarding, appeals and evidence.
8. Private messaging, media, realtime and notifications.
9. Chapters, events, matchmakers, counselors and community services.
10. Billing, subscriptions, provider webhooks and entitlements.
11. Privacy export, erasure, legal holds, retention and backup propagation.
12. Transactional audit/outbox, observability and incident response.
13. MAC deployment registry, secure vault, provider adapters and release controls.
14. MAD demo-data lifecycle and complete cleanup.
15. Autonomous agent, tenant-isolated RAG, approvals and Telegram.
16. Country research, accessibility, localisation, performance and disaster recovery.

Work can progress in parallel at the policy, evidence, UI and isolated-module levels. Source integration must wait for verified lineage and a reproducible application baseline; do not claim blocked end-to-end work is complete.

## 7. Repository changes in this checkpoint

- PR #580 merged at `f1ab8cbc0c603d83aa80dffdfe3ded90b7b00578`: MAC test/preview environments added; five exact-head checks passed.
- PR #581 merged at `a90a0e9cd319c5b988a594ddc231645b19bbb1f9`: persisted transfer-consent revocation identity must be a real bounded string; malicious object coercion is rejected without invoking its `toString` hook. Five exact-head checks passed.
- PR #582 merged at `e2d37e91f623095c0fc3d13b75a724c516d6d078` after all four exact-head checks passed: data-rights lifecycle subject/reviewer/approver identities are validated as bounded strings; coercive `String(...)` identity comparisons are removed; hostile conversion-hook regression tests are included.

## 8. Outstanding blockers and release gates

Priority open issues include #1 branch protection; #6 reproducible full build; #30 Round72–76 source artifacts; #32 transactional audit/outbox; #47 mapping 97 requirements; #54 Iteration16 reconciliation; #90 AI agent; #91 complete frontend/backend recovery; #103 Telegram; #110 MAC; #160 historical source archives; #420 backend independent privacy review; #453 authenticated transfer registry and universal egress enforcement; and #3/#4 MAD lifecycle and cleanup.

Other acceptance gates: complete route/service/worker graph; authenticated API and browser E2E; disposable MongoDB integration; cross-tenant negative tests; durable audit and crash recovery; privacy export/erasure and backup propagation; legal holds; provider verification; accessibility/localisation; monitoring, incident response, backup/restore and rollback; jurisdictional counsel approval.

All 97 original requirements remain **UNVERIFIED — NOT ACCEPTED** as a formal acceptance set. Passing isolated helper tests or frontend builds is not production certification. Main branch protection and required review configuration must be independently verified; prior administrative API reads were blocked. Production remains **NO-GO**.
