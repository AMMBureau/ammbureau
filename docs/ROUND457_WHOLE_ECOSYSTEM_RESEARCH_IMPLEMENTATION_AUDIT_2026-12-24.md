# Round457 — whole-ecosystem global research, live implementation and parallel remediation audit
**Date:** 24 December 2026  
**Canonical baseline:** `main` at `83f6add1221f353160fb85931446abf714d761e9`  
**Previous implementation:** Round456, PR #463, merge commit `43a58e983c78f0350432266103428215ff4dd929`  
**Scope:** live repository metadata/tree, frontend source, server source inventory, country preference delivery, current pull requests, research map, release governance.

## Executive decision

AMMB has a broad researched product architecture and substantial source-level foundations. The canonical repository is **not yet a complete authenticated, persistent, production-operational marriage bureau platform**.

- Production: **NO-GO**.
- Production-certified requirements: **0/97**. The requirement register remains a traceability baseline, not evidence that each requirement is accepted.
- Main branch protection: **disabled** (`protected=false` at this audit).
- The repository contains a React/Vite frontend preview workspace, selected backend models/helpers, policy/lifecycle contracts, tests and CI workflows.
- A complete root dependency manifest, full authenticated API/bootstrap/worker graph, integrated member runtime, durable agent, complete MAC/MAD control plane and live staging acceptance were not established.
- The latest Discover country preference change (#463) improves browser-local preview persistence only. It does not create member-account sync or live discovery filtering.

This report supersedes earlier snapshots only for the facts rechecked here. It does not promote candidate branches or infer runtime readiness from source tests.

## 1. Whole-ecosystem global research map

The research programme is organized into 18 connected domains:

1. **Global market and business model:** adult member segments, bureau-led versus app-led journeys, acquisition, conversion, retention, trust, pricing, subscriptions and sustainable operating costs.
2. **Competitor/product benchmark:** Muzz, Salams, Pure Matrimony, Nikah.com, SingleMuslim, Muslima, InshAllah, Mawada, Zauj, LoveHabibi and regional African marriage bureaus. Public feature and membership statements are vendor claims unless independently verified; they are not market-share, outcome or safety-audit evidence.
3. **Uganda launch and bureau operations:** member intake, staff-assisted matchmaking, verification, Wali/family processes, case management, safeguarding, chapters, service partners and complaint escalation.
4. **African market expansion:** Kenya, Nigeria, Ghana, South Africa and subsequent markets; local language, payment access, privacy, consumer protection, identity assurance and country-specific operations.
5. **Diaspora expansion:** UK, EU/EEA and other diaspora markets; localization, support coverage, cross-border transfers, payment methods, disputes and controller/processor roles.
6. **Marriage-intent and safeguarding governance:** adult-only access, informed choice, member consent, optional/requested Wali participation, safeguarding, anti-coercion controls and clear separation from civil marriage registration or claims of religious/legal authority.
7. **Identity and account integrity:** registration, email verification, password recovery, MFA, passkeys, session revocation, identity evidence, impersonation, fraud signals and staff accountability.
8. **Member profiles and privacy:** data minimization, sensitive fields, member-controlled visibility, correction, retention, consent, export and deletion.
9. **Discovery and matching:** eligibility, country coverage, filters, saved preferences, explainable ranking safeguards, field-level privacy, blocks, anti-enumeration and abuse resistance.
10. **Introductions and Wali/family:** request, accept/decline, consent, scoped delegation, review, coordination, expiry, cancellation, revocation and auditable state transitions.
11. **Trust, safety and moderation:** reports, blocks, moderation cases, evidence custody, appeals, escalation, safeguarding, reviewer independence and operational response.
12. **Communications:** private messaging, media, notifications, delivery providers, retries, webhooks, spam controls, retention and abuse handling.
13. **Payments and entitlements:** plans, subscriptions, invoices, payment-provider adapters, entitlement derivation, reconciliation, refunds, disputes and PCI DSS scope where applicable.
14. **Multi-tenant SaaS and chapters:** tenant provisioning, chapter membership, staff roles, platform administration, isolation, quotas, offboarding and audit.
15. **Autonomous AI agent:** authenticated task context, tool allowlists, risk classification, human approvals, budgets, leases, idempotency, cancellation, retry, audit, kill switch and handoff.
16. **RAG and knowledge governance:** source provenance, tenant/member partitioning, authorization, retention, deletion propagation, prompt-injection boundaries and retrieval evaluation.
17. **MAC/MAD and deployment operations:** provider-neutral deployment registry, secret references, environment sync/drift, Vercel/Namecheap/Bluehost adapters, release approvals, monitoring, rollback and demo-data lifecycle.
18. **Accessibility, localization, security and resilience:** WCAG 2.2 AA, responsive/mobile UX, regional languages, secure development, incident response, backup, restore, disaster recovery and release assurance.

### Competitor and market research interpretation

The benchmark is a product-capability comparison, not a claim that AMMB should copy every competitor feature. AMMB's differentiators should be tested around bureau-assisted trust, member agency, consent-led Wali/family participation, African operational reach, safety/accountability, local chapter services and transparent privacy controls. Competitor app-store copy, vendor websites and self-reported marriage/member counts must be labelled as vendor assertions. Independent market sizing, user research, conversion benchmarks, pricing validation and regional field research remain necessary before commercial forecasts are treated as reliable.

### Legal, regulatory and assurance research baseline

The current planning matrix includes:
- Uganda Data Protection and Privacy Act 2019 and Regulations 2021.
- Kenya Data Protection Act 2019 and ODPC guidance.
- Nigeria Data Protection Act 2023 and NDPC guidance.
- Ghana Data Protection Act 2012 (Act 843).
- South Africa POPIA, including cross-border transfer conditions.
- UK GDPR and applicable Data (Use and Access) Act 2025 amendments; ICO guidance.
- EU GDPR, including Chapter V international transfers.
- OWASP ASVS 5.0.0, NIST SP 800-63-4, NIST AI RMF, WCAG 2.2 AA and PCI DSS where payment scope requires it.

These are planning baselines, not legal advice, certification or launch clearance. Before each country launch, AMMB needs local counsel review, a jurisdiction-specific legal register, controller/processor mapping, DPIAs where required, transfer assessments, lawful-basis/consent design, retention schedules, processor contracts, incident procedures and evidence of operational controls. Cross-border rules must be versioned and enforced at actual outbound data paths; storing a legal assessment alone is not enforcement.

## 2. Live repository and implementation evidence

### Repository snapshot

- Repository: `AMMBureau/ammbureau`; default branch: `main`.
- Audited main commit: `83f6add1221f353160fb85931446abf714d761e9`.
- Recursive tree: 639 entries; root areas include `.github`, `docs`, `frontend`, `recovery`, `scripts` and `server`.
- Connected GitHub account has admin/push permission.
- Main branch API reports `protected=false`; required review/status enforcement and force-push/deletion protections are not established.
- No root `package.json` was found. `server/index.ts` was not found. The frontend has its own `frontend/package.json` and lockfile.

### Implemented repository foundations

**Frontend preview workspace**
- React 19 / Vite 6 workspace under `frontend/`, with its own dependency manifest and lockfile.
- Workspace navigation for Overview, My profile, Discover, Introductions, Wali & family, Verification, Reports, Services, Chapters, Events, Notifications, MAC, MAD, Audit trail, Platform settings, Moderation and Help & support.
- Responsive navigation, keyboard focus handling, URL/hash navigation, dark-theme toggle and role-preview selector.
- Country/territory catalogue with 249 unique assigned ISO 3166-1 alpha-2 entries and search/filter behavior.
- PR #463 replaced tab-session country preference persistence with browser `localStorage`; validation, deduplication, sorting and safe storage-failure behavior are tested.
- The UI still explicitly identifies the workspace and country preferences as preview-only.

**Server-side source foundations**
- Selected TypeScript/Mongoose model files exist for accounts, members, tenants, introductions, Wali relationships, verification, reports, moderation cases/evidence/appeals, audit, notifications and data-rights/erasure records.
- Selected helpers/contracts exist for tenant context/scope/query safety, member privacy, account-abuse risk, active-request indexing and cross-border transfer policy.
- These files are source foundations. The audit did not establish a complete compiled server application, authenticated route graph, database connection lifecycle, worker registration or production service topology.

**Domain/policy contracts and tests**
- Source-level lifecycle/policy work exists across account security/MFA, profile lifecycle, discovery eligibility/visibility, introductions, Wali consent, blocking/safety, verification, moderation/appeals, notifications, billing/entitlements, support, chapters/events, tenant lifecycle, data rights, agent safety and MAC deployment-plan validation.
- CI workflows cover frontend build/tests, navigation checks, tenant-query safety and recovery governance.
- Passing dependency-free or source-contract tests prove only the tested contract. They do not prove authenticated authorization, Mongoose execution, transactions, distributed workers, external provider delivery or end-to-end member journeys.

### Discover country finding — current disposition

The prior report of missing countries is not reproduced in the current catalogue: the data module contains 249 unique assigned ISO alpha-2 entries. PR #463 is merged and its report records successful frontend navigation, frontend build/tests and Recovery Governance on the final PR head. Country preferences now persist in the same browser profile across browser restarts.

Still not implemented: authenticated account persistence, cross-device synchronization, tenant-aware server preferences or application of country filters to a live discovery API. Browser-local preference state is not a substitute for server-side profile preferences.

### Explicitly incomplete or unverified

- **Authentication:** UI preview and selected account-security/MFA lifecycle contracts exist; live registration/login, session issuance, MFA enrollment/verification/recovery and authorization routes are not established.
- **Member profile:** preview and lifecycle/policy foundations exist; live CRUD, secure media, consent-aware storage and member data APIs are not established.
- **Discovery/matching:** country catalogue and policy contracts exist; authenticated candidate retrieval, server filtering, privacy projection and ranking integration are not established.
- **Introductions/Wali:** lifecycle contracts and selected models exist; authenticated orchestration, expiry/revocation workers, cache/queue invalidation and live notifications are not established.
- **Verification/safety/moderation:** workflow contracts and selected models exist; vendor evidence capture, reviewer operations, secure evidence storage, escalation and transactional audit are not established.
- **Messaging/notifications:** contracts and outbox-related foundations exist; private message/media services, provider adapters, durable delivery/retry and webhook operations are not established.
- **Chapters/events/services:** lifecycle contracts and preview navigation exist; complete authenticated directory, publishing, registration, payment and moderation services are not established.
- **Billing/entitlements:** invoice/refund and entitlement contracts exist; live payment processing, provider reconciliation and enforceable entitlement middleware are not established.
- **Tenant/MAC/MAD:** tenant safety and provider-neutral validation contracts exist; full provisioning, tenant administration UI/API, vault, provider credentials, environment synchronization, deployment execution, monitoring and rollback are not established.
- **Autonomous agent/RAG/Telegram:** lifecycle safety contracts exist; durable queue/worker runtime, authenticated tool execution, signed approval verification, atomic budget/lease persistence, partitioned RAG, live Telegram webhook and operational handoff are not established.
- **Privacy/data rights:** selected data-rights models and lifecycle contracts exist; authenticated export/erasure, legal-hold enforcement, processor propagation and durable receipts are not established.
- **Production operations:** no verified full-stack build, staging acceptance, live MongoDB adversarial tenant tests, restore rehearsal or production release evidence is established.

## 3. Current pull-request disposition

Open implementation candidates at the snapshot:
- [PR #452 — cross-border transfer assessment](https://github.com/AMMBureau/ammbureau/pull/452): model/policy candidate. Current workflow does not compile or execute the TypeScript Mongoose model; authenticated approval route, expiry worker, MongoDB integration and universal outbound enforcement remain outstanding.
- [PR #455 — independent data-rights reviewer/approver](https://github.com/AMMBureau/ammbureau/pull/455): model/lifecycle candidate. Authenticated role enforcement, MongoDB execution, transactional audit/outbox, legal holds and export/erasure runtime remain outstanding.
- [PR #458 — tenant-scoped Wali consent expiry](https://github.com/AMMBureau/ammbureau/pull/458): model/helper candidate. Migration, MongoDB tests, route/worker enforcement and cache/queue revocation propagation remain outstanding.

These PRs must be reviewed on their exact heads and merged only after the stated acceptance evidence is present. Their presence is not counted as merged implementation.

Held recovery/design PRs:
- #37 transactional audit-intent design candidate.
- #43 partial Round29 source evidence.
- #59 partial Round130 durable audit-intent evidence.
- #60 Round131 audit-lineage reconciliation evidence.
- #149 Round221 Express CSRF middleware test preservation.

Do not merge these solely to increase source volume. Require exact payload/hash provenance, semantic review, conflict reconciliation and a defined integration/test target.

Merged latest relevant frontend change:
- [PR #463 — browser-local Discover country preference persistence](https://github.com/AMMBureau/ammbureau/pull/463). Narrow preview improvement; not account persistence or live discovery.

## 4. Parallel execution plan — continue without blocking unrelated tracks

Run these tracks concurrently, with serialized integration at shared schemas, authorization, migrations and release boundaries:

1. **Source recovery/provenance:** preserve Round20/Round23/Iteration16 feature/security deltas; recover missing payloads; hash and compare before replay; no blind overlay.
2. **Frontend productization:** replace preview-only module panels with complete accessible workflows; connect only to authenticated, tenant-scoped APIs; preserve navigation and responsive behavior.
3. **Identity/session/MFA:** implement server bootstrap, registration, verification, login, step-up, MFA/passkeys, recovery, revocation and abuse controls.
4. **Member/profile/discovery:** authenticated profile CRUD, media security, field-level consent, server-side country preferences, eligible discovery and privacy projection.
5. **Introductions/Wali/family:** server-authoritative consent, scope, expiry, revocation, scheduling, audit and notification propagation.
6. **Verification/safety/moderation:** secure evidence, case assignment, independent review, appeals, escalation, blocks and auditable operations.
7. **Tenant/privacy/data rights:** authenticated tenant derivation, live database isolation tests, independent review, export/erasure/legal holds and durable receipts.
8. **Communications:** private messaging/media, notifications, retries, webhook authentication, spam controls and retention.
9. **Community/services:** chapter lifecycle, service directory, event registration, moderation, payments and chapter roles.
10. **Billing/entitlements:** provider adapter, signed webhook verification, reconciliation, refunds, subscription state and server-side entitlement enforcement.
11. **Agent/RAG/Telegram:** durable worker/queue, signed approvals, scoped tool registry, atomic budgets/leases/idempotency, kill switch, partitioned retrieval and webhook lifecycle.
12. **MAC/MAD/deployment:** recovered MAC source/contract, vault-backed write-only secret references, provider adapters, environment drift/sync, release approval, health checks, rollback and demo-data lifecycle.
13. **Cross-border governance:** counsel-reviewed country rule sets, versioned transfer assessments, DPIA and universal egress policy enforcement.
14. **Quality/accessibility/localization:** browser E2E, keyboard/screen-reader review, WCAG 2.2 AA, translation workflows and regional usability testing.
15. **Operations/release assurance:** root reproducible dependency graph, full build, staging, monitoring, incident response, backups, restore/rollback drills and signed release evidence.
16. **Repository governance:** protect main, require reviews and passing checks, restrict force pushes/deletion, and retain immutable provenance and release records.

Each track must report: source files changed, tests run, exact commit/PR, exact-head CI result, post-merge result, runtime evidence and unresolved blockers. Never mark a contract as an operational service.

## 5. P0 acceptance gates

1. Enable main branch protection/rulesets with required reviews, required CI, resolved conversations and force-push/deletion restrictions.
2. Recover and reconcile the complete application source lineage; preserve security deltas and record all unresolved source payload gaps.
3. Establish a reproducible root/full-stack dependency graph and clean build.
4. Establish authenticated API/bootstrap/session and worker registration.
5. Run MongoDB-backed tenant-isolation, authorization, migration/index and adversarial privacy tests.
6. Complete privacy export/erasure, legal-hold, processor propagation and durable audit receipts.
7. Verify account, member, discovery, introduction, Wali, moderation, communication and payment journeys end-to-end.
8. Complete MAC vault/provider/environment/deploy/rollback flows and MAD demo-data/telemetry lifecycle.
9. Complete durable agent/Telegram/RAG controls and operational tests.
10. Complete accessibility, localization, monitoring, backup/restore and incident-response acceptance.
11. Map all 97 requirements to evidence and obtain explicit acceptance; no requirement is production-certified by documentation alone.

## 6. Release decision

**NO-GO for production.** Do not connect real member data, enable public matching, process real payments, provision production secrets or represent preview modules as live services until all applicable gates pass and are independently evidenced.

The next safe engineering increment is parallel source-level progress plus exact-head CI, while backend integration, root build, live database testing and deployment readiness are brought into a reproducible acceptance path.
