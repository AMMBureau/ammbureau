# Round461 — whole-ecosystem global research, current implementation and parallel delivery

**Date:** 24 December 2026  
**Canonical baseline:** `main` at `de8a6d3e4fa63e277d01d996d8259acc2ddbc8c5`  
**Previous audit:** Round457, supplemented by Rounds458–460  
**Scope:** live GitHub repository/tree, current CI and pull requests, implementation/runtime boundaries, global research delta, parallel delivery and release gates.

## Executive decision

AMMB has a broad product architecture and meaningful frontend, domain-contract, selected backend-model and CI foundations. It is **not yet verified as a complete authenticated, persistent, production-operational marriage bureau platform**.

- Production: **NO-GO**.
- Production-certified requirements: **0/97**. The 97-item register is a traceability baseline, not an acceptance claim.
- Main branch protection: **disabled** (`protected=false`).
- Main after PR #469: `de8a6d3e4fa63e277d01d996d8259acc2ddbc8c5`; recursive tree: **644 entries**, not truncated.
- PR #469 merged after all three exact-head checks succeeded; post-merge recovery-governance run #51571588469 succeeded.
- The frontend is a Vite/React preview workspace with a package manifest and lockfile under `frontend/`; there is no root package manifest in the inspected tree.
- Selected server models and helper/contracts exist, but a complete authenticated server bootstrap/API/worker graph, live MongoDB acceptance and production staging were not established.

This report updates the live repository snapshot and research delta. Earlier reports remain useful for historical source lineage and detailed module evidence; they must not override this newer baseline.

## 1. Whole-ecosystem global research map

The research programme spans 18 connected domains:

1. **Market, business model and operating economics:** adult member segments, bureau-led versus self-service journeys, acquisition, conversion, retention, support load, pricing and sustainable unit economics.
2. **Competitor/product benchmark:** Muzz, Salams, Pure Matrimony, Nikah.com, SingleMuslim, Muslima, InShAllah, Mawada, Zauj and LoveHabibi. Separate vendor-described features from independently verified claims; compare onboarding, identity, matching, wali/family, safety, moderation, subscriptions and regional coverage.
3. **Uganda bureau operations:** registration/consent, staff workflows, chapter/bureau responsibilities, safeguarding, complaint handling, retention and regulator engagement.
4. **African market expansion:** country-by-country readiness for Kenya, Nigeria, Ghana, South Africa and other target markets; local payments, languages, identity evidence, support and operational partners.
5. **Diaspora expansion:** UK, EU/EEA and other diaspora markets; transfer routes, consumer expectations, local support and applicable privacy/consumer rules.
6. **Marriage-intent governance and safeguarding:** adult-only access, informed consent, anti-coercion safeguards, Wali/family boundaries, abuse escalation and human oversight.
7. **Identity and account integrity:** registration, verification, session security, MFA/passkeys, account recovery, abuse resistance and staff access.
8. **Profiles, privacy and consent:** data minimization, sensitive-field visibility, consent records, retention, media controls, access/export/correction/erasure and legal holds.
9. **Discovery and matching:** eligibility, preferences, country/region filters, privacy-preserving projections, ranking transparency, blocking and fairness review.
10. **Introductions and Wali/family:** invitation lifecycle, explicit scoped consent, expiry, revocation, conflict handling and downstream cache/queue invalidation.
11. **Trust, safety and moderation:** reports, evidence access, case triage, reviewer independence, appeals, escalation, auditability and emergency response.
12. **Communications:** private messaging, media, notification preferences, durable delivery, retries, abuse controls and provider webhook security.
13. **Payments and entitlements:** pricing, subscriptions, refunds, invoices, provider reconciliation, failed-payment handling and server-enforced entitlements.
14. **Multi-tenant SaaS and chapters:** tenant isolation, chapter membership, staff roles, ownership transfer, tenant lifecycle and platform-vs-tenant authorization.
15. **Autonomous AI agent:** least-privilege tools, explicit approval, budget/lease controls, human escalation, cancellation, audit and safe Telegram operations.
16. **RAG and knowledge governance:** source provenance, tenant partitioning, access filters, freshness, citation, deletion propagation, prompt-injection resistance and evaluation.
17. **MAC/MAD and deployment operations:** provider-independent registry, write-only secret vault, Vercel/Namecheap/Bluehost adapters, environment sync, release orchestration, demo-data controls, monitoring, backup and rollback.
18. **Accessibility, localization, security and resilience:** WCAG 2.2 AA, localization, OWASP verification, NIST identity/AI risk, incident response, disaster recovery and operational assurance.

### Current research delta to incorporate into design and acceptance criteria

- **Uganda:** the Data Protection and Privacy Act 2019 and Data Protection and Privacy Regulations 2021 remain core launch baselines. Regulation 30 addresses processing/storage outside Uganda, requiring the prescribed adequacy demonstration or data-subject consent, and restricts onward transfer. The Act also contains a separate cross-border provision. Do not treat consent as a blanket substitute for a documented transfer assessment, notice, processor contract and onward-transfer controls. Primary references: [Uganda Act 2019 (ULII)](https://ulii.org/en/akn/ug/act/2019/9/eng@2023-12-31) and [Regulations 2021, Regulation 30 (PDPO)](https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf).
- **Kenya:** the ODPC published 2026 cross-border transfer guidance, including safeguards, transfer-impact assessment, legal instruments and onward-transfer controls. The 2026 guidance should be reflected in the transfer registry and contract templates rather than relying only on the 2021 General Regulations. Primary reference: [ODPC 2026 cross-border transfer guidance](https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-on-Cross-Border-Data-Transfers.pdf).
- **Ghana:** the Data Protection Commission’s current site lists Act 843, compliance guidance and DPIA resources; it also lists a 2025 Data Protection Bill as a draft. Treat Act 843 as the existing baseline and monitor legislative status rather than treating a draft as enacted law. References: [Act 843](https://dpc.gov.gh/regulation/instruments/act-843/) and [DPC compliance guidance](https://dpc.gov.gh/about/compliance/).
- **EU AI Act:** as of this audit date, the Act is generally applicable from 2 August 2026, with staged exceptions and high-risk obligations on later dates. AMMB must classify each AI use case by purpose, role and risk; document AI literacy, transparency, human oversight, prohibited-practice screening and vendor obligations. Do not assume that a matchmaking recommender is automatically high-risk or automatically exempt; classify the actual intended purpose. References: [European Commission AI Act FAQ](https://digital-strategy.ec.europa.eu/en/faqs/navigating-ai-act), [Commission regulatory framework](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai), [EUR-Lex summary](https://eur-lex.europa.eu/legal-content/EN/LSU/?uri=OJ%3AL_202401689).
- **Identity assurance:** NIST SP 800-63-4 is the current final digital identity guideline (July 2025); use its risk-based proofing, authentication, authenticator lifecycle and federation concepts as engineering references, not as a claim of NIST certification. [NIST SP 800-63-4](https://csrc.nist.gov/pubs/sp/800/63/4/final).
- **Application security:** OWASP ASVS 5.0.0 is the stable verification baseline (published May 2025). Convert applicable requirements into traceable tests and evidence; do not claim ASVS certification from ordinary CI. [OWASP ASVS](https://asvs.owasp.org/).
- **Other jurisdiction baselines:** continue country-specific legal validation for Nigeria (NDPA 2023), South Africa (POPIA), UK GDPR/UK data protection law, EU GDPR and Chapter V transfers, plus applicable consumer, safeguarding, employment, payment and electronic-communications requirements. These require local counsel and regulator-source review before each market is marked launch-ready.
- **Accessibility and payments:** WCAG 2.2 AA remains the product acceptance target. Apply PCI DSS only to the actual payment scope and architecture; prefer hosted/tokenized payment flows and never store card security codes.

Research is a design input, not legal advice, a DPIA, a transfer approval, a compliance certificate or launch authorization.

## 2. What is implemented in the inspected repository

### Frontend workspace and navigation
- React 19/Vite 6 preview app under `frontend/`, with its own `package.json`, lockfile, TypeScript config and Vite config.
- Main application entrypoints include `frontend/src/App.tsx` and `frontend/src/main.tsx`.
- Navigation covers Overview, My profile, Discover, Introductions, Wali & family, Verification, Reports, Services, Chapters, Events, Notifications, MAC, MAD, Audit trail, Platform settings, Moderation and Help & support.
- Responsive navigation, keyboard/focus behavior, URL/hash navigation, dark-theme and role-preview surfaces exist.
- Country/territory catalogue contains 249 assigned ISO 3166-1 alpha-2 entries. PR #463 added browser-local Discover country-preference persistence with validation/deduplication/sorting and safe storage failure handling. It is not authenticated account synchronization or live candidate filtering.

### Frontend domain and lifecycle contracts
The current tree includes tested lifecycle/policy modules for account security, agent execution/policy, chapters/events/membership/service directory, data rights, deployment provider contract, discovery eligibility/preferences/saved searches, event attendance, introductions, invoice reconciliation, member blocking/consent/media/profile, membership entitlements, private messaging, provider webhook inbox, safety cases, support cases, tenant and tenant-staff access, verification and Wali consent. The repository also contains navigation, country catalogue, API-client and plain-data contracts.

These are valuable, tested domain boundaries; they are not by themselves authenticated API endpoints, persistent services, delivery workers or complete member journeys.

### Backend source foundations
Selected models exist for accounts, appointments, audit logs, auth tokens, blocks, chapters, consent, data-rights requests, erasure/legal-hold plans and receipts, events, introductions, mahr agreements, members, moderation cases/appeals/evidence, nikah checklists, notification outbox/preferences, reports, saved searches, tenants, verification cases and Wali relationships. Selected server helpers cover account-abuse policy, cross-border transfer policy, data-rights review policy, member privacy, tenant context/scope/query safety and validation.

### CI and repository governance
- Frontend build/test, navigation, tenant-query safety and recovery-governance workflows exist.
- PR #469 was merged at `de8a6d3e4fa63e277d01d996d8259acc2ddbc8c5`; exact-head recovery documentation invariants, Round118/123 artifact integrity and tenant isolation/privacy contract checks all passed.
- Post-merge recovery-governance run [#51571588469](https://github.com/AMMBureau/ammbureau/actions/runs/51571588469) passed.
- Main is still unprotected. Required checks, review requirements and restrictions on force-push/deletion are not enforced by branch protection.

## 3. What is not yet demonstrated as operational

- **Authentication:** no verified end-to-end live registration, email verification, login/session issuance, MFA enrollment/step-up/recovery, passkey flow or authenticated authorization graph.
- **Profile and discovery:** no verified live CRUD/media pipeline, account-synced preferences, privacy projection or authenticated server-side candidate retrieval/ranking.
- **Introductions/Wali:** no complete persistent orchestration, expiry/revocation workers, cache/queue invalidation or end-to-end notification behavior.
- **Verification/safety/moderation:** no complete vendor evidence pipeline, secure evidence access, staffed review operations, escalation and transactional audit proof.
- **Messaging/notifications:** no verified durable private messaging/media service, delivery/retry worker, provider webhook lifecycle or end-to-end abuse handling.
- **Chapters/events/services:** navigation/contracts are present; complete authenticated APIs, chapter operations and payment-backed service lifecycle are not verified.
- **Billing:** lifecycle contracts exist; live payment processing, provider reconciliation and enforceable server-side entitlements are not verified.
- **Tenancy/privacy:** selected models, query-safety helpers and hardened pure lifecycle contracts exist; authenticated server authorization, transactional MongoDB enforcement, owner-count concurrency, legal-hold enforcement, export/erasure execution and processor propagation remain open.
- **Agent/RAG/Telegram:** policy/lifecycle contracts exist; durable scheduler/queue, atomic approval/budget/lease persistence, tenant-partitioned retrieval, signed webhook verification and live Telegram provisioning are not verified.
- **MAC/MAD:** provider contract and preview navigation exist; complete vault, non-UI secure provisioning, provider adapters, environment synchronization, release orchestration and demo-data lifecycle are not verified.
- **Operations:** no verified live staging acceptance, MongoDB adversarial tenant test suite, restore rehearsal, monitoring/alerting, rollback exercise or production release evidence.

## 4. Current open pull-request disposition

The three implementation candidate PRs are based on older main commits and need explicit base reconciliation before any merge decision:

- **#452 cross-border transfer assessment:** candidate policy/model work. Rebase/update against current main, inspect the full diff, compile the server graph, verify role authorization and expiry/review workflows, and test actual egress enforcement before merge.
- **#455 independent data-rights reviewer/approver:** candidate model/lifecycle work. Reconcile base, then prove authenticated role separation, transactional audit/outbox, legal holds and export/erasure execution.
- **#458 tenant-scoped Wali consent expiry:** candidate backend model work. Reconcile base, then prove migration, MongoDB behavior, route/worker enforcement and cache/queue revocation propagation.

Do not merge these solely because earlier isolated checks passed. Their base SHAs predate the current `main`; revalidate exact head, base, conflicts and current checks.

Recovery/design PRs #37, #43, #59, #60 and #149 remain held for design-only scope, incomplete historical payloads or lineage/reconciliation gaps. Preserve verified Round20 as a comparison baseline and Iteration16 security deltas; do not apply a blind source overlay.

## 5. Parallel delivery tracks and acceptance evidence

Run these tracks concurrently, but integrate through one shared security/release gate:

1. Source recovery and provenance: exact archives, hashes, parents, manifests and Round20/Iteration16/Round23 semantic reconciliation.
2. Frontend productization: complete member journey, accessible forms, country preference account sync and API integration.
3. Identity/session/MFA: registration, verification, session issuance/revocation, MFA/passkeys and staff authorization.
4. Member/profile/discovery: persistent profile/media, consent, privacy projections, filters and ranking.
5. Introductions/Wali/family: durable state, expiry, revocation and notification propagation.
6. Verification/safety/moderation: evidence custody, reviewer independence, appeals and escalation.
7. Tenant/privacy/data rights: server-side tenant enforcement, transactions, audit outbox, legal holds, export and erasure.
8. Communications: private messages, media, durable notification delivery and webhook security.
9. Chapters/events/services: tenant-scoped operations, attendance, directory moderation and service lifecycle.
10. Billing/entitlements: payment provider integration, reconciliation, refunds and server enforcement.
11. Agent/RAG/Telegram: durable worker lifecycle, scoped tools, approval, budget, retrieval isolation and secure bot provisioning.
12. MAC/MAD/deployment: vault, provider adapters, environment sync, demo data, release/rollback.
13. Cross-border governance: data map, DPIAs, transfer-impact assessments, processor contracts and onward-transfer controls.
14. Quality/accessibility/localization: WCAG 2.2 AA, automated/manual accessibility, localization and usability.
15. Operations/release assurance: live MongoDB tests, observability, backups, restore, incident response and staging acceptance.
16. Repository governance: protect main, required CI, review gates, dependency/security scanning and provenance policy.

Every track must report changed files, exact commit/PR, exact-head CI, post-merge results, runtime evidence and unresolved blockers. Keep researched, coded, merged, tested, runtime-verified and operational states separate.

## 6. P0 release gates

1. Enable main branch protection and required checks/reviews.
2. Establish reproducible dependency installation and a documented full-stack build/test command; do not treat the frontend-only build as a full-stack build.
3. Recover/reconcile source lineage without losing MFA, moderation or tenant/security protections.
4. Implement and test authenticated session issuance, authorization and tenant isolation at the server/database boundary.
5. Prove transactional audit intent/outbox and durable worker semantics.
6. Implement privacy export/erasure/legal-hold and processor propagation.
7. Verify real messaging, notification, payment and provider webhook flows.
8. Complete MAC secret vault/provisioning and release controls; never commit secret values.
9. Complete accessibility, localization, abuse/safeguarding and jurisdiction-specific legal review.
10. Pass staging acceptance, adversarial tests, backup/restore and rollback rehearsal.

**Release decision:** production remains **NO-GO** until all applicable gates have verifiable evidence. Do not represent the preview as an operational matchmaking service.

## Source references

- [Uganda Data Protection and Privacy Act 2019](https://ulii.org/en/akn/ug/act/2019/9/eng@2023-12-31)
- [Uganda Data Protection and Privacy Regulations 2021](https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf)
- [Kenya ODPC 2026 cross-border transfer guidance](https://odpc.go.ke/wp-content/uploads/2026/09/ODPC-%E2%80%93-Guidance-Notes-on-Cross-Border-Data-Transfers.pdf)
- [Ghana DPC — Act 843](https://dpc.gov.gh/regulation/instruments/act-843/)
- [Ghana DPC — compliance guidance](https://dpc.gov.gh/about/compliance/)
- [European Commission — AI Act FAQ](https://digital-strategy.ec.europa.eu/en/faqs/navigating-ai-act)
- [NIST SP 800-63-4](https://csrc.nist.gov/pubs/sp/800/63/4/final)
- [OWASP ASVS 5.0.0](https://asvs.owasp.org/)
- [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)
