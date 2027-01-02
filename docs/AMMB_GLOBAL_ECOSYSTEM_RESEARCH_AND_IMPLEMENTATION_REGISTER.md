## Latest engineering checkpoint — Round892 — 2 January 2027

PR #1261 merged ACC intake cancellation checkpoints around its bounded replay lookup and record persistence; exact-head FMP policy tests passed 151/151. PR #1262 merged caller cancellation and bounded authorization/accounting-period verifiers into shadow journal append/reversal; exact-head FMP policy tests passed 153/153. Frontend build, tenant/privacy, recovery and Round118/Round123 checks passed.

The changes are cooperative service-level cancellation. MongoDB lookups remain bounded but are not forcibly interrupted. ACC intake is not verified provider receipt; shadow journal is not live posting. No real funds, entitlements, payable instructions, wallet transfers or payouts are enabled.

Round890 automated corpus baseline: 776 text files, 750/750 catalogue entries, 1,118 local links, zero unresolved links and zero high-confidence credential-pattern findings; 24 public pages and four official destinations validated. Round892 docs update triggers a fresh scan; human semantic/legal/privacy review remains incomplete.

Continue parallel delivery across CP/ACC/AROC/AROCC/ADW, frontend authenticated/device/accessibility acceptance, backend full request deadlines and measured latency, audit/outbox, MAC/MAD, Developer Platform, WordPress/WooCommerce, privacy and cross-border controls, agent/Telegram, and historical source recovery. All 97 security requirements remain UNVERIFIED — NOT ACCEPTED. Main branch protection remains disabled. Production remains NO-GO. See [Round892](./ROUND892_ACC_AND_SHADOW_JOURNAL_CANCELLATION_2027-01-02.md).

# AMMB Global Ecosystem Research and Implementation Register

**Status:** living research and delivery register  
**Canonical repository:** `AMMBureau/ammbureau`  
**Purpose:** keep the ecosystem-wide research scope, implementation evidence, unresolved questions, and release gates in version control.

This register is a programme baseline, not a declaration that every market has been researched, every legal question has been answered, or every feature is production-ready. Update the evidence, jurisdiction, owner, source date, review date, and implementation status as work progresses.

## Previous engineering checkpoint — Round890 — 2 January 2027

PR #1259 merged as `c3df31ee02d2079cb6302c9e16a05e22a67b981a`. The shadow finance journal recorder now accepts caller cancellation, rejects malformed/pre-aborted signals before session acquisition, applies bounded deadlines to authorization and accounting-period verifiers, and checks cancellation after verifier stages, idempotency lookup and journal creation. Cancellation during create rolls back the shadow record and skips audit success. Exact-head FMP policy suite passed 149/149 and all six canonical-main checks passed.

This is shadow-only cooperative cancellation. The 10-second MongoDB idempotency lookup is not forcibly interrupted; non-cooperative read-only verifiers may continue after request rejection. No live posting, partner payable, ROI entitlement, wallet transfer or payout is enabled. Round889 canonical docs scan passed with 775 text files, 749/749 catalogue entries, 1,114 local links, zero unresolved links, zero high-confidence credential-pattern findings, 24 public pages and four official destinations. Human semantic/legal/privacy review remains incomplete.

Continue parallel delivery across frontend authenticated journeys/responsiveness/accessibility, backend request deadlines and measured performance, CP/ACC/AROC/AROCC/ADW, MAC/MAD, Developer Platform, WordPress/WooCommerce, privacy and cross-border controls, agent/Telegram, historical recovery and all 97 security requirements. Main branch protection remains disabled. Production remains NO-GO. See [Round890](./ROUND890_SHADOW_JOURNAL_VERIFIER_DEADLINES_AND_CANCELLATION_2027-01-02.md).

## Previous engineering checkpoint — Round889 — 2 January 2027

PR #1256 merged as `a6f97bc6028ecc158a372d02503043c1645cce60`. FMP agreement lifecycle transitions now accept native caller cancellation, reject pre-aborted/malformed signals before session acquisition, propagate cancellation to all verifier stages, and check cancellation after verifiers, tenant-scoped agreement lookup and compare-and-set. Five new regression cases were added; exact-head FMP tests passed 141/141 and all five canonical-main checks passed.

This is cooperative service-level cancellation, not forced interruption of an in-flight MongoDB command, complete ingress-to-response deadline, or measured p50/p95/p99 latency. Round888 canonical documentation scan passed with 774 text files, 748/748 catalogue entries, 1,106 local links, zero unresolved links and zero high-confidence credential-pattern findings; 24 public pages and four official destinations validated. Human semantic/legal/privacy review remains incomplete.

Continue parallel delivery across frontend authenticated journeys/responsiveness/accessibility, backend request deadlines and measured performance, CP/ACC/AROC/AROCC/ADW, MAC/MAD, Developer Platform, WordPress/WooCommerce, privacy and cross-border controls, agent/Telegram, historical recovery and all 97 security requirements. Main branch protection remains disabled. Production remains NO-GO. See [Round889](./ROUND889_FMP_AGREEMENT_LIFECYCLE_CALLER_CANCELLATION_2027-01-02.md).

## Previous engineering checkpoint — Round888 — 2 January 2027

PR #1253 merged as `854c19e8045d2466def0c52e9ea47e0da2690cf2`. ACC reconciliation now checks shared tenant-mutation cancellation before and after each bounded lookup, around evidence verification and after decision persistence. Two new regression tests prove cancellation after either lookup prevents later evidence verification and rolls back. All five exact-head and five canonical-main checks passed. This is cooperative service-layer cancellation, not a complete ACC lifecycle or measured end-to-end backend latency.

At source merge the recursive tree contained 1,255 entries (780 `docs/` paths, 92 `frontend/` paths and 219 `server/` paths). Round888 PR-head run [53333046715](https://github.com/AMMBureau/ammbureau/actions/runs/53333046715) and canonical-main post-merge run [53333138907](https://github.com/AMMBureau/ammbureau/actions/runs/53333138907) both passed: 774 text files scanned; 748/748 eligible files and unique catalogue paths; 1,106 local links checked; zero unresolved links; zero high-confidence credential-pattern findings; 24 public pages and four official destinations validated. Human semantic/legal/privacy review remains incomplete.

Continue parallel delivery across frontend authenticated journeys/responsiveness/accessibility, backend request deadlines and measured performance, CP/ACC/AROC/AROCC/ADW, MAC/MAD, Developer Platform, WordPress/WooCommerce, privacy and cross-border controls, agent/Telegram, historical recovery and all 97 security requirements. Main branch protection remains disabled. Production remains NO-GO. See [Round888](./ROUND888_ACC_RECONCILIATION_CANCELLATION_CHECKPOINT_2027-01-02.md).

## Previous engineering checkpoint — Round887 — 2 January 2027

PR #1251 merged cooperative caller cancellation through tenant-scoped CP support-package version recording. Pre-aborted requests are rejected before database session acquisition; cancellation propagates through the shared tenant transaction and package-management authorization adapter; the package-version query/persistence does not start after cancellation is observed. Immutable version append, expected-version comparison, transactional audit and the 10-second query bound remain intact.

Exact-head FMP tests passed 136/136, frontend tests passed 1,330/1,330, tenant/privacy and recovery checks passed; all canonical-main post-merge checks passed. The current tree contains 1,254 entries: 779 docs paths, 92 frontend paths, 219 server paths and 36 integrations paths. The latest completed unchanged-docs scan is Round886 (772 text files; 746/746 catalogue entries; 1,099 local links; zero unresolved links; zero high-confidence credential-pattern findings; 24 public pages and four official destinations). This documentation update triggers a new scan.

This is cooperative service-layer cancellation, not a completed CP publication/acceptance workflow, live contribution acceptance or measured backend performance. All 97 security requirements remain UNVERIFIED — NOT ACCEPTED. Main branch protection remains disabled. Production remains NO-GO. See [Round887](./ROUND887_CP_SUPPORT_PACKAGE_RECORDING_CANCELLATION_2027-01-02.md).

## 1. Global research scope

Research and product assurance span African markets and international diaspora markets. Geographic work must be country-specific; regional instruments and policy announcements must not be treated as automatically operative in every country.

### 1.1 Markets and jurisdiction groups

- **East Africa:** Uganda, Kenya, Tanzania, Rwanda, Burundi.
- **West Africa:** Nigeria, Ghana, Senegal, Côte d'Ivoire and neighbouring markets.
- **North Africa:** country-specific privacy, consumer, online-safety, identity and payment regimes.
- **Southern Africa:** country-specific privacy, consumer, online-safety, identity and payment regimes.
- **Wider Africa:** expand market coverage only with country-level evidence.
- **Diaspora markets:** UK, EU/EEA, US, Canada and Gulf states.

For each country, maintain a legal and operational dossier covering applicable laws, regulator guidance, commencement and amendment dates, regulator registration, controller/processor roles, lawful bases, special-category data, international transfers, retention, data-subject rights, breach response, consumer rules, payment constraints, safeguarding and local partner requirements. Record uncertainty and obtain qualified local counsel review before launch.

### 1.2 Eighteen research domains

1. **Market and operating model:** market sizing, member segments, diaspora demand, marriage-bureau economics, pricing, acquisition channels, trust and launch sequencing.
2. **Competitors:** Muzz, Pure Matrimony, SingleMuslim and regional alternatives; feature parity, verification, privacy, Wali/chaperone support, moderation, pricing and trust signals. Revalidate claims against current primary product evidence.
3. **Country legal framework:** privacy, marriage-related service obligations, consumer protection, online safety, payments, marketing, regulator guidance and effective dates.
4. **Safeguarding:** adult eligibility, informed consent, non-coercion, family participation boundaries, reporting, escalation and referral procedures.
5. **Identity and account security:** identity proofing, MFA, passkeys, recovery, session/device security, account integrity, abuse detection and secure support.
6. **Member privacy:** sensitive profile data, privacy by default, visibility controls, data minimisation, image/media privacy, retention and deletion.
7. **Discovery and matching:** matching quality, fairness, explainability, abuse resistance, filters, saved searches, block enforcement and ranking evaluation.
8. **Introductions and Wali/family:** delegated authority, granular scopes, verification, expiry, consent capture, revocation, supervised communication and audit evidence.
9. **Verification and moderation:** evidence collection, reviewer separation, moderation queues, independent appeals, evidence access, safety cases and reviewer accountability.
10. **Messaging and media:** private communication, media/voice/video lifecycle, reporting, encryption, retention, notification safety and abuse response.
11. **Payments and subscriptions:** provider-verified payments, invoices, refunds, disputes, chargebacks, entitlements, tax and financial controls.
12. **Chapters and tenants:** country chapters, regional operations, staff access, matchmakers, counselors, service providers, tenant provisioning and tenant closure.
13. **Data rights:** access, export, correction, erasure, retention, legal holds, backup propagation, evidence receipts and independent review.
14. **AI agent:** human oversight, least-privilege tools, approvals, prompt-injection resistance, usage/cost limits, observability, escalation and safe handoff.
15. **Knowledge and RAG:** tenant-isolated retrieval, source provenance, permission filtering, citation, deletion propagation, freshness and evaluation.
16. **MAC deployment control plane:** provider-independent deployment registry, secret vault, provider adapters, environment sync, secret rotation, release orchestration and rollback.
17. **MAD operations:** demo-data ownership, enable/disable/hide/delete, complete cleanup, audit, support and safeguards against production-data contamination.
18. **Quality and operations:** accessibility, localisation, RTL, responsive design, observability, incident response, backup/restore, disaster recovery, performance and release assurance.

## 2. Research findings currently recorded

### 2.1 International data transfers

- Kenya ODPC transfer guidance published in 2026 requires structured analysis of transfer destinations, recipient roles, safeguards, rights, onward transfers, security, auditability and return/deletion obligations. Treat the official guidance and applicable Kenyan legislation/regulations as primary evidence.
- UK international-transfer analysis must account for the applicable UK GDPR / Data (Use and Access) Act changes and the ICO's current guidance. Assess the transfer mechanism, parties, onward transfers and required risk assessment for the actual arrangement.
- Uganda's overseas processing/storage and onward-transfer requirements need country-specific verification against current legislation, regulations and regulator positions. Secondary commentary is a lead, not legal sign-off.
- AfCFTA, EAC and IGAD initiatives must be tracked for adoption, ratification, commencement, implementing instruments and country applicability. A protocol, draft bill, workshop or announced negotiation is not blanket transfer permission.
- Transfer approvals must be edge-specific: identify each origin, destination, recipient, purpose, legal rule-set version, instrument, safeguard evidence, onward recipient and any consent requirement. A single assessment for a cloud provider is not enough if subprocessors, support access or onward transfers differ.

### 2.2 Research evidence discipline

Every substantive legal, market or competitor claim should carry:
- source title and URL;
- issuing authority / publisher and source type;
- publication and effective dates, where applicable;
- country and scope;
- date last checked;
- evidence excerpt or concise summary;
- confidence and unresolved interpretation;
- named reviewer / counsel status;
- product control and acceptance test affected.

Distinguish legislation, regulator guidance, regulator announcements, court decisions, secondary commentary, draft instruments, industry reports and informal community observations. Do not silently promote secondary commentary or draft proposals to binding law.

### 2.3 Research not yet complete

This register does not certify complete market sizing, a current competitor feature audit, or legal clearance for all countries listed. Build and maintain individual country dossiers and primary-source competitor evidence before country launch decisions.

## 3. Implementation evidence snapshot

This section deliberately distinguishes policy/helper implementation from end-to-end operation.

### 3.1 Foundations present in the repository

- React/Vite frontend workspace, application shell and navigation.
- Country/territory catalogue containing 249 entries.
- Frontend lifecycle contracts and tests.
- API transport/client foundation.
- Agent execution lifecycle and policy contracts.
- Tenant query/write safety policy foundations.
- Selected Mongoose models and ownership-immutability protections.
- Privacy/data-rights policy helpers and lifecycle evidence validation.
- Cross-border transfer assessment, consent-state and onward-transfer evidence policies.
- Audit-integrity and outbox-related policy foundations.
- Regression tests and GitHub Actions for frontend build/tests and recovery governance.

### 3.2 Partial product implementation

- Authentication and account lifecycle: partial.
- Dashboard: basic.
- Member profiles: partial.
- Match discovery: partial.
- Introductions: partial.
- Wali and family: partial.
- Verification: partial.
- Safety reports: partial.
- Moderation workspace: partial.

### 3.3 Incomplete or not operational end-to-end

- Complete recovered frontend and backend product integration.
- Authenticated API/server/worker lifecycle and complete server bootstrap.
- Live tenant/role/chapter/consent authorization across every route and worker.
- Private messaging, media and notification delivery.
- Chapters, events and service-provider ecosystem.
- Provider-verified billing, subscriptions and entitlements.
- Complete data export and erasure execution, legal holds and backup propagation.
- Durable transactional audit/outbox with failure injection and recovery acceptance.
- MAC deployment control plane and connected secret vault.
- MAD demo-data lifecycle and complete cleanup.
- Autonomous AI agent runtime, tenant-isolated RAG and secure Telegram provisioning.
- Full browser E2E, accessibility, localisation, performance and disaster-recovery acceptance.

The current frontend application shell is a preview, not proof of a complete operational matchmaking product. Passing frontend workflows does not prove root/server build, live API integration or production acceptance.

## 4. Parallel delivery tracks

1. Historical source recovery and frontend reconciliation.
2. Root dependency installation, build, type-checking and CI.
3. Authentication and account security.
4. Tenant isolation and authorization.
5. Profiles, discovery and matching.
6. Introductions and Wali/family.
7. Verification, moderation, safety and appeals.
8. Messaging, media and notifications.
9. Chapters, events and services.
10. Billing and entitlements.
11. Privacy and data rights.
12. Audit, outbox and observability.
13. MAC deployment control plane.
14. MAD demo-data lifecycle.
15. Autonomous AI agent, RAG and Telegram.
16. Global research, accessibility, security and operations assurance.

Tracks may progress in parallel, but source recovery, authorization, privacy, audit and deployment dependencies must be respected. Do not create duplicate implementations where a shared contract or canonical service is required.

## 5. Current high-priority repository backlog

The following open issues are known programme blockers and must be rechecked before each release decision:

- #91 — recover, reconcile and operationalise the complete frontend.
- #1 — protect `main` before canonical application source integration.
- #6 — restore reproducible dependency installation and production build.
- #47 — map all 97 original requirements to candidate source paths, hashes and acceptance evidence.
- #453 — authenticated cross-border transfer assessment registry and universal egress enforcement.
- #420 — independent privacy review in canonical backend data-rights workflows.
- #110 — MAC provider-independent deployment control plane.
- #103 — Telegram bot integration with the shared autonomous agent.
- #90 — operationalise the autonomous AI chat agent.
- #160 — recover and SHA-256 verify historical source archives.
- #30 — preserve and independently replay Round72–Round76 candidate patches.
- #54 — reconcile Iteration16 concurrency/security controls with the Round20-derived candidate.
- #32 — fail-closed security audit logging or transactional outbox.
- #3 and #4 — complete demo-data controls and cleanup guarantees.

## 6. Production release gates

Production remains **NO-GO** until all applicable gates are evidenced:

1. Source provenance and path-level candidate reconciliation are complete.
2. Root install, build, type-check and CI are reproducible.
3. Authenticated API/server/worker integration enforces tenant, role, chapter and consent boundaries server-side.
4. Disposable multi-tenant database and private object-store tests prove positive and negative isolation.
5. Security-sensitive mutations have durable transactional audit/outbox evidence, idempotent retry and crash recovery.
6. Data rights, legal holds, erasure and backup propagation have complete tested execution and durable receipts.
7. Transfer registry and universal egress enforcement are deployed with country-specific legal review.
8. Payments, messaging, verification and notification integrations are tested with real provider sandboxes and operational controls.
9. MAC vault, provider provisioning, deployment and rollback are tested.
10. Agent, Telegram and RAG enforce tenant isolation, least privilege and human approval.
11. Browser E2E, accessibility, localisation, security, performance and operational runbooks pass.
12. All 97 requirements have row-level implementation and acceptance evidence.

## 7. Operating rules for this register

- Keep GitHub as the canonical project record.
- Update this register when evidence materially changes; do not replace evidence with optimistic status language.
- Mark a feature operational only after runtime integration and acceptance tests.
- Keep secrets out of source, issues, logs and documentation. Record secret names, ownership and handling procedures only.
- Preserve historical source archives and hashes; never invent missing artifacts.
- Do not merge unverified source overlays into `main`.
- Never describe AMMB as a live matchmaking service until production gates are passed.


## 8. Research update — cross-border transfers and AI egress (24 December 2026)

This update records primary-source regulatory material located during the current research pass. It supplements, rather than replaces, country-by-country legal review.

### Kenya — ODPC 2026 cross-border transfer guidance

The ODPC's September 2026 Guidance Notes for Cross-border Data Transfers include standard contractual clauses and operational requirements covering sensitive personal data, recipient access, security, breach cooperation, onward transfers and return/deletion. In particular, the onward-transfer clauses require the onward transfer to be permitted under Kenyan law, tied to the specified purpose or another lawful authorisation, supported by enforceable obligations at least as protective as the original clauses, and subject to prior written authorisation following assessment unless the legal instrument expressly provides otherwise.

The guidance also provides a transfer compliance checklist addressing legal basis, necessity, safeguards, data-processing agreements, recipient-system access and technical/organisational security measures.

**AMMB engineering consequence:** the transfer registry must model each transfer edge, not merely a country-level flag. Required evidence should include source tenant/controller, exporter, recipient and subprocessor identities, destination jurisdiction, data categories/sensitivity, purpose, legal basis, instrument/version, safeguards, onward recipient and authorisation, assessment/review dates, breach contact, retention/return/deletion terms, and suspension/revocation state. Sensitive profile, identity, Wali/family, verification, moderation and safety records require stronger access and minimisation controls.

### Kenya — AI processing and model-provider egress

The ODPC's 2026 AI guidance addresses cross-border data flows arising from overseas model training and cloud inference. It calls for assessment of destination jurisdictions and safeguards, documentation of transfer risks, scrutiny of whether data may be used for model training, and recording destination jurisdictions. The guidance expressly treats routing an inference request to an overseas-hosted AI model as a transfer requiring assessment, including transient processing.

**AMMB engineering consequence:** every agent, embedding, moderation, translation, analytics and inference connector must declare its processing location and data categories. The egress gateway must block unregistered destinations and prevent sensitive member content from being sent to model providers unless an approved purpose, legal basis, contract, transfer assessment, minimisation policy and tenant/user permission are present. Provider retention/training settings and deletion/rights support must be captured as versioned evidence. A provider's claim that prompts are not used for training is not, by itself, a transfer legal basis.

### Uganda — overseas processing and onward transfer

Uganda's Data Protection and Privacy Regulations, 2021, regulation 30, state that personal data may not be processed or stored outside Uganda unless the responsible party demonstrates adequate protection at least equivalent to the Act or obtains the data subject's consent. It separately states that data processed abroad under that provision must not be further transferred to, or processed in, a third country without express consent. The Data Protection and Privacy Act, section 19, also addresses overseas processing/storage.

**AMMB engineering consequence:** Uganda-origin transfers need an explicit jurisdiction-specific decision and onward-transfer control. A provider's primary hosting region is insufficient if support access, backups, subprocessors, AI inference or telemetry route the data to another country. Counsel should confirm current interpretation and any Gazette adequacy notices before a Uganda launch.

### United Kingdom — transfer test and safeguards

The ICO's international-transfer guidance updated 15 January 2026 uses a three-step test to identify restricted transfers and explains the required adequacy regulation, appropriate safeguard or statutory exception. Its transfer-risk-assessment guidance, updated in November 2026, reflects the Data (Use and Access) Act 2025 terminology: a "data protection test". Where appropriate safeguards are relied upon, the assessment and any supplementary measures must be completed and made legally effective.

**AMMB engineering consequence:** UK-origin transfers must be assessed based on the actual transfer chain and initiating organisation, not only the vendor's registered office. Maintain the selected safeguard, assessment, supplementary measures, contract execution, recipients and reassessment triggers.

### Source register

1. Kenya ODPC, *Guidance Notes for Cross-border Data Transfers* (2026): https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf
2. Kenya ODPC, *Guidance Note on Artificial Intelligence* (2026): https://www.odpc.go.ke/wp-content/uploads/2026/11/GUIDANCE-NOTE-ON-ARTIFICIAL-INTELLIGENCE-.pdf
3. Uganda, *Data Protection and Privacy Regulations, 2021*, regulation 30: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf
4. Uganda Legal Reform Commission, *Data Protection and Privacy Act*, section 19: https://publications.ulrc.go.ug/laws-of-uganda/19/acts/218
5. UK ICO, *A guide to international transfers*, updated 15 January 2026: https://ico.org.uk/for-organisations/uk-gdPR-guidance-and-resources/international-transfers/a-guide-to-international-transfers/
6. UK ICO, *Completing a transfer risk assessment*, updated November 2026: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/completing-a-transfer-risk-assessment/

### Scope and review caveat

These sources establish specific research findings for Kenya, Uganda and the UK; they do not establish that every AMMB data flow is lawful or that every country in the target geography has been reviewed. The EU/EEA, Tanzania, Rwanda, Burundi, Nigeria, Ghana, Senegal, Côte d'Ivoire, North/Southern Africa, US, Canada and Gulf jurisdictions remain separate country-by-country work items. Legal status, regulator decisions, commencement and adequacy notices must be rechecked immediately before each launch and material processing change.


## 9. East African regional transfer framework — status update (24 December 2026)

The East African Community's 23 November 2026 announcement confirms that Partner-State experts met in Moshi from 17–21 November to advance a proposed EAC Bill on Cross-Border Data Flows and Data Protection. The meeting produced a legislative scheme and the Secretariat was tasked with further clause-by-clause drafting and consolidation by 15 February 2027. The announcement describes a bill in development, not an enacted regional transfer permission or an operative adequacy decision.

The EAC's 25 June 2026 announcement had described a proposed regional Cross-Border Data Flows Framework undergoing validation by Partner-State experts. Taken together, these announcements show active regional harmonisation work but do not displace current national transfer laws.

**AMMB implementation consequence:** do not implement an EAC-approved shortcut or assume free-flowing data between EAC states. Keep country-specific legal rule sets and recipient/onward-recipient assessments active until an applicable regional instrument is formally adopted, enters into force, is implemented where required, and its interaction with national laws is confirmed by counsel. The transfer registry should support versioned regional rules without treating proposals or draft bills as effective law.

### East African operating assumptions requiring verification

- Kenya, Uganda, Tanzania, Rwanda and Burundi must each have a separately versioned legal rule set and regulator/evidence record.
- Rwanda's prior-approval and authorization requirements must be assessed separately; do not infer that a regional proposal removes them.
- Uganda's regulation 30 requires explicit analysis of third-country onward transfers where the personal data was processed abroad under that provision.
- Hosting, backups, support access, telemetry, fraud services, messaging, AI inference and subprocessors are distinct data-flow edges.
- Each flow needs an identified controller/processor role, purpose, data category, destination, legal basis, safeguard, recipient contract, onward-transfer condition and reassessment trigger.
- A regional framework may later simplify evidence reuse, but should not erase country-specific restrictions or the need to assess third-country transfers.

### Sources

1. EAC Secretariat, *EAC Advances Regional Framework for Trusted Cross-Border Data Flows and Data Protection*, 23 November 2026: https://www.eac.int/eadrip-news-updates/3625-eac-advances-regional-framework-for-trusted-cross-border-data-flows-and-data-protection
2. EAC Secretariat, *EAC advances development of Regional Framework for Secure Cross-Border Data Flows*, 25 June 2026: https://www.eac.int/eadrip-news-updates/3554-eac-advances-development-of-regional-framework-for-secure-cross-border-data-flows-to-power-east-africa-s-digital-economy
3. Uganda, *Data Protection and Privacy Regulations, 2021*, regulation 30: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf

### Evidence boundary

This is a research status update based on EAC Secretariat announcements. It is not a legal opinion, proof of enactment, commencement, ratification or national implementation. Recheck the EAC Gazette, national gazettes and regulator notices before relying on any future regional framework.


## Round566 — global research and live implementation audit — 24 December 2026

See [Round566 whole-ecosystem global research and live audit](./ROUND566_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_AND_LIVE_AUDIT_2026-12-24.md). This checkpoint revalidates the 18 research domains and 16 delivery tracks; distinguishes the preview frontend and selected server policy/model foundations from integrated operations; records the latest merged PRs #570–#573 and PR #574 pending exact-head validation; and documents the current root build, authenticated API, live tenant, MAC/MAD, privacy, egress and agent blockers. The GitHub branch-protection API was inaccessible to the connected integration (403), so current protection could not be certified. All 97 requirements remain UNVERIFIED — NOT ACCEPTED; production remains NO-GO.


## Round567 — Kenya AI governance, Uganda offshore processing and EU–Kenya adequacy — 24 December 2026

See [Round567 research addendum](./ROUND567_KENYA_AI_UGANDA_OFFSHORE_PROCESSING_AND_EU_ADEQUACY_RESEARCH_2026-12-24.md). The ODPC AI Guidance Note treats transient offshore inference as a transfer and calls for provider, destination, training-use, safeguards and rights assessments. Uganda regulation 30 includes onward-third-country restrictions; 2025 reporting of the PDPO decision indicates foreign entities handling Ugandan citizens' data remain in scope and transfer records are expected. The EU–Kenya Commission statement of 16 November 2026 announces an adequacy adoption process, not an effective adequacy decision. Universal egress enforcement remains open under #453.


## Round579 — Africa and diaspora Muslim-matrimony competitor research refresh — 25 December 2026

**Evidence boundary:** public product pages and store listings were reviewed on 25 December 2026. Feature and price statements below are vendor-published claims, not independently tested functionality, verified conversion data, or legal compliance certification. Prices are snapshots and must be rechecked before commercial decisions.

### Competitor landscape observed

- **Muzz:** its public matrimony page reports a worldwide Muslim audience and highlights religiosity/family/lifestyle filters and an Islamic etiquette screen. Its app-store listing describes selfie and ID verification, photo visibility controls, chaperone/Wali participation, voice/video and safety support. These are vendor descriptions; AMMB should benchmark the actual member journey, regional availability and current plan gates.
- **Pure Matrimony:** public feature material emphasizes detailed profiles, intentional search rather than swiping, structured membership-based messaging and optional Wali participation. Its terms describe 18+ eligibility, verified Wali accounts, member permission and the ability to restrict/remove Wali access. This is a useful benchmark for delegated access and consent revocation, not proof of a universal best practice.
- **SingleMuslim:** retain as a major competitor in the global benchmark set. Current public pricing/features were not independently established in this research pass; do not copy historical prices or infer current plan entitlements.
- **Spouse.ng (Nigeria):** public pricing page shows free registration/discoverability and one-time NGN plans, including Standard (NGN 10,500 / 30 days / 15 profiles), Premium (NGN 22,500 / 30 days / 35 profiles), Unlimited (NGN 185,000 / 180 days or NGN 275,000 / 365 days) and ELITE (NGN 550,000 / 365 days). It markets Wali/family review, privacy/discretion and genotype-aware matching. The site explicitly says genotype safeguards are based on declared information, not medical verification; AMMB must not describe such self-declaration as clinical screening.
- **Connect-Nikah (South Africa):** public page advertises free and R99/30-day Premium tiers, Wali dashboard, optional chaperone mode, structured first contact, multi-dimensional matching and optional ID verification. These claims require independent usability, security and safeguarding checks before using as feature-parity evidence.
- **Linking Hearts (South Africa):** public page describes private, human-guided matchmaking without public profiles or member photographs, with technology-assisted compatibility shortlisting and human review. It represents a concierge/private-bureau model distinct from self-service apps.
- **Nikah.com South Africa:** public page advertises mobile-verified profiles, search, direct communication and notifications. Independently validate active regional operations, support and current pricing.
- **JoDate:** public page markets African and diaspora matchmaking, profile verification, family-assisted introductions, search filters and post-match wedding services. Its visible directory includes multiple faith categories, so it is a broader African matrimony competitor rather than a Muslim-only service.
- **LoveHabibi:** public African Muslim marriage pages show pan-African discovery and diaspora reach. It is a broader cross-community discovery competitor; verify current safety controls and whether its experience is marriage-first or mixed-intent in each market.

### Market sizing evidence and caution

A commercial market-research publisher estimates the global online-dating market at USD 12.1 billion in 2025 and USD 13.0 billion in 2026, projecting USD 21.4 billion by 2033. This is a third-party estimate of the broad online-dating category, not the Muslim marriage segment, Africa-only addressable market, or AMMB serviceable obtainable market. Do not use it as AMMB's TAM without independent methodology, country-level smartphone/connectivity, adult Muslim population, willingness-to-pay and competitive penetration research.

### AMMB product differentiation hypotheses to test

1. **Pan-African and diaspora chapter network:** country-level trust, local language/cultural context, and cross-border matching with explicit jurisdiction controls.
2. **Consent-governed Wali/family participation:** granular roles, time-limited scopes, member-controlled visibility, audit history and reliable revocation.
3. **Human-led safety and moderation:** transparent evidence review, independent appeals, safeguarding escalation and no automated final adverse decisions.
4. **Privacy-first discovery:** private-by-default photos and profile fields, controlled disclosure and safe structured introductions.
5. **Verified, explainable matching:** distinguish declared attributes from independently verified evidence; publish understandable match factors and fairness checks.
6. **Community and service ecosystem:** chapters, events, counselors and vetted service providers, without allowing commercial partners to access member data by default.
7. **Transparent local pricing:** country-specific payment methods, taxes/refunds and no deceptive auto-renewal; validate willingness to pay before setting prices.

### Research gaps and next validation

- Obtain dated screenshots or archived evidence for competitor price/plan changes; test logged-out and sandbox member journeys where lawful.
- Interview members, families, Walis, imams, matchmakers and safeguarding practitioners in representative East, West, North and Southern African markets and diaspora communities.
- Estimate addressable demand bottom-up by country and acquisition channel; separate Muslim marriage intent from general dating-app usage.
- Validate competitor claims for identity proofing, moderation response, privacy controls, accessibility and Wali revocation.
- Conduct local counsel review of pricing, refunds, subscriptions, consumer disclosures, privacy, profiling and international transfers before country launch.
- Keep market claims, vendor claims, measured outcomes and legal conclusions in separate evidence fields.

### Sources checked

1. Muzz, Muslim matrimony: https://muzz.com/us/en/muslim-matrimony/
2. Muzz Google Play listing: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
3. Pure Matrimony feature comparison: https://purematrimony.com/blog/feature-by-feature-where-pure-matrimony-takes-a-different-approach
4. Pure Matrimony terms: https://purematrimony.com/terms-and-conditions
5. Pure Matrimony privacy policy: https://purematrimony.com/privacy-policy
6. Spouse.ng pricing: https://spouse.ng/pricing
7. Spouse.ng about: https://spouse.ng/about
8. Connect-Nikah South Africa: https://connect-nikah.co.za/
9. Linking Hearts South Africa: https://linkinghearts.co.za/
10. Nikah.com South Africa: https://za.nikah.com/
11. JoDate: https://www.jodate.com/
12. LoveHabibi African Muslim marriage: https://www.lovehabibi.com/marriage/african-muslim-marriage/
13. Grand View Research, online dating market report: https://www.grandviewresearch.com/industry-analysis/online-dating-market-report

**Research status:** competitor landscape refresh added; not a complete competitor audit, user research programme, verified pricing database, market sizing study or legal clearance.

## Round583 — whole-ecosystem global research and implementation checkpoint — 24 December 2026

[Round583 report](./ROUND583_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_AND_IMPLEMENTATION_CHECKPOINT_2026-12-24.md) consolidates the 18 research domains, Africa/diaspora jurisdiction groups, competitor benchmark, cross-border/AI research implications, 16 delivery tracks, implementation evidence and release blockers. PR #580 merged at `f1ab8cbc0c603d83aa80dffdfe3ded90b7b00578` (MAC test/preview environment contract; five exact-head checks passed). PR #581 merged at `a90a0e9cd319c5b988a594ddc231645b19bbb1f9` (strict persisted transfer-consent revocation identity validation; five exact-head checks passed). PR #582 merged at `e2d37e91f623095c0fc3d13b75a724c516d6d078` after all four exact-head checks passed; it adds strict string validation for data-rights subject/reviewer/approver identities and regression tests against hostile coercion. These are isolated contract/policy changes, not complete route/service/worker or runtime acceptance. All 97 requirements remain UNVERIFIED — NOT ACCEPTED; production remains **NO-GO**.


## Round588 — whole-ecosystem continuation and data-rights date-integrity audit — 24 December 2026

[Round588 report](./ROUND588_WHOLE_ECOSYSTEM_CONTINUATION_AND_DATA_RIGHTS_DATE_INTEGRITY_AUDIT_2026-12-24.md) records PR #587 merged at `7909a35cefa8c1c0d7a4b8127af8e5ae3743a2a4` after both exact-head required workflows passed. PR #587 applies intrinsic Date validation to transfer-consent and onward-transfer evidence. PR #588 merged at `b2080652c7dbd39efd775d39b476f2113a96067e` after all four exact-head checks passed; it adds intrinsic Date validation and numeric chronology comparisons to data-rights lifecycle evidence (13 focused tests passed). This remains a policy-level safeguard, not authenticated data-rights route/service/worker integration or runtime acceptance. Issues #6, #32, #47, #90, #91, #103, #110, #160, #420 and #453 remain active workstreams. All 97 requirements remain UNVERIFIED — NOT ACCEPTED; production remains **NO-GO**.


## Round589 — notification outbox nested Date integrity and global status refresh — 24 December 2026

[Round589 report](./ROUND589_WHOLE_ECOSYSTEM_STATUS_AND_NOTIFICATION_OUTBOX_DATE_AUDIT_2026-12-24.md) records PR #588 merged at `b2080652c7dbd39efd775d39b476f2113a96067e` and PR #589 merged at `b299bbbcd9abc5dc4ef79728a3f7307884119afb`. PR #589 hardens recursive notification-outbox query-update Date inspection with intrinsic Date validation and regression tests; all four exact-head workflows passed and the focused suite passed 11/11. This does not implement the notification worker or transactional delivery lifecycle. The 18-domain research baseline, 16 delivery tracks, open recovery/runtime work and production NO-GO status remain unchanged.


## Round592 — global research and tenant-query safety update — 24 December 2026

[Round592 report](./ROUND592_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_AND_TENANT_QUERY_AUDIT_2026-12-24.md) records PR #591 merged at `a8782410abc18d814dc41369645703eab7f124bf` after all five exact-head workflows passed. Tenant query filter, aggregation and update validation now checks Date scalars with intrinsic Date operations and rejects invalid Date instances and Date proxies. The report refreshes the 18-domain research map, current source/build boundary, archive-recovery caveats, 97-requirement crosswalk status, open parallel work and the branch-protection/production gates. No full-stack or runtime acceptance is claimed.


## Round595 — whole-ecosystem global research refresh — 24 December 2026

[Round595 report](./ROUND595_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_REFRESH_2026-12-24.md) adds primary-source research on Kenya's 2026 AI, cross-border transfer and privacy-enhancing technology guidance; Uganda Regulation 30; UK ICO transfer-risk assessments; EU/EEA transfer mechanisms; and a dated public competitor snapshot. It records that provider-aware transfer controls must cover AI inference, telemetry, backups, support access, keys, model updates and onward processing. PR #593 merged at `ddae008afe59cc1ba778a4ec572fd79006479299` after exact-head tenant-query, frontend-build and tenant-isolation/privacy/recovery-governance workflows passed. This remains helper-level hardening, not live tenant runtime acceptance.


## Round610 continuation — 25 December 2026

The latest checkpoint is [Round610](./ROUND610_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_AND_AUTONOMOUS_REMEDIATION_2026-12-25.md). It preserves the 18-domain research and 16-track delivery baseline, records the latest observed PR #609 lifecycle `$rename` hardening and successful post-merge recovery-governance, tenant-query-safety and frontend build/test workflows, and reaffirms that focused source/CI evidence is not end-to-end acceptance. All 97 requirements remain UNVERIFIED — NOT ACCEPTED; production remains NO-GO.


## Round874 continuation — 2 January 2027

The current canonical checkpoint is [Round874](./ROUND874_ACC_CALLER_CANCELLATION_AND_SEMANTIC_DOC_AUDIT_2027-01-02.md), at current main `da37da0e04a45acf87d732fba0599b99707fb439` (ACC source commit `e03bc6a08ac70e7b5ab0b991d4ac7a6595c3887f`; documentation merge `da37da0e04a45acf87d732fba0599b99707fb439`). Post-merge documentation-integrity and recovery-governance checks passed. PR #1218 adds caller-cancellable ACC statement-evidence verification with passing tenant-query-safety, frontend build/test and recovery-governance checks. This is a bounded verifier improvement, not a complete ACC funds lifecycle or end-to-end database transaction deadline.

Continue the ecosystem workstreams in parallel across frontend recovery/accessibility, backend runtime/deadlines, CP/ACC/AROC/AROCC/ADW, MAC/MAD, Developer Platform, WordPress/WooCommerce, privacy and cross-border enforcement, agent/Telegram, historical recovery and semantic documentation review. All 97 security requirements remain UNVERIFIED — NOT ACCEPTED; main branch protection remains disabled; production remains NO-GO.


## Round875 continuation — 2 January 2027

Current main is `621e6357a3c6dce847dd1df2f767c6505c663c91`. PR #1221 propagates caller cancellation through shared tenant mutation callbacks and checks after awaited domain/audit/outbox operations; exact-head tenant-query safety passed 355/355 tests and canonical-main tenant-query, frontend, recovery and related module workflows passed. This is cooperative transaction callback cancellation only, not a full request deadline or guaranteed cancellation of an in-flight commit.

Continue parallel delivery across frontend recovery/responsiveness/accessibility, backend runtime/deadlines, all FMP components, MAC/MAD, Developer Platform, WordPress/WooCommerce, privacy and cross-border controls, agent/Telegram, historical recovery and semantic documentation. All 97 requirements remain UNVERIFIED — NOT ACCEPTED; main branch protection remains disabled; production remains NO-GO. See [Round875](./ROUND875_TENANT_TRANSACTION_CANCELLATION_AND_ECOSYSTEM_AUDIT_2027-01-02.md).


### Round875 ACC intake cancellation addendum — 2 January 2027

PR #1223 merged at `e711d2497910552dfc4150bb5762e0d2439ccdf0`. ACC intake now passes its caller AbortSignal into the shared tenant transaction cancellation path; exact-head and canonical-main tenant-query, FMP, frontend and recovery checks passed. This is cooperative cancellation at transaction callback boundaries only. Full request deadlines and MongoDB in-flight command/commit handling remain open. All 97 requirements remain UNVERIFIED — NOT ACCEPTED; production remains NO-GO.
