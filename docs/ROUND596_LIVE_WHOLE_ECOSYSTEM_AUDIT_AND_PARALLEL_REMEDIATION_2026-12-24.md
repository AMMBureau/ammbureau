# Round596 — live whole-ecosystem audit and parallel remediation checkpoint

**Date:** 24 December 2026  
**Base:** canonical `main` after PR #595 merge `67066a7f2fb1bcd29699175bb923bb9e5214dd8b`  
**Previous code/security merge:** PR #593, merge commit `ddae008afe59cc1ba778a4ec572fd79006479299`  
**Production decision:** **NO-GO**  
**Evidence rule:** distinguish source presence, automated tests, live runtime verification and production approval.

## 1. Research baseline

The canonical research register covers 18 domains: market/operating model; competitors; country law; safeguarding; identity/account security; member privacy; discovery/matching/fairness; introductions/Wali/family; verification/moderation; messaging/media; payments/subscriptions; chapters/tenants; data rights; autonomous AI; knowledge/RAG; MAC; MAD; and quality/operations.

Geographic programme: East Africa (Uganda, Kenya, Tanzania, Rwanda, Burundi); West Africa (Nigeria, Ghana, Senegal, Côte d'Ivoire and neighbours); North Africa; Southern Africa; wider African expansion; and diaspora markets (UK, EU/EEA, US, Canada and Gulf states). This is a research framework, not blanket regional legal clearance.

Round595 adds primary-source research on Kenya ODPC's 2026 AI, cross-border-transfer and privacy-enhancing-technology guidance; Uganda Regulation 30; UK ICO transfer-risk assessment; EU/EEA transfer mechanisms; and a dated public competitor snapshot (Connect-Nikah, Spouse.ng, Muzz and Pure Matrimony). Engineering implications include tracking provider inference, telemetry, backups, support access, key custody, model updates and onward processing—not only primary database hosting. Competitor claims and prices are public vendor statements, not independent audits or validated market demand.

Official/source references are recorded in [Round595](./ROUND595_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_REFRESH_2026-12-24.md) and the [canonical research register](./AMMB_GLOBAL_ECOSYSTEM_RESEARCH_AND_IMPLEMENTATION_REGISTER.md). The research is not legal advice, country launch clearance, certification or a validated TAM study.

## 2. Live repository evidence inspected for this checkpoint

- PR #593 merged: tenant-query RegExp scalar/proxy validation in filters, updates and aggregation expressions; merge commit `ddae008afe59cc1ba778a4ec572fd79006479299`. The three reported exact-head workflows passed (tenant-query safety, frontend build/TypeScript/contracts, tenant isolation/privacy/recovery governance). This is shared-policy hardening, not proof every route/worker invokes it.
- PR #595 merged: Round595 research/status report and register/status/index updates; merge commit `67066a7f2fb1bcd29699175bb923bb9e5214dd8b`. The docs-only merge had no exact-head code workflow evidence supplied in the inspected result; do not describe it as a code-tested change.
- Current open held/draft recovery candidates observed: #37, #43, #59, #60 and #149. Their own descriptions retain provenance/completeness holds. Do not merge or promote them as executable source without their stated prerequisites.
- Current frontend manifest: `frontend/package.json` declares React 19, Vite 6 and TypeScript 5.7; frontend has its own lockfile/workflow per issues #6 and #91. Root `package.json` remains absent in the previously documented canonical tree; full application/server dependency graph is not established.
- `frontend/tsconfig.json` includes `src` and uses strict TypeScript; `frontend/vite.config.ts` configures React/Vite. The preview workspace is not the recovered full application candidate.
- Issue #6 remains open: restore reproducible full-application dependency installation/build. Its body explicitly distinguishes isolated preview CI from authentic root app/client/server build.
- Issue #91 remains open: recover/reconcile/operationalise the complete frontend. The 249-entry country/territory catalogue and preview shell do not constitute authenticated discovery or integrated product journeys.
- A push workflow lookup for PR #595's merge commit returned a recovery-governance run only. It is not evidence of full-stack build or runtime acceptance.

## 3. Implemented versus partial versus not accepted

### Source-level foundations / preview implementation
- React 19/Vite/TypeScript frontend preview workspace, navigation shell, dashboard/discover foundation and 249-entry country/territory catalogue.
- Browser-local preview preferences and API transport foundation; these are not account-persisted or live discovery.
- Selected authentication and lifecycle UI contracts; selected profile, introduction, Wali/family, verification, safety and moderation flows.
- Selected Mongoose models and server policy helpers for tenant context/query/write safety, member privacy/blocking, data-rights, erasure/legal-hold, cross-border transfer assessment, audit/outbox, notification and agent-related contracts.
- PR #593 hardens one shared tenant-query policy boundary against RegExp proxy/scalar bypasses.

### Partial / preview-level product modules
- Authentication: login, registration, email verification, password reset, MFA enrollment/recovery-code flows and appeal submission are represented in partial UI/contracts; QR rendering, full passkey journey, delivery and authenticated server lifecycle are not accepted.
- Dashboard: basic preview.
- Member profile, match discovery, introductions, Wali/family, verification, safety reports and moderation workspace: partial/preview-level.
- Chapters, events, Nikah/services, billing, subscriptions/entitlements, full audit operations, tenant administration, MAC, MAD and autonomous agent workspace: incomplete or foundational only.

### Not end-to-end implemented or accepted
- Complete authenticated server bootstrap/routes/services/workers and full product API integration.
- Reconciled full frontend from Round20/Iteration16 with path-level provenance and route/API/permission mapping.
- Root reproducible application dependency graph and full client/server production build.
- Private member messaging/media/realtime/calls and operational notification delivery.
- Authenticated chapter/service-provider and billing/payment/refund/entitlement lifecycle.
- Operational MAC vault, provider adapters, environment sync and release orchestration.
- Operational MAD demo-data generation/visibility/disable/delete lifecycle.
- Live autonomous agent, tenant-isolated RAG, guarded tool execution and Telegram webhook integration.
- Universal transfer egress enforcement, full privacy export/erasure execution and transactional audit/outbox across all critical mutations.
- Live MongoDB/API/browser E2E, accessibility/localization acceptance, backup/restore/rollback and production monitoring.

## 4. Sixteen parallel delivery tracks

1. Historical source recovery, hashes, provenance and sequential replay.
2. Root dependency installation, typecheck, client/server build and CI.
3. Authentication, MFA, passkeys, recovery and session lifecycle.
4. Tenant isolation and authorization across every route, service and worker.
5. Profiles, discovery, matching, fairness and block enforcement.
6. Introductions and Wali/family consent, delegation and revocation.
7. Verification, moderation, safeguarding, evidence and appeals.
8. Messaging, media, realtime and notification delivery.
9. Chapters, events, matchmakers, counselors and services.
10. Billing, subscriptions, provider webhooks and entitlements.
11. Privacy, export, erasure, legal holds and backup propagation.
12. Transactional audit/outbox, observability and incident response.
13. MAC deployment registry, write-only vault and provider adapters.
14. MAD demo-data lifecycle and cleanup.
15. Autonomous agent, tenant-isolated RAG, tool approvals and Telegram.
16. Global jurisdiction/market research, accessibility, localization, performance and disaster recovery.

Critical issue dependencies include #1, #6, #32, #47, #90, #91, #103, #110, #160, #420 and #453. Work can proceed in parallel where dependencies permit; integration must remain gated by authentic source lineage and exact-head verification.

## 5. Immediate execution priorities and safety holds

- **#91 / #160:** continue file-level inventory and Round20/Round23/Iteration16 semantic reconciliation. Preserve source snapshots; no blind overlay.
- **#6:** restore the authentic root manifest/lockfile and complete build graph. Do not invent a root package manifest or lockfile from the preview package.
- **#47:** close the acceptance-test gaps in the 97-requirement traceability register; keep every requirement UNVERIFIED until its own evidence is satisfied.
- **#32:** transactional audit/outbox design is not global implementation. Require atomic business mutation + durable intent, idempotency, crash recovery and failure-injection tests.
- **#420:** frontend/domain safeguards do not establish independent privacy review in authenticated backend routes/workers.
- **#453:** assessment model/policy adapter do not establish authenticated registry loading or universal egress enforcement.
- **#110 / MAC:** no live vault or secure provisioning capability was verified in this session. Never place secret values in GitHub or chat.
- **#103 / Telegram:** bot token and webhook secret must remain in a secure vault; do not register or activate an unverified webhook.
- **#1:** branch protection was reported disabled in prior live audits. The connected GitHub action set does not expose branch-protection/ruleset mutation; this checkpoint did not freshly verify or change it.
- Keep #37/#43/#59/#60/#149 held until their exact artifact and lineage conditions are met.

## 6. Release gate

All 97 original requirements remain **UNVERIFIED — NOT ACCEPTED**. Preview CI and isolated policy tests are not full-stack acceptance. Production remains **NO-GO** until authentic source reconciliation, reproducible full build, authenticated route/worker integration, live multi-tenant database/storage acceptance, privacy and audit workflows, transfer egress enforcement, MAC/MAD, agent/Telegram staging, accessibility, backup/restore and rollback gates pass.

This checkpoint records the inspected repository state and open dependencies. It does not claim that work continues in the background after this session.


## 7. Round600 follow-up — notification outbox lifecycle validation

**Date:** 24 December 2026  
**PR:** [#599](https://github.com/AMMBureau/ammbureau/pull/599)  
**Merge commit:** `1180293ec83b2101d262f06573af3e4e580edc7c`

PR #599 was merged after all three exact-head checks passed on `51569f44943e14a77574a4303a68b69ad424405c`: frontend build/tests, tenant query safety and recovery governance. The change validates optional `emailLastAttemptAt` and `emailNextAttemptAt` as absent/null or valid Date values, rejects malformed/accessor-backed values without invoking getters, and wires both fields into the Mongoose `pre('validate')` hook. This closes a model-hook integration gap identified during review.

The merge commit's post-merge workflows subsequently completed successfully: frontend build/tests (run 51743883399), tenant query safety (51743883388), and recovery governance (51743883428). This remains a lifecycle validation improvement only. It does not deliver a transactional outbox, dispatcher, worker lease/retry execution, provider integration, or end-to-end notification delivery. Issue #32 remains open.


## 8. Round601 follow-up — documentation merge and post-merge verification

PR #600, which records the Round600 outbox integrity change in this audit, was merged as `4210c620dab7bfb9e55fed99d5851ff1517968f4`. Its recovery-governance PR check (run 51743933298) passed. This documentation update also corrects the Round600 post-merge workflow statement using the completed run results above. PR #600 is documentation-only; it does not change application runtime behavior.

The repository's production decision remains **NO-GO**. No full application build, authenticated runtime acceptance, MongoDB replica-set transaction test, or global audit/outbox integration is claimed by these documentation checks.


## 9. Round602 follow-up — PR #601 governance verification and merge

**Date:** 24 December 2026  
**PR:** [#601](https://github.com/AMMBureau/ammbureau/pull/601)  
**Head:** `aab75ed722574c7a48bf47e5fbd1662875d13bc9`  
**Merge commit:** `f6be0255e54a483e26dc1dbba93d43119aaf7569`

PR #601 updated this audit with the completed PR #599 post-merge workflow results and PR #600's documentation merge. Its recovery-governance workflow (run 51744219771) completed successfully on the exact PR head before the PR was squash-merged. The merge was performed with the expected head SHA, preventing an unnoticed head change.

A post-merge push-workflow lookup for the merge commit returned no runs at the time of this checkpoint. Do not interpret that empty result as a passing post-merge workflow. PR #601 is documentation-only and does not establish application build, runtime, privacy, security or production acceptance. The production decision remains **NO-GO**.

## 10. Next parallel remediation queue — current issue evidence

The open issue queue still includes the root build blocker (#6), complete frontend recovery (#91), 97-requirement acceptance mapping (#47), transactional audit/outbox (#32), authenticated transfer registry and egress enforcement (#453), privacy review integration (#420), MAC (#110), MAD cleanup (#4), agent (#90) and Telegram (#103). These remain separate workstreams; a documentation merge does not close or downgrade them.

Execution order within the parallel programme: (a) preserve and reconcile authentic source and requirement provenance; (b) recover the complete root dependency/build graph without fabricating manifests; (c) continue independently testable security/lifecycle changes with exact-head checks; (d) add integration tests for database, storage, routes and workers as authentic source becomes available; and (e) keep deployment, secret provisioning, member-data processing and production activation behind explicit security and acceptance gates. All requirement statuses remain UNVERIFIED until requirement-specific evidence is recorded.


## 11. Round603 follow-up — direct canonical source-tree reinspection

**Date:** 24 December 2026  
**Base:** canonical `main` after PR #602 merge `db3a1d3be2b4e512e42e61f4dec61ed3d68d2460`

A fresh GitHub Contents/Git Trees inspection corrects and sharpens the source inventory:

- Repository root contains `.github/`, `docs/`, `frontend/`, `recovery/`, `scripts/`, and `server/`, plus `.gitignore`, `README.md`, and `RECOVERY_STATUS.md`. A root `package.json` was not present in the root listing.
- The `frontend/` tree contains 84 entries, including its own `package.json`, `package-lock.json`, React/Vite/TypeScript application entry points, `src/App.tsx`, 24 named lifecycle modules with tests, navigation/accessibility/country tests and a 249-entry country/territory catalogue documented in prior rounds. This is a real frontend preview workspace, not a fully integrated recovered application.
- The `server/` tree contains 70 entries: selected policy modules and tests, Mongoose models, tenant context/query helpers, data-rights review policy and tests, notification outbox lifecycle policy and tests, cross-border transfer assessment adapter/policy and related tests. It does **not** contain the complete authenticated server bootstrap, route/controller graph, service orchestration and worker runtime needed for end-to-end acceptance.
- `server/dataRightsReviewPolicy.mjs` enforces distinct reviewer/subject identity and actor/request tenant equality as a pure policy primitive. `server/models/DataRightsRequest.ts` also rejects document-level self-review/self-approval and requires reviewer/approver separation. The policy's own contract requires authenticated actor identity and persisted subject/tenant identity from trusted server context. No complete route/service/worker wiring or live runtime evidence was found in this tree inspection. Issue #420 was updated with this more precise evidence and remains open.
- The notification outbox model/policy lifecycle validation remains source-level only. There is still no verified transactional business-write/outbox coupling, dispatcher/worker execution or provider delivery. Issue #32 remains open.

This inventory means it would be inaccurate to say the repository has no frontend or no server files. The accurate status is: substantial isolated frontend preview and selected backend security/model foundations exist; the full integrated authenticated product and reproducible root build remain outstanding. Tree presence is not runtime acceptance. PR #602 post-merge recovery-governance run 51746509769 passed; this verifies the recovery-governance workflow only, not the application build or runtime.

Production remains **NO-GO**. All 97 requirements remain UNVERIFIED — NOT ACCEPTED pending requirement-specific source, test, integration and operational evidence.


## 12. Round604 follow-up — country discovery evidence and issue-truth correction

**Date:** 24 December 2026  
**PR #603:** merged at `68cbbb9a994751f3731613c995dcee9045f30558` after exact-head recovery-governance run 51746641725 passed. The post-merge recovery-governance run 51746861729 was in progress at this checkpoint; no post-merge pass is claimed yet.

### Discover country catalogue verification

A direct source inspection confirms:
- `frontend/src/countries.mjs` defines 249 assigned ISO 3166-1 alpha-2 country/territory entries, frozen as immutable records.
- `searchCountries()` returns all 249 entries for an empty query, supports case/diacritic-insensitive name matching, exact ISO codes, partial code prefixes and explicit common-name aliases.
- `frontend/src/countries.test.mjs` and `frontend/tests/countries.test.mjs` cover uniqueness, all-entry exact-code lookup, territory inclusion, sorting, aliases and the full result count.
- `frontend/src/App.tsx` renders the shared search result list and reports the visible result count against the 249-entry catalogue. The list is independently scrollable and offers a “Show all countries” expanded state.
- `frontend/src/discoveryPreferences.mjs` persists only recognized ISO codes in browser local storage. This is browser-local preview persistence only: it is not account/server persistence and is not applied to live member discovery.

This source evidence does not establish that the user's original missing-country report is resolved in a live authenticated discovery journey. It establishes that the current preview catalogue contains all 249 assigned ISO entries and has searchable/scrollable presentation. Browser-level visual testing and live API integration remain outstanding.

### Issue #91 correction

Updated [issue #91](https://github.com/AMMBureau/ammbureau/issues/91) to correct stale wording that called the preview country preferences “session-local, not persisted.” Current code writes to browser local storage and restores the preferences after reopening the browser. The issue now accurately says they are browser-local, not synced to a member profile and not applied to live discovery.

### Requirement traceability

Added a Round604 evidence note to [issue #47](https://github.com/AMMBureau/ammbureau/issues/47): the 84-entry frontend workspace and 70-entry server foundation must be mapped separately from historical Round20/Round23/Iteration16 candidates. File presence or contract tests do not satisfy full requirement acceptance. All 97 requirements remain UNVERIFIED — NOT ACCEPTED.

No product capability is marked production-ready by this documentation update. Root `package.json` remains absent; the complete authenticated server, full recovered frontend reconciliation, browser/runtime integration and production gates remain open.


## 13. Round605 follow-up — data-rights, notification-outbox and tenant-isolation source inspection

**Date:** 25 December 2026  
**Base:** canonical `main` after PR #604 merge `8747e439ac4351379e2769e383931941902e199e`

This checkpoint records direct source inspection; it does not claim new runtime test execution.

### Data-rights lifecycle

- `server/dataRightsReviewPolicy.mjs` blob `2cc8832fbde634b50245e832f09903292d675f87`: accepts only the expected own enumerable data fields, rejects accessors/unknown fields/malformed IDs, cross-tenant reviewer context and subject self-review; returns a frozen reviewer identity snapshot.
- `server/dataRightsLifecyclePolicy.mjs` blob `5d0a264e6c2babcd4242545cd41cb056cb8d151c`: validates lifecycle status, identity/timestamp pairing, chronological review/approval/completion, subject self-review/self-approval, distinct reviewer/approver and state-specific evidence.
- `server/dataRightsLifecyclePolicy.test.mjs` blob `fbc7fbc12e226fa2a15a55e1326fe3226e5090a0`: includes adversarial coverage for malformed/inherited/accessor-backed records, hostile identity conversion, hostile Date overrides and chronology.
- `server/models/DataRightsRequest.ts` blob `4c65d116c4658bb9664bb0ac459cb7dc3d4d6fda`: invokes lifecycle validation in document pre-validation, uses tenant isolation, and blocks selected lifecycle query updates, replacements, bulk operations and deletes.

This confirms model-level wiring of the lifecycle guard, beyond a standalone helper. It does not prove authenticated route/service/worker wiring, trusted identity derivation at every entry point, transaction/audit integration, legal-hold enforcement or live MongoDB/API acceptance. Issue #420 remains open.

### Notification outbox lifecycle

- `server/notificationOutboxLifecyclePolicy.mjs` blob `c5ae09b607e5a28b300c9ba27c559f21118def98` validates pending/processing/sent/skipped/failed state evidence, lease presence, attempt counts, sent/error evidence, optional attempt timestamps and protected lifecycle updates.
- `server/notificationOutboxLifecyclePolicy.test.mjs` blob `c6fa7a7d1d79ed4d540d23e95265e48f84c5986b` includes tests for protected update paths, malformed/accessor-backed values, invalid dates, sparse arrays, cycles and timestamp validation.
- `server/models/NotificationOutbox.ts` blob `45fa4aec13a461293c369dc4fe8d7341f51fd811` invokes lifecycle validation in document pre-validation, uses tenant isolation, protects lifecycle query updates/replacements/bulk/delete operations and defines tenant-scoped recipient/idempotency/retry indexes.

These are record/model safeguards, not a transactional dispatcher. A complete worker, lease acquisition/renewal, delivery adapter, bounded retry execution, durable terminal-failure reconciliation, mutation-plus-outbox transaction propagation and live MongoDB replica-set test were not established by this inspection. Issue #32 remains open.

### Tenant-isolation boundary

- `server/tenantContext.ts` blob `6c5ffc1778ebbe85bef98371a08394d25ddff445` uses AsyncLocalStorage and a normalized tenant-scope snapshot; the plugin applies tenant ownership metadata, tenant-scoped query/aggregate middleware, write checks, demo-provenance controls and model bulk-write restrictions.
- `server/tenantQuerySafety.mjs` blob `eb46e4553b8a6efb8651b58de5908587c2050e83` validates own data properties, rejects malformed/accessor-backed filters and updates, blocks selected aggregation stages and protects tenant/demo ownership fields in updates.
- `server/tenantScope.mjs` blob `bceb95f9eaebebd2215a14fe2ad2889f01d84b40` snapshots only allowed tenant scope fields and freezes the result.
- `server/tenantBulkWritePolicy.mjs` blob `aba64c4aefd8f1b098c89dd9f18cc999b56262aa` denies tenant-owned model bulkWrite/bulkSave calls.

This establishes significant shared model/query policy foundations. It does not establish that every authenticated route, service, worker, raw collection access, storage object or external integration is scoped correctly. The source inspection did not execute the tenant test suite or a multi-tenant database. Keep tenant isolation runtime acceptance open.

### Follow-up and status

The findings were added to issues [#420](https://github.com/AMMBureau/ammbureau/issues/420) and [#32](https://github.com/AMMBureau/ammbureau/issues/32). They refine evidence; neither issue is closed. No code change or test run is claimed in this checkpoint. The root manifest/build, full authenticated server graph, all 97 requirement acceptance records, live integration and production release gates remain outstanding. Production remains **NO-GO**.
