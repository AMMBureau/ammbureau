# AMMB Whole-Ecosystem Global Research and Execution Checkpoint

**Date:** 21 December 2026  
**Canonical repository:** https://github.com/AMMBureau/ammbureau  
**Release decision:** PRODUCTION NO-GO  
**Controlling inventories:** 97 requirements; 26 workstreams; seven roadmap phases.

This checkpoint consolidates the current global market, legal, technical-assurance and product research with the verified canonical implementation state and parallel remediation priorities. It is not legal advice, a certification, a competitor security audit, or proof of production operation.

## 1. Whole ecosystem scope

AMMB is a multi-tenant, human-governed Muslim marriage bureau ecosystem, not merely a matchmaking interface. Its 15 capability domains are:

1. Identity and account security: adult eligibility, registration, email/phone verification, sessions, MFA/passkeys, recovery and appeals.
2. Member profiles and privacy: profile lifecycle, preferences, field-level consent, visibility, correction, export, deletion and retention.
3. Discovery and matching: country/region/age/gender filters, saved searches, pagination, ranking, relevance explanations and consent-aware projections.
4. Introductions: request, accept/decline, staff-assisted workflows, Wali review, scheduling, outcomes and follow-up.
5. Wali and family: invitation, relationship verification, delegated permissions, consent, expiry, revocation and audit.
6. Communications: private messaging, media, notifications, delivery retries, abuse reporting and retention.
7. Verification and safeguarding: identity/eligibility checks, reports, blocks, evidence, moderation, escalation and appeals.
8. Bureau and staff operations: matchmakers, counsellors, support, complaints, assignments, SLAs and role separation.
9. Chapters and community: mosque/chapter directories, services, events, attendance, referrals and local staff.
10. Membership and payments: plans, entitlements, checkout, invoices, webhooks, refunds, cancellations, reconciliation and chargebacks.
11. MAC deployment control plane: vault, deployment registry, provider adapters, environment synchronization, release approvals, health checks and rollback.
12. MAD administration: tenant onboarding/suspension/closure, global policy, delegated administration, feature flags and operational oversight.
13. Autonomous agent ecosystem: orchestrator, specialized agents, durable runs/queues, signed approvals, sandboxed tools, budgets, scoped memory/RAG, evaluations and human handoff.
14. Data and infrastructure: tenant isolation, migrations, transactional audit/outbox, retention, erasure, legal holds, backups, restore, monitoring and incident response.
15. Global readiness: country launch packs, language, currency, time zones, accessibility, local payment methods and jurisdictional compliance.

## 2. Global market benchmark

### International product watchlist

- Muzz: discovery, profile privacy, selfie/optional ID verification, Wali/chaperone participation, messaging and voice/video features.
- Salams: Muslim matchmaking/social positioning, profile discovery, verification and paid features.
- Pure Matrimony: marriage-intent positioning, compatibility, privacy and Wali/family support.
- Nikah.com, SingleMuslim, Muslima, LoveHabibi, Zeegah, Wali Marriage, Zauj/NikahForever and InshAllah: benchmark profile discovery, matrimonial intent, communications, memberships and regional reach.
- African/Ugandan watchlist: Barakameet, MyNikahGuide, NikahNamah, Uganda Muslim Marriage Bureau and Noble Marriage Uganda.

First-party product listing observations (vendor claims, not independently audited):
- Muzz Google Play listing: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
- Muzz Uganda App Store listing: https://apps.apple.com/ug/app/muzz-where-muslims-marry/id969997496
- Pure Matrimony Google Play listing: https://play.google.com/store/apps/details?id=com.purematrimony.purematrimonyapp
- Salams Google Play listing: https://play.google.com/store/apps/details?id=com.minderapps.minder

AMMB differentiation is the combined operating model: consent-first member privacy; accountable human-assisted introductions; Wali/family delegation and revocation; safeguarding and appeals; mosque/chapter services; multi-tenant bureau operations; and governed AI assistance that does not make unreviewable consequential decisions.

## 3. Jurisdictional research and launch implications

| Market | Primary framework / authority | Required engineering and governance assessment |
|---|---|---|
| Uganda | Data Protection and Privacy Act 2019; Data Protection and Privacy Regulations 2021; PDPO | Controller/processor obligations, registration, notices, lawful basis, rights, security, breach handling, cross-border transfers and vendor contracts |
| Kenya | Data Protection Act 2019; ODPC; 2021 regulations | Registration, DPIA, rights, breach handling, processor contracts and transfers |
| Nigeria | Nigeria Data Protection Act 2023; NDPC | Territorial scope, lawful processing, rights, security, transfer controls and registration |
| Ghana | Data Protection Act 2012 (Act 843); DPC | Verify current legal status and Gazette text; registration, principles, rights and guidance |
| South Africa | POPIA; Information Regulator | Special personal information, responsible-party duties, operator contracts, security, rights and transfers |
| UK | UK GDPR; Data Protection Act 2018; ICO | Lawful basis, special-category data, transparency, rights, DPIA, processors and international transfers |
| EU/EEA | GDPR, EDPB guidance and member-state law | Territorial scope, lawful basis, special-category data, DPIAs, transfers, rights and supervisory obligations |
| Other markets | Applicable national, state/provincial privacy, consumer, online-safety and breach laws | Country-specific applicability review before launch |

Primary sources:
- Uganda consolidated Act, ULII: https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31
- Uganda Regulations 2021, PDPO PDF: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf
- Kenya ODPC legal framework: https://www.odpc.go.ke/data-protection-laws-kenya/
- Nigeria NDPA 2023, NDPC: https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
- Ghana DPC laws portal: https://dpc.gov.gh/regulation/
- EU GDPR/EDPB: https://www.edpb.europa.eu/about-edpb/legal-framework_en
- UK legislation overview: https://www.gov.uk/data-protection
- EU AI Act, consolidated EUR-Lex: https://eur-lex.europa.eu/eli/reg/2024/1689

**Uganda cross-border transfer gate (verified against primary text):** Section 19 of the Data Protection and Privacy Act, 2019 requires a Uganda-based controller/processor storing or processing personal data abroad to ensure the destination has protection at least equivalent to the Act or obtain data-subject consent. Regulation 30(1) of the 2021 Regulations requires the controller/collector/processor to demonstrate the adequacy or consent route to the PDPO; Regulation 30(2) prohibits onward transfer to, or processing in, a third country without the data subject's express consent; Regulation 30(4) assigns the PDPO a Gazette notice role for adequate-country designations. A secondary legal update reports that the Gazette list has not been published; verify the current position directly with the PDPO before relying on adequacy. Primary text: https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31 and https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf. Before selecting a hosting, analytics, support, messaging or AI provider, map data categories, primary/backup/log/support locations, subprocessors, onward transfers and the lawful transfer route. A vendor region selector alone is not evidence of compliance.

**AMMB-specific Uganda privacy implications:** Section 9 treats religious/philosophical beliefs and sexual-life information as special personal data and limits processing subject to its statutory exceptions. AMMB must not assume that the marriage-bureau purpose itself grants an exception; document the correct legal basis, freely given consent where relied upon, purpose, access controls, retention and disclosure limits. Section 18 requires purpose-based retention and secure deletion/de-identification at expiry. Section 27 gives data subjects rights in relation to significant decisions based solely on automated processing, including a right to request reconsideration. Consequently, matching, eligibility, moderation and agent-assisted consequential workflows need meaningful human review, notice, contestability and auditable reasons. These are engineering implications, not a legal opinion.

**PDPO operational gate:** The PDPO portal states that organisations collecting personal data must register and obtain a certificate. Its Knowledge Center lists a notice requiring registered controllers, collectors and processors to prepare and submit annual compliance reports by 23 November 2026. AMMB must verify its actual registration status, applicable filing obligations and any submission receipt directly with the PDPO; this research does not establish that AMMB is registered or compliant. Sources: https://pdpo.go.ug/ and https://pdpo.go.ug/knowledge-center.

Proposed launch sequence: Uganda/East Africa first, then separately assessed Nigeria, Ghana and South Africa, followed by UK/EU and other markets. This is a sequencing proposal, not legal clearance.

## 4. Technical and AI assurance baselines

- OWASP ASVS 5.0.0: stable web-application/service verification baseline. https://asvs.owasp.org/
- OWASP AISVS 1.01: stable AI-specific security verification baseline; use with ASVS, not instead of it. https://github.com/OWASP/AISVS
- NIST AI RMF 1.0 and Generative AI Profile: govern, map, measure and manage AI risk. https://www.nist.gov/itl/ai-risk-management-framework
- WCAG 2.2: W3C Recommendation; target AA for member, Wali, staff and administrative journeys. https://www.w3.org/TR/WCAG22/
- PCI DSS: apply to entities that store, process or transmit payment account data or can affect the cardholder data environment. Prefer hosted/tokenized payment flows to minimize AMMB card-data scope. https://www.pcisecuritystandards.org/standards/PCI-DSS/
- EU AI Act: assess applicability by intended purpose, role, users, market and classification; respect staged application dates. https://eur-lex.europa.eu/eli/reg/2024/1689

Translate standards into version-pinned requirement IDs, automated checks, manual review procedures and retained evidence. Framework alignment is not certification.

## 5. Canonical repository baseline — verified 21 December 2026

Latest inspected main tree:
- 600 tree entries.
- 71 files under frontend/src.
- 26 files under server/models.
- The 97-row register has 26 workstreams and seven roadmap phases.
- No root package.json.
- No server/index.ts bootstrap.
- A frontend preview workspace exists with its own package/lockfile and CI.

The preview build is not a complete application build. Role/account selectors are not authentication. Mongoose models and lifecycle contracts are not an operational API. Live database, tenant isolation, payment processing, agent runtime, deployment and legal compliance remain unverified.

The 97-row source crosswalk records 26 P0, 56 P1 and 15 P2 requirements; accepted=0 and production_certified=0. Candidate evidence remains isolated and is not canonical application integration.

## 6. Recent merged repository remediation

- PR #377: approved account-deletion requests remain covered by active-request uniqueness until erasure completes. https://github.com/AMMBureau/ammbureau/pull/377
- PR #378: agent policy evaluator rejects inherited/accessor-backed action, policy, context and approval records; malformed allowlists are rejected. https://github.com/AMMBureau/ammbureau/pull/378
- PR #379: executable tests enforce AMMB-001..097 sequence/uniqueness, 26/56/15 priority totals, 26 workstreams, seven phases, unaccepted evidence states and candidate hash-record structure. https://github.com/AMMBureau/ammbureau/pull/379

PR #379 post-merge frontend build/tests and recovery governance checks passed:
- https://github.com/AMMBureau/ammbureau/actions/runs/50792807296
- https://github.com/AMMBureau/ammbureau/actions/runs/50792807292

These tests validate the preview package and governance records, not a complete application runtime or actual archive-byte rehash.

## 7. Parallel execution register

### P0 — recovery and application completion
1. Issue #91: reconcile Round20/Round23/Iteration16 path by path; retain security controls and produce a complete frontend source manifest.
2. Issue #160 and #30: recover missing exact historical payloads; checksums/manifests/reports do not replace source bytes.
3. Issue #54: reconcile concurrency/security semantics including auth/session/MFA, tenant isolation, CSRF, proxy trust, rate limits, privacy/erasure, moderation, audit and migrations.
4. Issue #6: restore authoritative root package/dependency graph and clean reproducible build; never fabricate a lockfile.
5. Issue #47: map every requirement to source, provenance, tests, tenant/role policy, runtime acceptance and accountable owner.
6. Issue #1: configure branch protection/rulesets before canonical source integration.
7. Issue #90: complete authenticated autonomous-agent runtime, not just policy/state contracts.

### P1 — independent operational workstreams
- MAC #110: provider-neutral registry, encrypted vault, environment sync, disconnected dry-run, approvals, release orchestration, health checks, rollback and audit.
- Audit #32: transactional outbox, fail-closed behavior, idempotency and durable event reconciliation.
- Demo data #3/#4: tenant-owned generated records, enable/disable/hide, safe complete cleanup and fail-closed audit.
- Telegram #103: vault-backed token injection, authenticated webhook, tenant routing, replay protection, least-privilege tools, audit and revocation.
- Community: chapters, events, services, referrals and attendance.
- Commerce: plans, entitlements, provider webhooks, refunds, chargebacks and reconciliation.
- Communications: private messaging, media scanning, reporting, retention and notification retries.
- Trust/safety: verification, moderation, appeals, evidence preservation and human review.
- Global readiness: localization, accessibility, low-bandwidth behavior, country launch packs and legal reviews.

## 8. Acceptance gates and release decision

| Gate | Current state |
|---|---|
| Preview build and focused CI | Passing for preview scope |
| Complete frontend/backend source integrated | Blocked |
| Historical source reconciliation | Blocked; divergent paths remain |
| Reproducible root install/build | Blocked; root manifest absent |
| Authenticated API + MongoDB | Not verified |
| Tenant isolation runtime tests | Not verified |
| Complete member/Wali/staff/moderation browser journeys | Not verified |
| Durable audit/outbox and erasure execution | Not verified |
| Autonomous agent end-to-end authenticated lifecycle | Not verified |
| MAC provider deployment/rollback | Not verified |
| Backup/restore and disaster recovery | Not verified |
| WCAG 2.2 AA and localization acceptance | Not verified |
| Country legal reviews and independent security assessment | Not verified |

**Release decision: PRODUCTION NO-GO.** No production deployment, database migration, secret synchronization or destructive cleanup is authorized by this research checkpoint. Continue through isolated branches, exact-head CI, reviewed PRs and documented acceptance evidence. Never merge incomplete historical fragments simply to increase apparent completion.


## 9. Continuation refresh — PRs #381–#383 (21 December 2026)

This section supersedes earlier statements in this checkpoint that listed only PRs #377–#379 as recent remediation. It does not change the 97-requirement acceptance state or the production NO-GO decision.

- **PR #381 — MAC provider contract hardening:** merged commit `4ca14a5a3904161e7d790336382c22f1dbc7e168`. Provider adapter, deployment input, context, capability array and production-approval inputs now reject class instances, inherited/accessor-backed values and sparse arrays at the pure planning-contract boundary. Post-merge frontend build, recovery governance, tenant/privacy and recovery artifact checks passed. This is not a live provider adapter, vault, deployment registry, environment synchronizer, release orchestrator or rollback system. https://github.com/AMMBureau/ammbureau/pull/381

- **PR #382 — Uganda privacy transfer and automated-decision addendum:** merged commit `b857564a1724461c357660a8061c6cac961d1831`. Adds a primary-text-based engineering addendum for Act section 19, Regulations 30(1), 30(2), 30(4), special personal data, retention, automated decision reconsideration, PDPO registration and annual reporting. Post-merge recovery artifact integrity, tenant/privacy contract tests and recovery-documentation invariants all passed. This is research, not legal clearance or evidence that AMMB is registered or has filed a report. https://github.com/AMMBureau/ammbureau/pull/382

- **PR #383 — private messaging and media lifecycle contract boundaries:** merged commit `2eef7a2514043a1f859262060abd0bd9ee1c67b7`. Adds shared plain-data/dense-array validators; rejects inherited, accessor-backed, class-instance and sparse participant inputs before reading lifecycle data. Regression tests prove accessors are not invoked. Exact PR-head checks passed: frontend build/tests, navigation tests, tenant/privacy contracts, recovery artifact integrity and recovery documentation invariants. Post-merge checks are separately tracked and must pass before claiming post-merge verification. This does not create authenticated messaging/media APIs, encrypted/object storage, malware scanning, moderation infrastructure, delivery workers or live end-to-end flows. https://github.com/AMMBureau/ammbureau/pull/383

### Current implementation interpretation

These changes improve security and evidence quality in existing pure lifecycle/provider contracts. They do not promote those contracts to operational services. The preview frontend remains distinct from a complete integrated frontend/backend. All 97 requirements remain unaccepted/unverified for production; no production deployment, live authenticated ecosystem, complete root install/build, database runtime, or country compliance clearance is claimed.

### Parallel work still open

1. Recover and reconcile exact Round20/Round23/Iteration16 source lineage without dropping security controls; missing historical payloads remain a hard gate.
2. Restore authoritative root package/dependency graph and complete reproducible install/build.
3. Integrate the complete frontend with authenticated, tenant-scoped APIs and database-backed workflows.
4. Complete private messaging/media runtime: signed uploads, encryption, malware scanning, moderation, delivery/retries, retention, erasure and browser E2E.
5. Complete agent orchestration and MAC runtime with durable storage, signed approvals, atomic budgets, worker/lease fencing, sandboxed tools, vault, provider adapters, environment sync and rollback.
6. Complete transactional audit/outbox, database migration/concurrency tests, backup/restore, accessibility/localization, country launch packs and independent security/privacy review.

**Release gate remains PRODUCTION NO-GO.** Keep historical fragments and incomplete evidence PRs isolated; merge only exact-head, fully verified changes with clean mergeability.

## 12. Round 385 notification and webhook boundary remediation — 21 December 2026

PR [#385](https://github.com/AMMBureau/ammbureau/pull/385) was merged to `main` as commit `b75d0dd2abb53be25f506b3195465bb2622589cb`.

- Hardened notification-outbox claim, completion and failure entrypoints against inherited and accessor-backed input records.
- Hardened provider-webhook intake and transition entrypoints using the shared plain-data contract.
- Added regression tests that verify hostile getters are not executed.
- Exact PR-head frontend build/tests, navigation tests, tenant/privacy contracts and recovery governance/artifact checks passed before merge.
- The initial CI run exposed a test-helper defect: spreading an accessor-backed options object invoked its getter before the contract function was called. The test now passes the object directly to the lifecycle boundary, and the exact corrected PR head passed all five required checks.

**Scope boundary:** these are pure lifecycle contracts, not operational infrastructure. Durable database claims/leases, provider signature and raw-body verification, webhook persistence, transactional outbox coupling, delivery workers, provider integrations and authenticated API endpoints remain outstanding. Post-merge checks must be separately verified; the merge itself does not establish runtime readiness.

Production remains **NO-GO**. All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**.

## 13. Round 386 same-origin API transport input hardening — 21 December 2026

PR [#386](https://github.com/AMMBureau/ammbureau/pull/386) merged as `66291dec8c6590cef58456ee382c2b25d1987530`.

- The browser API client now rejects inherited and accessor-backed client configuration, request-option and header records before reading them.
- Non-string methods are rejected rather than coerced through attacker-controlled objects.
- Regression tests verify getters are not executed and rejected inputs do not reach the network.
- Exact-head frontend build/tests, navigation, tenant/privacy and recovery governance/artifact checks passed. All four post-merge checks also passed.

**Boundary:** this remains browser transport hardening, not server-side authentication, authorization, CSRF enforcement, API routes or tenant middleware integration.

## 14. Round 387 global research refresh — 21 December 2026

PR [#387](https://github.com/AMMBureau/ammbureau/pull/387) merged as `5aed5e31c078e8cf8f57d83a96fd8511b1e9ee05`. The new [Round387 research addendum](./ROUND387_GLOBAL_MARKET_PRIVACY_AND_AI_GOVERNANCE_RESEARCH_REFRESH_2026-12-21.md) covers current Uganda, Kenya, Nigeria, Ghana, South Africa, UK and EU developments, including the passed Uganda annual-report deadline and amended EU AI Act dates. This is research only; AMMB registration, filing, transfer compliance, DPIA completion and AI Act classification remain unverified.

## 15. Round 388 source archive reconciliation — 21 December 2026

PR [#388](https://github.com/AMMBureau/ammbureau/pull/388) merged as `05f2416e067a564f304bc48184a4df39e738c0bc`. The [Round388 source reconciliation report](./ROUND388_ROUND20_ROUND23_ITERATION16_SOURCE_RECONCILIATION_2026-12-21.md) records retrieved archive SHA-256/ZIP integrity checks, Round20 244/244 and Iteration16 126/126 reproduced offline tests, and the exact 114 shared paths / 48 identical / 66 divergent / 121 Round20-only / 49 Iteration16-only comparison. Round20 is the broader review baseline, not a wholesale canonical winner; Iteration16 security/tenant changes require selective file-level reconciliation.

**Updated release interpretation:** the recovery archives are now verified and available for controlled reconciliation. This does not resolve the 66 divergent shared files, missing later historical patch payloads, reproducible dependency install, full application build, live MongoDB/API, browser E2E, deployment or regulatory acceptance. All 97 requirements remain **UNVERIFIED — NOT ACCEPTED** and production remains **NO-GO**.

## 16. Round 389 API JSON body data-only serialization — 21 December 2026

PR [#389](https://github.com/AMMBureau/ammbureau/pull/389) merged as `563170e69c6b8ac85777a24fceae2ef60849c04b`.

- The browser API transport now clones request bodies from plain enumerable data properties rather than invoking arbitrary object serialization behavior.
- It rejects getters/setters, inherited/class-instance records, symbol/non-enumerable keys, sparse/accessor arrays, cycles, non-finite numbers, undefined and non-JSON values before network access.
- Caller-supplied header values containing CR/LF are rejected.
- Regression tests prove getters are not executed and invalid bodies do not reach fetch.
- Exact-head frontend build/tests, navigation tests, tenant/privacy contracts, recovery documentation invariants and recovery artifact integrity all passed.

**Boundary:** this remains browser transport hardening only. It does not supply a backend API runtime, authentication/session issuance, authorization, CSRF server validation, database persistence or live authenticated E2E.

Production remains **NO-GO**; all 97 requirements remain **UNVERIFIED — NOT ACCEPTED**.

## 17. Round 391 autonomous agent lifecycle timestamp hardening — 21 December 2026

PR [#391](https://github.com/AMMBureau/ammbureau/pull/391) merged as `cbf3c5bf8814e4a57642f2e9ee395c434e704b31`.

- The agent execution state-machine contract now requires primitive string timestamps before parsing approval expiry, lease expiry/renewal and persisted recovery records.
- Prevents attacker-controlled objects with custom coercion/getter behavior from executing through `Date.parse`.
- Regression tests cover hostile `toString` getters, boxed strings and corrupted persisted lease/approval timestamps.
- Exact-head frontend build/tests, navigation, tenant/privacy and recovery governance/artifact checks passed. All four post-merge checks also passed.

**Boundary:** this is agent lifecycle contract hardening, not the live autonomous agent. Authenticated orchestration, durable run/approval persistence, cryptographic approval verification, atomic budget reservation, worker identity/lease fencing infrastructure, sandboxed tools, model/provider adapters, governed memory/RAG, human handoff and staging E2E remain outstanding.

## 18. Round 392 global Muslim marriage market benchmark — 21 December 2026

PR [#392](https://github.com/AMMBureau/ammbureau/pull/392) merged as `142d4a138ccedfd19e40aa4b32e70271998bfe31`. Section 9 of the [Round387 global research refresh](./ROUND387_GLOBAL_MARKET_PRIVACY_AND_AI_GOVERNANCE_RESEARCH_REFRESH_2026-12-21.md) now compares vendor-published features from Muzz, Salams, Pure Matrimony, Nikah.com and LoveHabibi, records African/regional bureau research leads, and translates market signals into architecture actions for trust, consent, Wali delegation, introductions, community, privacy and governed AI. Vendor claims are not independently validated and do not establish AMMB compliance or operational acceptance.

Production remains **NO-GO**; all 97 requirements remain **UNVERIFIED — NOT ACCEPTED**.

## 19. Round 394 Round31–Round38 patch lineage recovery — 21 December 2026

PR [#394](https://github.com/AMMBureau/ammbureau/pull/394) merged as `e2327fa9651207830dfcd65b387b5738c75df701`. The [Round394 report](./ROUND394_ROUND31_TO_ROUND38_PATCH_LINEAGE_AND_REPLAY_GATE_2026-12-21.md) records the eight retrieved patch ZIP hashes and CRC checks, validates Round32/34/35 manifest-listed payload hashes, and documents the candidate-only improvements to evidence storage, moderation step-up, tenant backfill, raw MongoDB access and aggregation safety.

The Round31 manifest points to a Round30 source patch ZIP with expected SHA-256 `a9df069e7f199c67efbda1f13078e8df3a3127967a57e426e95c9030b5d71210`. That Round30 archive and its Round29 predecessor are not present in the inspected Library inventory. The later patch chain therefore cannot be safely replayed or merged onto Round20/main yet.

**Boundary:** archive integrity and manifest checks do not reconstruct the missing parent source. Do not apply these deltas by filename alone. Production remains **NO-GO** and all 97 requirements remain **UNVERIFIED — NOT ACCEPTED**.

## 20. Round 396 agent policy approval timestamp hardening — 21 December 2026

PR [#396](https://github.com/AMMBureau/ammbureau/pull/396) merged as `3593155b5f13a9f04c553944859f201041a82a2d`.

- `evaluateAgentAction` now requires primitive string values for the evaluation time and persisted human-approval expiry before parsing timestamps.
- Coercible objects and boxed strings fail closed without invoking custom `toString` getters.
- Regression coverage verifies no getter is executed for hostile timestamps.
- Exact-head frontend build/tests, navigation, tenant/privacy and recovery governance/artifact checks all passed.

This complements PR #391's agent run/lease timestamp boundary. Both remain pure contracts: they do not provide the authenticated orchestrator, durable state, cryptographic approvals, atomic budgets, worker/lease fencing infrastructure, sandboxed tool execution, model/provider adapters, governed memory or live staging E2E.

All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**; production remains **NO-GO**.


## 21. Round 398 discovery privacy projection accessor hardening — 21 December 2026

PR [#398](https://github.com/AMMBureau/ammbureau/pull/398) merged to `main` as `d0b0097476f7f36df2c5f770fcadd4cfb481c8ae`.

- Discovery projection now reads member visibility, consent, identity and exposed profile fields only through own enumerable data descriptors.
- Accessor-backed visibility, consent and profile fields fail closed without invoking getters.
- An accessor-backed `toObject` hook is rejected without invocation; ordinary inherited Mongoose-style prototype `toObject()` methods remain supported.
- Regression tests cover hostile visibility, conversion, consent and profile accessors, plus Mongoose-like document compatibility.
- Exact PR-head checks passed: tenant query safety, tenant isolation/privacy contracts, recovery documentation invariants and Round118/Round123 recovery artifact integrity.
- All four post-merge checks passed independently.

**Boundary:** this is a privacy projection contract hardening change. It does not integrate the projection into an authenticated discovery API, verify database query execution, provide live member discovery or establish production acceptance.

## 22. Fresh repository integration gate — 21 December 2026

A fresh inspection of canonical `main` after PR #398 confirms:

- The repository root still has no `package.json`; the frontend has its own `frontend/package.json` and Vite build workflow.
- `server/index.ts` and an integrated Express application bootstrap are absent from the current server tree. The server tree contains tenant-scope/query-safety modules, models, privacy projection and supporting policies, but these are not a running API.
- The frontend contains the preview application and numerous independently tested lifecycle/contract modules. These must not be represented as a complete authenticated product frontend.
- The five open historical/recovery drafts at this inspection are PRs [#37](https://github.com/AMMBureau/ammbureau/pull/37), [#43](https://github.com/AMMBureau/ammbureau/pull/43), [#59](https://github.com/AMMBureau/ammbureau/pull/59), [#60](https://github.com/AMMBureau/ammbureau/pull/60) and [#149](https://github.com/AMMBureau/ammbureau/pull/149). They remain unmerged: they are design-only, partial evidence or have unresolved exact-byte/parent-lineage integrity holds.
- The Round29/Round30 predecessor archive gap remains a source-replay blocker. Round31–Round38 patches must not be replayed against a different base merely by filename or round number.

**Execution priority:** recover and hash-verify the missing Round29/Round30 parent artifacts; selectively reconcile the verified Round20/Round23/Iteration16 candidates; restore a root dependency graph and reproducible lockfile; then build the authenticated server bootstrap and connect the frontend to tenant-scoped APIs. Continue contract-level security, agent and MAC work in parallel, but do not mistake it for operational runtime.

All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**. Production remains **NO-GO**.


## 23. Round 399 tenant query-filter trust-boundary hardening — 21 December 2026

PR [#399](https://github.com/AMMBureau/ammbureau/pull/399) merged to `main` as `bd99f4afa2206241da182e365fea4204add6b0e6`.

- Added `hasUnsafeTenantFilter` to validate tenant-scoped MongoDB query filters before Mongoose inspects them.
- Rejects accessor-backed and inherited query values, cyclic structures, sparse/accessor-backed arrays, custom-class values and JavaScript `$where` clauses without invoking getters.
- Preserves ordinary nested selectors, Date/RegExp values and named BSON scalar types used by database filters.
- Tenant query middleware now validates the filter before reading the tenant field or applying the authenticated tenant predicate.
- Added TypeScript declaration and regression tests.
- Exact PR-head checks passed: tenant-query-safety, tenant isolation/privacy contracts, recovery documentation invariants and Round118/Round123 recovery artifact integrity.
- All four post-merge checks completed successfully.

**Boundary:** this hardens Mongoose tenant query middleware. It does not create an Express bootstrap, authenticate an API request, prove live MongoDB isolation or establish production readiness.


## 24. Round 400 malformed tenant-array fail-closed correction — 21 December 2026

PR [#400](https://github.com/AMMBureau/ammbureau/pull/400) merged to `main` as `096ba4527d031cd7aa40f6b5a8ad0aa53b518977`.

- Corrected the aggregation-array scanner so malformed custom own properties return an unsafe/reject result instead of a false-like `null`.
- Corrected the shared update-array scanner to reject custom own properties and non-enumerable array indices rather than relying on an undeclared variable.
- Added regression coverage for custom properties on aggregation arrays and for custom, symbol-keyed and non-enumerable properties on update arrays.
- Exact PR-head checks all completed successfully: tenant-query-safety, tenant isolation/privacy contract tests, recovery documentation invariants and Round118/Round123 recovery artifact integrity.
- The PR was merged using the exact checked head SHA; GitHub returned merge commit `096ba4527d031cd7aa40f6b5a8ad0aa53b518977`.

**Boundary:** this is a tenant query/update validation correction, not proof of end-to-end database isolation or an authenticated application runtime. Root `package.json`, root lockfile and Express bootstrap remain absent from the inspected canonical tree.

All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**. Production remains **NO-GO**.


---

# Round 402 — AI-agent security and Uganda privacy compliance research refresh

**Date:** 21 December 2026  
**Repository:** AMMBureau/ammbureau  
**Status:** Research and backlog refinement only; not legal advice, certification, or evidence of AMMB registration/filing.

## 1. Uganda PDPO registration and annual reporting

The official PDPO portal states that organisations collecting personal data must register and obtain a certificate. Its resources page published a reminder that registered controllers, collectors and processors should submit their annual Data Protection and Privacy Compliance Reports by **23 November 2026**.

That deadline has passed as of this checkpoint. AMMB's actual registration, renewal and 2026 filing status must be verified from the organisation's certificates, portal account and submission receipts. This document does not assume that AMMB is registered or that a report was filed.

Operational actions:
- Verify the legal entity/controller/processor roles and current PDPO certificate/renewal.
- Obtain the actual 2026 report and filing acknowledgement, or record an exception/remediation with counsel and PDPO.
- Assign an accountable privacy lead/DPO where required and maintain evidence.
- Map all processors, sub-processors, hosting regions and transfer destinations.
- Maintain transfer records documenting legal basis, purpose, recipient, safeguards, retention and onward-transfer restrictions.

Sources:
- PDPO portal: https://pdpo.go.ug/
- PDPO resources and 23 November 2026 notice: https://pdpo.go.ug/information-center/resources
- Uganda Data Protection and Privacy Regulations 2021, Regulation 30: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf
- Legal update on PDPO's 2025 offshore-entity decision and transfer-record expectations: https://www.dlapiperafrica.com/en/uganda/insights/2025/CLIENT-ALERT

## 2. Cross-border data processing

Regulation 30 addresses processing or storage outside Uganda, requiring an adequate-protection basis or data-subject consent; it also restricts onward transfer or processing in a third country without express consent. A 2025 legal update reports PDPO expectations for documented transfer grounds, safeguards and accountability measures.

AMMB architecture consequences:
- Treat hosting, backups, analytics, support access, messaging, AI inference, telemetry and file storage as potential transfer pathways.
- Record data locations and subprocessors at the service/tenant level.
- Keep consent specific, informed, auditable and revocable where consent is the relied-upon basis.
- Prevent unapproved onward transfers by provider configuration and contractual controls.
- Do not represent a country as PDPO-designated adequate without checking the current Gazette/PDPO position.

## 3. AI-agent security standards refresh

OWASP GenAI Security Project announced its 2026 Top 10 for LLM Applications and an Agent Control Standard in September 2026. NIST AI RMF remains a voluntary risk-management framework and NIST notes that AI RMF 1.0 is being revised. OWASP ASVS 5.0.0 remains the stable application-security verification release identified on the official ASVS site.

AMMB agent requirements to map into the threat model and acceptance evidence:
- Agent identity, delegated authority, least-privilege tool scopes and tenant binding.
- Prompt injection and untrusted retrieved-content isolation.
- Human approval for consequential, financial, privacy-sensitive and destructive actions.
- Tool invocation validation, sandboxing, egress restrictions and secret isolation.
- Durable run state, idempotency, retry/lease fencing, budgets and cancellation.
- Audit trails, traceability, model/provider governance, evaluation and incident response.
- Memory/RAG consent, provenance, tenant isolation, deletion propagation and retention.
- Human handoff, appeals and accountable review of significant automated decisions.

Sources:
- OWASP GenAI Security Project 2026 announcement: https://genai.owasp.org/2026/09/01/owasp-genai-security-project-unveils-2026-top-10-for-llm-applications-new-agent-control-standard-and-sponsors-as-community-tops-30000-members/
- OWASP 2026 LLM Top 10: https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
- NIST AI RMF: https://www.nist.gov/itl/ai-risk-management-framework
- OWASP ASVS 5.0: https://asvs.owasp.org/

## 4. Recovery inventory clarification

A Library search for the distinct 15 December Round68 322-file tenant-lifecycle archive returned the older `ROUND68_VERIFICATION_SUMMARY.md`, but did not surface the 322-file archive payload. The summary describes a Round68 patch against the exact Round67 candidate and reports offline contract results; it explicitly does not establish application-source integration or live runtime verification.

Do not treat this summary as the missing archive. Keep the 322-file payload separately unresolved until its exact bytes, entry count, SHA-256, CRC, parent hash and replay are verified. Continue artifact-by-artifact searches for Round129–131, Round161–163 and Round72–76 payloads, distinguishing evidence summaries from executable patches.

## 5. Implementation and acceptance boundary

This refresh updates research and requirements only. It does not:
- establish AMMB's PDPO registration or 2026 report filing;
- certify cross-border transfers or legal compliance;
- implement agent runtime controls or connect providers;
- recover missing archive bytes;
- change the status of the 97 requirements.

All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**. Production remains **NO-GO**.


---

# Round 404 — competitor and regulatory landscape refresh

**Date:** 21 December 2026  
**Status:** External desk research; competitor claims are self-published or app-store descriptions and are not independently audited.

## 1. Global Muslim marriage product landscape

| Product | Publicly described positioning/features | AMMB design implication |
|---|---|---|
| Muzz | Large global marriage/social product; selfie and optional ID verification, photo privacy, Wali/chaperone, filters, voice/video, screenshot protection (store descriptions). | Treat verification, granular privacy, family involvement and safe communication as baseline expectations; independently validate controls rather than copying claims. |
| Salams | Marriage, friendship and networking; detailed profiles, selfie verification, screenshot stopper, matching/chat and paid upgrades (store description). | Clearly separate marriage journey from community/social features; make safety and monetisation boundaries transparent. |
| Pure Matrimony | Marriage-first positioning, manual profile approval, Wali chat, mosque/community partnerships, private photos and purposeful messaging (official site). | Strong reference for mosque/chapter partnerships, staff-assisted introductions, purposeful workflow and privacy defaults. |
| Nikah.com | Long-running global matrimonial service; family search, profile verification, photo privacy and contact controls (store description). | Support delegated family-assisted search with explicit member consent and auditable access. |
| SingleMuslim / Muslima | International database and marriage-focused introduction positioning (official site). | Maintain searchable, structured profiles without exposing internal identifiers or non-consented fields. |
| Regional/community bureau models | Mosque and local-bureau facilitated introductions, referrals and human review. | AMMB's chapter/tenant model should serve local institutions, with central safeguards and configurable local operations. |

Primary product references:
- Muzz app listing: https://play.google.com/store/apps/details?id=com.muzmatch.muzmatchapp
- Salams app listing: https://play.google.com/store/apps/details?id=com.minderapps.minder
- Pure Matrimony about and Wali/community model: https://purematrimony.com/about-us
- Pure Matrimony privacy policy: https://purematrimony.com/privacy-policy
- Nikah.com app listing: https://play.google.com/store/apps/details?id=com.nikah
- SingleMuslim: https://singlemuslim.com/content/site/SingleMuslim

## 2. Differentiation and product strategy

AMMB should not compete only on swipe volume or profile count. The defensible opportunity is a trusted, institution-ready, multi-tenant marriage bureau ecosystem combining:
- Member-controlled profile visibility and field-level discovery consent.
- Human-assisted, marriage-intent introductions with accountable Wali/family delegation.
- Mosque/chapter/bureau tenant operations and staff workflows.
- Safety reports, moderation, evidence, appeals and safeguarding.
- Cross-tenant privacy isolation and auditable administration.
- Accessible, localised, low-bandwidth workflows suitable for African deployment contexts.
- AI assistance constrained by policy, human approval and traceable actions—not autonomous decisions about marriage suitability.
- Provider-independent operations and deployment through MAC.

## 3. Regulatory and assurance map

| Market / framework | Research baseline | AMMB implementation consequence |
|---|---|---|
| Uganda — Data Protection and Privacy Act 2019; Regulations 2021 | PDPO registration and compliance duties; sensitive data, retention, data subject rights and Regulation 30 cross-border transfer rules. | Verify controller/processor registration and filing; map all data transfers and onward processors; implement purpose, consent, retention, export, deletion and automated-decision review. |
| Nigeria — Nigeria Data Protection Act 2023 and NDPC GAID | Territorial scope includes certain processing of Nigerian data subjects by non-resident organisations. | Country-aware notices, lawful bases, rights handling, processor contracts, transfer controls and regulatory assessment. |
| Kenya — Data Protection Act 2019 and regulations | ODPC oversight; registration and cross-border obligations require applicability review. | Assess controller/processor registration, DPIA triggers, transfer safeguards and rights workflows before Kenyan launch. |
| Ghana — Data Protection Act 2012 | Data Protection Commission registration and compliance framework. | Verify local registration, privacy notices, security and data-subject request procedures. |
| South Africa — POPIA | Responsible-party accountability, special personal information and cross-border transfer requirements. | Assess special personal information, operator agreements, security safeguards and section 72 transfer basis. |
| UK / EU — UK GDPR, DPA 2018, GDPR | Territorial scope, special-category data, rights, DPIAs, international transfers; EU AI Act may apply depending on role/use. | Maintain region-specific transfer mechanisms, DPIA, records, rights and human review; classify AI use before launch. |
| Security / accessibility — OWASP ASVS 5.0, OWASP AISVS 1.0, OWASP GenAI 2026, NIST AI RMF, WCAG 2.2 AA | Testable application, AI and accessibility control catalogues. | Map each requirement to a test, evidence artifact, owner and release gate. |

Regulatory references:
- Uganda PDPO: https://pdpo.go.ug/
- Uganda Regulations 2021: https://pdpo.go.ug/media/2022/03/Data_Protection_and_Privacy_Regulations-2021.pdf
- Nigeria NDPC: https://ndpc.gov.ng/
- Nigeria Act and GAID: https://ndpc.gov.ng/resources/
- Kenya ODPC: https://www.odpc.go.ke/
- Ghana DPC: https://dataprotection.org.gh/
- South Africa Information Regulator: https://inforegulator.org.za/
- UK ICO: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/
- European Data Protection Board: https://www.edpb.europa.eu/
- OWASP ASVS: https://asvs.owasp.org/
- OWASP AISVS 1.0: https://owasp.github.io/www-project-artificial-intelligence-security-verification-standard-aisvs-docs/
- OWASP GenAI 2026: https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/
- NIST AI RMF: https://www.nist.gov/itl/ai-risk-management-framework
- WCAG 2.2: https://www.w3.org/TR/WCAG22/

## 4. Research-to-engineering traceability

Convert the landscape into measurable backlog acceptance, not feature-copying:
1. Product: intentional introductions, Wali/family consent, community chapters, member safety, profile privacy and accessible onboarding.
2. Security: tenant isolation, identity verification workflow, account recovery, MFA/passkeys, abuse prevention, secure media, audit and incident response.
3. AI: least privilege, prompt-injection resistance, tool sandboxing, approvals, budget/lease controls, memory provenance, evaluations and human handoff.
4. Operations: MAC provider adapters, deployment registry, vault, environment sync, rollback, backups and disaster recovery.
5. Compliance: market-specific applicability review, registration evidence, DPIAs, transfer inventory, retention and rights workflows.

## 5. Acceptance boundary

This is external research and strategy, not evidence that any competitor claim is independently validated or that AMMB is legally compliant. It does not change source integration, runtime, deployment or requirement acceptance status. All 97 requirements remain UNVERIFIED — NOT ACCEPTED until mapped to integrated source, automated tests and operational evidence. Production remains NO-GO.


## Round405 — Africa-focused competitor and service map

**Research date:** 21 December 2026. Provider descriptions and reach statements below are self-published; do not treat them as independent performance or safety audits.

| Market / provider | Publicly described model | Strategic relevance to AMMB |
|---|---|---|
| West Africa — Barakameet | Marriage-only positioning; integrated Wali option, profile verification, moderation, country/city/age filters, PWA and Android; public pages describe West African and diaspora focus. | Benchmark French/English localisation, low-bandwidth PWA, Wali workflows, and African payment methods; independently test privacy/security claims. |
| Uganda / regional — NobleMarriage | Global Muslim matrimonial service; screening, guided communication, moderation and marriage-focused positioning. | Benchmark profile screening, structured introduction and counselling/service support. Do not assume it is Uganda-based solely from regional familiarity. |
| South Africa — Connect Nikah | Private moderated marriage platform; Wali support, optional ID verification, structured contact and compatibility explanations. | Benchmark local privacy positioning, guided introduction and explainable compatibility. |
| South Africa — Linking Hearts | Private matchmaking with no public browsing, human-guided introductions, optional Wali/family involvement and app journey. | Benchmark concierge-style human review, member confidentiality and consent-led matching. |
| Nigeria — Spouse.ng | Marriage-focused service; public description highlights transparent one-time fees, Wali-supported process and declared genotype preference safeguards. | Benchmark transparent pricing and localised screening; health/genotype data is highly sensitive and must not be treated as medically verified or used without lawful basis and safeguards. |
| Nigeria — Zawaaj Muslim Matchmaking Center | Human-assisted faith-based matchmaking and compatibility service. | Benchmark offline/online bureau workflow and human matchmaker operations. |
| South Africa — Soulful Match | Guided, structured faith-based marriage events and in-person programmes. | Benchmark community event and offline introduction integration. |
| South Africa / global — Nikah.com | Country-specific South African matrimonial pages and mobile-verified profiles. | Benchmark diaspora and country-market discovery. |

References:
- Barakameet: https://barakameet.com/en/muslim-marriage-app and https://play.google.com/store/apps/details?id=com.barakameet.app
- NobleMarriage: https://noblemarriage.com/about-us
- Connect Nikah: https://connect-nikah.co.za/
- Linking Hearts: https://linkinghearts.co.za/
- Spouse.ng: https://spouse.ng/about
- Zawaaj: https://zawaaj.com.ng/home/
- Soulful Match: https://aspirepromotions.co.za/services/soulful-match/
- Nikah.com South Africa: https://za.nikah.com/

### Africa-specific strategic conclusion

AMMB should combine the strengths of local bureau trust and digital reach: multi-tenant mosque/bureau workspaces, human-assisted case queues, Wali delegation with revocable consent, privacy-first discovery, verified profiles, structured introductions, events and community services, mobile-money-ready billing, low-data mobile UX, multilingual support (including English, French and relevant local languages), and accountable safeguarding. No single competitor feature should be copied without threat modelling, consent design, legal review and testable acceptance criteria.

This addition is market research only; it does not assert competitor compliance or AMMB implementation. The 97 requirements remain UNVERIFIED — NOT ACCEPTED.


---

# Round406 — post-merge whole-ecosystem implementation audit

**Audit date:** 21 December 2026  
**Audited main:** `a2a20ffed775501ab8983bc7134d47a3944ab3dc`  
**Scope:** recursive Git tree and source-path inspection; this is not a production runtime test.

## 1. Latest merged work

- PR #403 — tenant aggregation validator now rejects non-enumerable numeric array elements at top level and nested pipelines; exact-head CI passed 4/4. Merge: `8d33d18cc3e98956c1d0c8a261ebb1a6a3f3f3e7`.
- PR #404 — global Muslim marriage market, jurisdictional privacy and assurance research refresh; exact-head CI passed 3/3. Merge: `73383be6e4abf1add1f35f8ca2d030a47594303c`.
- PR #405 — Africa-focused competitor and service map; exact-head CI passed 3/3 and merged. Merge: `a2a20ffed775501ab8983bc7134d47a3944ab3dc`.

## 2. Rechecked repository structure

Recursive Git tree: 606 entries; 115 source files with JS/TS-family extensions.

| Structural check | Observed result | Interpretation |
|---|---|---|
| Root `package.json` | Absent | No root application dependency/build entry point |
| Root package lockfile | Absent | No root reproducible dependency installation |
| `frontend/package.json` | Present | Isolated frontend package exists |
| `frontend/src/App.tsx` | Present | Preview application shell exists; not proof of complete frontend |
| `server/index.ts`, `server/app.ts`, `server/server.ts` | None found | No inspected Express/server bootstrap entry point |
| `server/routes/` or `server/api/` | None found | No integrated API route tree surfaced by this audit |
| Queue/scheduler/worker implementation paths | None found; only worker-related documentation surfaced | Durable live agent worker runtime not established |

This path audit does not prove that no implementation exists under any other naming convention. It does establish that the expected conventional root/build/server entry points are absent from the inspected main tree.

## 3. Implemented source-level foundations versus operational services

The repository contains source modules and contract tests for tenant query safety, member privacy projection, tenant lifecycle/staff access, agent policy and execution lifecycle, notification outbox/preferences, chapter directory and selected profile/verification/safety/moderation workflows. These are source-level foundations and should not be represented as end-to-end operational services until wired into authenticated routes, persistent storage, workers and deployment.

Not verified as operational: complete authenticated frontend; complete backend/API bootstrap; database-connected workflows; durable notification delivery; distributed agent scheduler/workers; live MAC provider adapters/vault/registry; production audit outbox; end-to-end privacy erasure; multi-tenant runtime isolation; backup restore; live provider deployment.

## 4. Parallel work and dependency gates

Continue independent source-level modules in parallel, but hold integration behind these gates:
1. Recover and verify Round20/Round23 and Iteration16 lineage; never replace security controls with a later partial archive.
2. Recover the missing Round68 322-file payload and individually track Round129–131 and Round161–163 source payloads.
3. Restore root package manifest/lockfile and reproducible build without fabricating dependency versions or lock data.
4. Integrate a real backend bootstrap, routes, services, persistence and worker process.
5. Wire frontend workflows to authenticated APIs and run browser-level end-to-end tests.
6. Verify tenant isolation, audit, consent, export/deletion, notification delivery and agent safety against a disposable database and isolated environment.
7. Run provider deployment, rollback, backup and restore drills before release acceptance.

## 5. Release and requirement acceptance

No live deployment or production runtime was tested by this tree audit. The 97-requirement register remains UNVERIFIED — NOT ACCEPTED until every row is linked to integrated source, passing automated acceptance, and operational evidence. Production remains NO-GO.
