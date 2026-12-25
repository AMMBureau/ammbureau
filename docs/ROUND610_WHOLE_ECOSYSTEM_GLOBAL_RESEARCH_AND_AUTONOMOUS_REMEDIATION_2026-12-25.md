# Round610 — Whole-Ecosystem Global Research, Implementation Audit and Autonomous Remediation

**Audit date:** 25 December 2026  
**Repository:** [AMMBureau/ammbureau](https://github.com/AMMBureau/ammbureau)  
**Evidence basis:** current default-branch files, latest observed merged change, GitHub Actions results, global research register, implementation status and open P0/P1 issues.  
**Latest observed merged code change:** PR #609, commit `68b72129a7f7e7547ddbc93aa7850c84ef7fd091`.  
**Observed post-merge workflows for that commit:** recovery governance, tenant query safety, and frontend build/tests — all completed successfully (run IDs 51790353108, 51790353155, 51790353174).  
**Production decision:** **NO-GO**.  
**Requirement acceptance:** **0/97 production-certified; all 97 remain UNVERIFIED — NOT ACCEPTED**.

> This report separates source implementation, policy/helper contracts, isolated candidate evidence, preview UI, authenticated runtime and production acceptance. Passing focused CI does not prove a complete operational application.

## 1. Executive conclusion

AMMB has advanced beyond a documentation-only repository. Canonical main contains a React 19/Vite/TypeScript frontend preview workspace, a 249-entry country/territory catalogue, selected tenant/privacy/security foundations, Mongoose models, lifecycle policies, transfer-assessment contracts, agent lifecycle contracts and focused automated workflows.

It is not yet a complete authenticated marriage-bureau platform. The frontend README explicitly describes the shell as a preview; the root application dependency manifest and complete server bootstrap/routes/services/workers have not been established. The Round20/Round23/Iteration16 source candidates still require provenance-aware reconciliation and integration. Live MongoDB, object storage, payment, Telegram, deployment and authenticated end-to-end acceptance are not established.

The immediate programme is therefore dual-track:
1. Continue independently safe policy, model, contract, test and documentation remediation in parallel.
2. Recover and reconcile the complete application and establish the root/server build and authenticated runtime before claiming product operation.

Do not overlay unverified archives on main, weaken Iteration16 tenant protections, or promote isolated candidate test results to canonical application acceptance.

## 2. Global research inventory

The canonical research register defines **18 research domains** and **16 coordinated delivery tracks**. The geographic scope is country-specific across Africa and diaspora markets.

### 2.1 Markets and jurisdiction groups

- **East Africa:** Uganda, Kenya, Tanzania, Rwanda and Burundi.
- **West Africa:** Nigeria, Ghana, Senegal, Côte d'Ivoire and neighbouring markets.
- **North Africa:** country-specific privacy, consumer, online-safety, identity, marriage-service and payment requirements.
- **Southern Africa:** country-specific privacy, consumer, online-safety, identity, marriage-service and payment requirements.
- **Wider Africa:** expansion only after country-level legal and operational evidence.
- **Diaspora markets:** United Kingdom, EU/EEA, United States, Canada and Gulf states.

A regional framework, draft bill, protocol, workshop or announcement is not automatically an effective national permission. Each country dossier must record enactment, ratification, commencement, implementing rules, regulator guidance, territorial scope and applicability.

### 2.2 The 18 research domains

1. **Market and operating model:** market sizing, member segments, diaspora demand, marriage-bureau economics, pricing, acquisition, trust and launch sequencing.
2. **Competitors and trust benchmarks:** Muzz, Pure Matrimony, SingleMuslim and regional alternatives; verification, privacy, Wali/chaperone support, moderation, pricing, member safety and product differentiation. Revalidate claims against current primary product evidence.
3. **Country legal framework:** privacy, marriage-related service obligations, consumer protection, online safety, payments, marketing, regulator guidance and effective dates.
4. **Safeguarding and adult eligibility:** adult-only access, identity/age assurance, informed consent, non-coercion, family participation boundaries, reporting, escalation and referral procedures.
5. **Identity and account security:** registration, email verification, MFA, passkeys, recovery, session/device security, abuse detection and secure support.
6. **Member privacy and profile visibility:** sensitive profile data, privacy by default, visibility controls, data minimisation, image/media privacy, retention and deletion.
7. **Discovery, matching and fairness:** compatibility, ranking quality, explainability, bias/fairness evaluation, abuse resistance, filters, saved searches, block enforcement and consent.
8. **Introductions and Wali/family delegation:** scoped delegation, verification, expiry, consent capture, revocation, supervised communication and durable audit evidence.
9. **Verification, moderation and appeals:** evidence collection, reviewer separation, moderation queues, independent appeals, evidence access, safety cases and reviewer accountability.
10. **Messaging and media:** private communication, media/voice/video lifecycle, reporting, encryption, retention, notification safety and abuse response.
11. **Payments and subscriptions:** provider-verified payment events, invoices, refunds, disputes, chargebacks, entitlements, tax and financial controls.
12. **Chapters and tenant operations:** country chapters, regional operations, staff access, matchmakers, counselors, service providers, tenant provisioning and tenant closure.
13. **Data rights, retention and erasure:** access, export, correction, erasure, legal holds, backup propagation, evidence receipts and independent review.
14. **AI agent governance:** human oversight, least-privilege tools, approvals, prompt-injection resistance, usage/cost limits, observability, escalation and safe handoff.
15. **Tenant-isolated knowledge and RAG:** retrieval isolation, source provenance, permission filtering, citation, deletion propagation, freshness and evaluation.
16. **MAC deployment control plane:** provider-independent deployment registry, secret vault, provider adapters, environment sync, secret rotation, release orchestration and rollback.
17. **MAD operational lifecycle:** demo-data ownership, enable/disable/hide/delete, complete cleanup, audit, support and safeguards against production-data contamination.
18. **Accessibility, localization, resilience and operations:** WCAG, localization/RTL, responsive design, observability, incident response, backup/restore, disaster recovery, performance and release assurance.

### 2.3 Regulatory and assurance research baseline

The current repository research register records:
- Kenya ODPC 2026 cross-border transfer guidance and its implications for recipient roles, safeguards, rights, onward transfers and accountability.
- Uganda Data Protection and Privacy Act/Regulations, including overseas processing/storage and distinct subsequent-third-country requirements requiring country-specific analysis.
- UK GDPR / UK data protection law and ICO international-transfer guidance, including transfer mechanisms and transfer-risk assessment.
- Nigeria NDPA and NDPC guidance.
- EAC and IGAD regional initiatives as proposals or developing mechanisms unless and until the relevant legal adoption, ratification, commencement and country applicability are demonstrated.

Engineering assurance references include GDPR/UK GDPR and applicable national laws; OWASP ASVS/API Security; WCAG 2.2; NIST AI RMF; ISO 27001/27701; PCI DSS where payment-card scope applies; and ISO 22301 for continuity. These are design/research baselines, **not certifications achieved by AMMB**.

The register does not certify complete market sizing, a current exhaustive competitor feature audit, or legal clearance for every country listed. Maintain primary-source country dossiers, date-stamped evidence and qualified local-counsel review before country launches.

### 2.4 Cross-cutting research conclusions

- Model cross-border data movement per origin, destination, recipient, purpose, data category, legal basis, rule-set version, transfer instrument, safeguard, onward recipient, review and revocation.
- Treat AI inference, embeddings, translation, moderation, telemetry, backups, support access and subprocessors as possible data-egress paths.
- Apply minimisation and strong authorization to member profiles, identity, Wali/family, verification, moderation and safety records.
- Matching/discovery must enforce age eligibility, consent, privacy preferences, bilateral block checks, fairness and tenant/chapter boundaries.
- Wali delegation must be verified, scoped, expiring, revocable and auditable.
- Payments require provider-verified events, idempotency, reconciliation and server-controlled entitlements.
- Autonomous agents require tenant isolation, least-privilege tools, prompt-injection resistance, approval boundaries, human escalation and durable audit.
- MAC must use write-only secret handling and provider-independent release/rollback controls; MAD must provide provable demo-data cleanup.
- No global legal clearance or certification is implied by this research register.

## 3. What is implemented in canonical main

### 3.1 Frontend workspace and shared UI foundations

- React 19 / Vite / TypeScript isolated frontend workspace.
- Its own package manifest and committed lockfile.
- Dedicated frontend CI workflow.
- Navigation shell and responsive/accessibility foundations.
- Worldwide catalogue containing 249 assigned ISO 3166-1 alpha-2 country/territory entries.
- Country search/filter and browser-local preference persistence.
- Frontend API transport and selected lifecycle contracts/tests.

**Boundary:** the frontend README says account, tenant and role selectors are preview labels only; they do not authenticate users or enforce authorization. Live member metrics and services are not connected. Discover preferences are browser-local and are not synced to member profiles or applied to live discovery. Preview buttons do not create real records or submit member data. This is not the complete recovered Round23 application.

### 3.2 Server, security and domain foundations

Selected source-level foundations include:
- Tenant query/write safety policies and selected tenant-owned Mongoose models.
- Ownership immutability and lifecycle mutation guards.
- Privacy/data-rights and legal-hold policy helpers.
- Consent, erasure receipt and transfer-assessment evidence validation.
- Cross-border transfer assessment policy/model/adapter foundations.
- Audit/outbox and notification-outbox policy foundations.
- Member-block policy and selected regression tests.
- Agent execution and worker lifecycle contracts.
- Active-request uniqueness migration preflight with explicit confirmation and write-quiescence safeguards.

These are not equivalent to a complete authenticated backend or proof that every route, worker, direct database write and outbound processor invokes the controls.

### 3.3 Latest observed merged change

PR #609, commit `68b72129a7f7e7547ddbc93aa7850c84ef7fd091`, hardens lifecycle query-update validation:
- Rejects malformed or custom-prototype `$rename` maps.
- Rejects symbol destination keys and invalid non-string destinations.
- Rejects accessor-backed destinations without invoking getters.
- Rejects attempts to rename protected lifecycle fields.
- Adds regression coverage for hostile input shapes.

Post-merge GitHub Actions for the observed commit completed successfully:
- Recovery governance: run `51790353108`.
- Tenant query safety: run `51790353155`.
- Frontend build and tests: run `51790353174`.

This is a successful focused code/CI change, not full application or production acceptance.

## 4. Module-by-module implementation status

| Module | Current evidence classification | Remaining operational work |
|---|---|---|
| Authentication and account lifecycle | Partial contracts/UI | Integrated identity provider, authenticated routes, verification delivery, MFA/passkeys/recovery, session controls |
| Dashboard | Preview/basic | Authenticated member-specific data and role-aware actions |
| Member profile | Partial | Complete CRUD, visibility, consent and server authorization |
| Discovery and matching | Partial/preview | Live API, ranking, privacy filters, fairness, bilateral block enforcement |
| Introductions | Partial | Durable request lifecycle, consent, state transitions and notifications |
| Wali and family | Partial | Verified scoped delegation, expiry/revocation and access audit |
| Verification | Partial | Secure evidence upload, reviewer workflow, independent decisions and retention |
| Safety reports | Partial | Authenticated reporting, escalation, response SLA and evidence controls |
| Moderation and appeals | Partial | Full case lifecycle, evidence access, independent appeal and audit |
| Messaging and media | Not operational end-to-end | Private messaging, media storage, abuse reporting, retention and access controls |
| Notifications | Policy/outbox foundations | Authenticated event producers, durable workers, provider delivery and retry/reconciliation |
| Chapters and events | Preview/domain foundations | Tenant-scoped membership, staff administration, event lifecycle and API |
| Services/marketplace | Planned/partial foundations | Provider onboarding, trust, discovery, transactions and dispute handling |
| Billing and entitlements | Planned/contract foundations | Provider integration, webhook verification, invoices, refunds and entitlement enforcement |
| Privacy/data rights | Policy/model foundations | Authenticated access/export/correction/erasure routes, independent review, workers and backup propagation |
| Audit/outbox | Helper/model foundations | Atomic mutation+outbox transaction, worker idempotency, terminal failure and reconciliation |
| Cross-border transfers | Policy/model/adapter foundations | Authenticated registry, recipient graph and universal outbound-egress enforcement |
| MAC | Architecture/contracts only | Vault, provider adapters, environment synchronization, release/rollback and connected provisioning |
| MAD | Incomplete | Enable/disable, hide/show, complete inventory, safe deletion and durable cleanup receipt |
| AI agent | Lifecycle contracts only | Authenticated orchestrator, scoped tools, RAG, human approval, monitoring and operational runtime |
| Telegram | Approved design/integration issue | Secure MAC provisioning, webhook verification, idempotency, rate limits and shared-agent adapter |
| Accessibility/localization | Preview foundations | Full WCAG audit, language coverage, RTL, assistive-technology and browser E2E |
| Operations/deployment | CI foundations | Root/server build, staging, deployment, monitoring, backup/restore, rollback and incident drills |

## 5. Sixteen parallel delivery tracks

Continue all tracks in parallel where dependencies permit:

1. Historical source recovery, provenance and frontend reconciliation.
2. Root dependency installation, type checking, build and CI.
3. Authentication, MFA, passkeys and account lifecycle.
4. Tenant, role, chapter, consent and ownership authorization.
5. Profiles, discovery, matching, fairness and block enforcement.
6. Introductions and Wali/family delegation.
7. Verification, moderation, safety and appeals.
8. Messaging, media and notifications.
9. Chapters, events, services and marketplace.
10. Billing, subscriptions and entitlements.
11. Privacy, data rights, retention and erasure.
12. Audit, transactional outbox, observability and reconciliation.
13. MAC deployment control plane and secret vault.
14. MAD demo-data controls and cleanup.
15. AI agent, tenant-isolated RAG and Telegram.
16. Global research, accessibility, localization, security and operations assurance.

Shared contracts must remain canonical. Avoid duplicate policy engines, parallel incompatible authorization models or unreviewed route implementations.

## 6. Critical blockers and their canonical issues

- **#91 — Complete frontend recovery and operationalisation:** preview shell is not the recovered full product frontend.
- **#6 — Reproducible dependency installation and production build:** isolated frontend package exists, but root/server build and full dependency graph remain unresolved.
- **#47 — 97-requirement evidence crosswalk:** map each requirement to candidate files, hashes, tests, integration and acceptance evidence.
- **#160 — Historical source payload recovery:** distinguish complete archives from manifests, partial artifacts and reports; preserve exact hashes and replay evidence.
- **#30 — Round72–Round76 exact patch replay:** missing patch bytes cannot be replaced by reports or inferred reconstruction.
- **#54 — Iteration16 concurrency/security reconciliation:** migration preflight exists, but real route behavior and MongoDB concurrency acceptance remain.
- **#32 — Security audit integrity:** transactional audit/outbox across privileged mutations remains unverified.
- **#420 — Independent privacy review:** frontend/domain guard exists; authenticated backend enforcement remains.
- **#453 — Cross-border transfer registry and universal egress:** policy/model helpers do not establish end-to-end enforcement.
- **#110 — MAC provider-independent deployment control plane:** design/contracts do not establish a connected vault or release runtime.
- **#90 — Autonomous AI agent:** lifecycle contracts do not establish authenticated orchestration or live provider tools.
- **#103 — Telegram shared-agent integration:** token and webhook secret must only be provisioned through a secure vault flow; never put secret values in GitHub or chat.
- **#1 — Protect main:** latest documented repository governance evidence reports main unprotected; branch-protection write/read capability has not been established in this audit.

## 7. Autonomous remediation sequence

### Immediate parallel work
- Keep the 16 tracks active; prioritize source provenance, root/server build, tenant authorization, privacy, audit/outbox and transfer-egress dependencies.
- Continue isolated, testable policy/model fixes on dedicated branches with exact-head CI.
- Update the requirement crosswalk and implementation status from source/test evidence, not feature labels.
- Reconcile frontend route/component/API contracts against Round20, Round23 and Iteration16 before importing application code.
- Preserve all historical artifacts and security deltas; do not overwrite canonical source with an unverified archive.
- Keep MAC secrets write-only and out of source, logs, chat, issues and exports.
- Use synthetic data for tests; do not run destructive migrations or demo cleanup against production.

### Required integration order
1. Establish verified source baseline and path-level provenance.
2. Restore root/server dependency manifests, lockfiles, typecheck and production builds.
3. Integrate authenticated server bootstrap, route/service/worker composition and server-derived tenant/actor identity.
4. Enforce authorization, consent, privacy, block checks and audit at every relevant data path.
5. Validate live behavior using disposable multi-tenant MongoDB and private object storage.
6. Complete browser E2E, accessibility, localization, payment/webhook and agent/Telegram tests.
7. Prove staging deployment, monitoring, backup/restore, rollback and incident response.
8. Obtain country-specific legal and operational sign-off before each market launch.

### Safe automation boundary
Routine repository work—research documentation, code changes, tests, branches, pull requests, CI repair and eligible merges—may proceed autonomously. Do not bypass required reviews or failing checks; do not force-push over unknown work; do not expose credentials; do not make irreversible production data changes or external financial/legal commitments without the relevant safeguards and authorization.

## 8. Production acceptance gates

Production remains **NO-GO** until all applicable gates pass on the exact integrated release candidate:

- Provenance-complete source reconciliation and all 97 requirements mapped.
- Reproducible clean root/client/server dependency installation and build.
- Authenticated API, session, role, tenant, chapter and consent enforcement.
- Multi-tenant negative tests against a disposable MongoDB replica set.
- Transactional audit/outbox, durable retries and failure-injection acceptance.
- Complete data-rights workflows, independent review, legal holds and verified erasure propagation.
- Universal transfer-egress enforcement with recipient/onward-recipient evidence.
- Secure media/object storage, messaging, notifications and moderation.
- Provider-verified payments and entitlement reconciliation.
- MAC vault, provider provisioning, release and rollback acceptance.
- MAD complete demo-data inventory, deletion and cleanup receipts.
- AI/RAG tenant isolation, least privilege, human escalation and Telegram webhook security.
- Browser E2E, accessibility, localization, performance, monitoring, backup/restore and disaster-recovery evidence.
- Country-specific legal review and operational readiness.

## 9. Secret and privacy handling

Document secret names, purpose, ownership, access procedure, rotation, revocation and audit requirements only. Never commit secret values, tokens, private keys, production environment files, database credentials, member personal data or identity evidence.

## 10. Decision

AMMB has verified and useful source-level foundations, and recent focused CI is passing. The complete authenticated application, full backend build, live multi-tenant runtime, connected MAC/MAD, complete agent and production operations are not yet accepted.

**Current decision: CONTINUE DEVELOPMENT; PRODUCTION NO-GO.**  
**Requirement status: 0/97 production-certified; 97/97 remain UNVERIFIED — NOT ACCEPTED.**


## Round624 research refresh — 25 December 2026

This dated addendum supplements the original research baseline. It does not replace country-specific legal review or convert research into launch approval.

### New primary-source and standards findings

1. **Kenya cross-border transfers:** The ODPC's September 2026 Guidance Notes describe the legal bases for transfers under the Data Protection Act and General Regulations, including appropriate safeguards, adequacy, necessity and consent. The guidance discusses standard contractual clauses for controller-to-controller and controller-to-processor transfers, recipient-country legal frameworks, sensitivity of data, onward transfers, remedies and security safeguards. AMMB's transfer register must therefore record exporter/importer roles, purpose, categories, destination, onward recipients, legal basis, safeguard instrument, risk assessment, data-subject transparency and deletion/return terms. Sources: https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-for-Cross-border-Data-Transfers.pdf
2. **EU–Kenya adequacy is not yet a completed decision:** The European Commission's 2026 digital-dialogue update says technical negotiations concluded positively and formal adoption processes are to begin. Do not treat this as an adopted adequacy decision or a blanket authorization for AMMB transfers. Source: https://digital-strategy.ec.europa.eu/en/news/eu-and-kenya-hold-successful-digital-dialogue
3. **Eastern Africa regional transfer work:** IGAD reports a proposed regional common framework and standard contractual clause approach being assessed by authorities in Djibouti, Ethiopia, Kenya, Somalia, South Sudan, Sudan and Uganda. It is a developing regional initiative, not a substitute for each country's effective national law or a currently operational regional transfer permission. Source: https://igad.int/igad-convenes-regional-data-protection-authorities-to-advance-a-common-framework-for-cross-border-data-transfers/
4. **UK dating/social-discovery safety:** Ofcom's 18 May 2026 guidance explicitly addresses dating and social-discovery services under the Online Safety Act. AMMB's UK readiness assessment must map actual service features (user-to-user messaging, image/video uploads, comments and other user-generated content) to applicability and risk duties, including fraud, harassment, intimate-image abuse and grooming risks. Source: https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/dating-and-social-discovery-know-the-online-safety-risks-rules-and-how-to-comply
5. **AI agent security:** OWASP AISVS 1.0 (June 2026) provides 191 testable requirements across 12 chapters. Use it alongside NIST AI RMF, not as a substitute for application security controls. Map agent orchestration, tool permissions, data access, prompt injection, retrieval isolation, logging, monitoring and retirement to explicit tests. Source: https://owasp.github.io/www-project-artificial-intelligence-security-verification-standard-aisvs-docs/
6. **Uganda transfer posture:** Secondary legal tracking last modified 13 February 2026 describes adequacy/equivalence or consent bases and notes the regulator's country list was not yet published at that time. Treat as a verification lead only; confirm the latest primary law, regulations and regulator position before any Uganda data transfer. Source: https://www.dlapiperdataprotection.com/?t=transfer

### Engineering consequences

- MAC must expose a provider-independent data-location and transfer register and block deployment/configuration combinations lacking a documented lawful transfer basis and safeguards.
- Sensitive marital, family, identity and verification data must have explicit data classification, least-privilege access, purpose limitation, retention and deletion controls.
- UK user-to-user features require a feature-by-feature Online Safety Act applicability and risk assessment before launch.
- AI/RAG and autonomous-agent modules require an explicit AISVS/NIST control crosswalk, adversarial testing and human escalation/approval for privileged or irreversible actions.
- Research status remains distinct from implementation, independent verification and legal sign-off.


## Round628 — autonomous global search requirement and architecture — 25 December 2026

AMMB Search is a **global autonomous search and discovery capability**, not a country selector. The product default is discovery across all eligible AMMB markets and countries, subject to country-specific legal/residency constraints and member visibility/consent. Country and region filters narrow that scope; the UI must not silently restrict search to the member's home country.

The 249-entry ISO country catalogue is reference/filter data only. Existing `savedSearchLifecycle.mjs` is a private saved-search lifecycle contract (consent, quota, tenant ownership, audit reference and allowlisted filters), not a live global profile search engine. Existing browser-local country preferences are preview-only and do not query or rank live profiles.

A dedicated specification is now recorded in [AMMB Global Search and Discovery](GLOBAL_SEARCH_AND_DISCOVERY_SPEC_2026-12-25.md). It defines the global default, multilingual/Unicode/typo/transliteration support, explicit safe filters, hard eligibility/consent/visibility/block pre-filters, explainable ranking, provider-neutral search adapters, region-aware/federated indexing, deletion/revocation propagation, evaluation metrics and acceptance gates. Sensitive attributes and private content are excluded from search/ranking by default.

Search architecture must keep the primary database as source of truth and use a minimal, rebuildable search projection. Query-time authorization remains mandatory even with index filters. Regional routing must happen before retrieval where transfer/residency rules require it. Optional semantic/AI reranking must never receive candidates before eligibility and authorization filters.

Current evidence remains: no global profile index/indexer, authenticated global query endpoint, regional query router, multilingual analyzer pipeline, ranking/fairness benchmark, deletion propagation worker or live search UI integration has been established. Global search is therefore **specified, not implemented**.

The same remediation adds canonical UTC validation to the saved-search lifecycle clock, rejecting parseable but noncanonical timestamps. This is helper-level input hardening; it does not add live search functionality.


## Round631 research refresh — AI agent security standard update — 25 December 2026

The OWASP AI Security Verification Standard has advanced beyond the earlier Round624 reference to **AISVS v1.01**, the current stable release observed in the official OWASP project repository. The v1.01 release reports 213 active chapter requirements across 12 chapters, plus 69 Appendix C secure-coding requirements. The release adds and revises controls relevant to agentic orchestration and MCP security. AMMB's prior reference to v1.0 is retained as historical context only; new crosswalks should use version-qualified identifiers such as `v1.01-C9.2.1`.

Engineering consequences for AMMB's AI agent, MAC, Telegram and tenant-isolated RAG tracks:
- Enforce per-tool quotas/timeouts and per-execution recursion, token and spend budgets at runtime.
- Block privileged or irreversible actions until explicit, verifiable approval is obtained; bind approval to complete canonical action parameters and execution context.
- Enforce fine-grained tool and parameter authorization outside the model; re-evaluate authority at each privileged operation and ensure delegated authority cannot exceed the delegator's current authority.
- Keep secrets and approval keys outside model-visible context and isolate the authorization decision point from agent execution.
- Reassess MCP credential binding, request integrity, endpoint-bound consent, proxy authorization isolation and tool discovery scoping against v1.01.
- Test retrieval and vector-store authorization using the end-user context, not merely a broad service account.

Sources (official): OWASP AISVS project documentation https://owasp.org/projects/artificial-intelligence-security-verification-standard-aisvs-docs/ ; immutable/release notes https://github.com/OWASP/AISVS/releases ; AISVS v1.01 C9 agentic controls https://github.com/OWASP/AISVS/blob/main/1.01/en/0x10-C09-Orchestration-and-Agentic-Action.md ; AISVS repository/version policy https://github.com/OWASP/AISVS.

This is a research baseline update, not evidence that AMMB meets AISVS. Agent runtime, tool policy enforcement, RAG isolation and MCP integration remain subject to implementation and independent testing.
