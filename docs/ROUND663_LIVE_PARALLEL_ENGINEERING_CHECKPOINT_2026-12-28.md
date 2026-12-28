# Round663 — live parallel engineering checkpoint — 28 December 2026

## Verified repository baseline

- Repository: `AMMBureau/ammbureau`
- Default branch: `main`
- Exact main commit inspected at initial checkpoint: `8f9ac6fee54fa7f9b150ad6710d95f6292b9389b`
- Latest main commit at this checkpoint refresh: `2b171b528b6387ecefe777f683dbd34c4bf9306f`
- Recursive tree: **870 tracked entries**, not truncated.
- Main branch protection: **disabled** (`protected=false`; required status-check enforcement off).
- Latest recovery-governance push run observed for this exact commit: [52291580552](https://github.com/AMMBureau/ammbureau/actions/runs/52291580552), completed successfully.
- The successful recovery-governance workflow is not a full application build, security certification, or production acceptance.

## Verified engineering progress after the initial checkpoint

Three security remediations were merged after the initial baseline, each only after exact-head CI passed:

- **PR #896** — hardened `server/crossBorderTransferPolicy.mjs` against hostile Proxy reflection failures using private WeakMap policy-error branding; added regression tests. Merge: `20fc28d958ae36c8430a436ed21c9c0bb6848074`. Exact-head policy, tenant-query, frontend build/test and recovery-governance workflows passed.
- **PR #897** — applied safe error normalization to onward-transfer evidence and cross-border assessment adapter array validation; added hostile Proxy regression tests and preserved duplicate identifiers/canonical array-index checks. Merge: `3aa7e0235bc5dd885cfe5ee1d8836c533ebb7944`. All six exact-head workflows passed (onward evidence, cross-border policy, tenant query, lifecycle model guards, recovery governance and frontend build/tests).
- **PR #898** — applied private WeakMap policy-error branding to legal-hold lifecycle record normalization; added hostile Proxy regression tests. Merge: `2b171b528b6387ecefe777f683dbd34c4bf9306f`. All four exact-head workflows passed (erasure safeguards, frontend build/tests, lifecycle model guards and recovery governance).

These changes harden pure policy boundaries; they do not supply authenticated application routes, durable registries, transactional audit, expiry workers or complete data-erasure execution. Post-merge workflows for PR #898 also completed successfully on merge commit `2b171b528b6387ecefe777f683dbd34c4bf9306f`: lifecycle model guards [52293437802](https://github.com/AMMBureau/ammbureau/actions/runs/52293437802), erasure safeguard [52293437841](https://github.com/AMMBureau/ammbureau/actions/runs/52293437841), recovery governance [52293437994](https://github.com/AMMBureau/ammbureau/actions/runs/52293437994), and frontend build/tests [52293438172](https://github.com/AMMBureau/ammbureau/actions/runs/52293438172). The frontend build/test workflow passed at the exact PR head; this remains an isolated preview workspace build, not a full application build.

## What is actually present on main

- `frontend/`: React 19, Vite and TypeScript preview workspace; committed package lock; navigation shell; lifecycle/domain contract modules and tests; country catalogue and local preference helpers.
- `server/`: selected tenant/privacy/security policy modules, lifecycle helpers and Mongoose domain models.
- `integrations/wordpress/`: AMMB Connect WordPress plugin foundation, Gutenberg block, settings and smoke/runtime tests.
- `integrations/woocommerce/`: installable plugin foundation, packaging/security tests and disposable WordPress/WooCommerce runtime verification.
- `.github/workflows/`: dedicated frontend, tenant/privacy, recovery-governance, WordPress and WooCommerce workflows.
- `docs/` and `recovery/`: large research, implementation, provenance and recovery evidence registers.

The tree does **not** establish a complete authenticated server bootstrap, route/service/worker graph, integrated full-product frontend, production-connected integrations or operational deployment plane.

## Live issue and workstream queue

| Priority | Issue | Current execution boundary |
|---|---:|---|
| P0 | #1 — protect main | Live branch metadata confirms protection is disabled. The connected GitHub integration has no supported branch-protection/ruleset write operation; administrator configuration remains required. |
| P0 | #91 — complete frontend | Preview workspace exists, but full recovered application source and authenticated API journeys are not integrated. Reconcile Round20/23/Iteration16 without losing security deltas. |
| P0 | #90 — autonomous AI agent | No verified integrated agent runtime, secure provider lifecycle or live Telegram connection. MAC/vault and authenticated server are prerequisites. |
| P0 | #47 — 97-requirement crosswalk | Complete row-level candidate path/hash/test/runtime mapping; do not mark policy-only evidence as requirement acceptance. |
| P0 | #160 — historical source recovery | Recover exact missing payload bytes and verify SHA-256, parent lineage and sequential replay; manifests/reports are not substitutes for artifacts. |
| P1 | #6 — reproducible full build | The isolated frontend workspace has a lockfile and its own build workflow; root/full application and server dependency/build graph remain unverified. |
| P1 | #32 — audit integrity | Outbox/model/policy foundations exist; global fail-closed or transactional audit across privileged mutations is not implemented/accepted. |
| P1 | #420 — independent data-rights review | Reviewer and legal-hold lifecycle policies now reject Unicode C1/bidi/line controls (PR #905); authenticated actor/subject/tenant derivation, hold registry, erasure executor and route/service/worker enforcement remain absent. |
| P1 | #110 — MAC control plane | Provider-independent architecture exists; operational vault, provider adapters, environment sync and release orchestration remain outstanding. |
| P1 | #3 / #4 — MAC/MAD demo lifecycle | Model inventory and fail-closed eligibility policies exist; complete authenticated controls and safe cleanup executor are not operational. |
| P1 | #728 — Developer Platform | Registration and PKCE policy primitives exist; OAuth endpoints, code persistence/consumption, tokens, revocation, scopes, audit and vault integration remain outstanding. |
| P1 | #729 — WooCommerce | Plugin/runtime foundation exists; authenticated store binding, API client, signed webhooks, idempotent sync and privacy lifecycle remain outstanding. |
| P1 | #646 / #654 — WordPress | Local-only AMMB Connect alpha has real-core, Plugin Check, PHP/WPCS 7.4/8.2–8.6 and multisite per-site isolation CI; manual accessibility/RTL/i18n, supported WordPress version matrix, reproducible release ZIP and directory review remain outstanding. Authenticated API/OAuth onboarding is separately gated. |
| P1 | #453 — cross-border transfers | Policy/model/adapter foundations now include Unicode-safe consent revocation actor validation (PR #904); authenticated registry, transactional approval/revocation, expiry workers and universal outbound-egress enforcement remain outstanding. |
| P1 | #103 — Telegram | Shared-agent integration is specified; no credential provisioning or webhook activation. Secrets must be provisioned only through the recovered MAC vault route. |
| P1 | #30 / #54 — source lineage | Round72–76 exact patch payload chain and complete Round20/Iteration16 reconciliation remain unresolved. |

## Open pull-request holds

The live open-PR search returned #37, #43, #59, #60 and #149. Preserve their current draft/evidence-only dispositions. In particular:
- #37 is a transactional-outbox design, not implementation.
- #43 is incomplete Round29 source evidence, not canonical source.
- #59/#60 are partial Round130/131 audit evidence, not global audit remediation.
- #149 remains blocked by Round221 patch blob/provenance mismatch and stale base; do not merge or cherry-pick.

## Parallel execution order

1. **Source integrity lane:** recover exact Round20/Round23/Iteration16 and missing Round72–76 artifacts; produce immutable file/hash/parent crosswalk; replay only exact sequential chains.
2. **Full application lane:** map the 97 requirements to candidate source and acceptance evidence; reconcile frontend, authenticated backend routes/services/workers and API DTOs on an isolated integration branch.
3. **Build/CI lane:** establish reproducible dependency installation for the complete application, then run typecheck, frontend/server build and exact-head CI.
4. **Security/runtime lane:** after authentic routes/services are restored, implement independent data-rights review, transactional audit/outbox, tenant isolation, consent and cross-border egress; test with replica-set MongoDB and hostile/failure cases.
5. **MAC/MAD lane:** recover the authentic control-plane source and implement vault-backed configuration, demo visibility/generation/cleanup and provider adapters. Never place secret values in Git, docs, chat, logs or browser state.
6. **Integration lane:** continue Developer Platform, WordPress, WooCommerce and Telegram work against stable authenticated API, tenant, consent, audit and MAC contracts.
7. **Acceptance lane:** run authenticated multi-tenant browser E2E, privacy/export/erasure, object-storage, backup/restore, rollback, staging and provider-specific tests.

Do not run dependent lanes by fabricating missing interfaces. Independent policy/test work may continue in parallel, but promotion waits for its real route, persistence and runtime dependencies.

## Release and governance decision

**Production remains NO-GO.** No production deployment, destructive cleanup, live data migration, secret provisioning or activation of external integrations is justified by the current evidence.

This checkpoint is a verified status/continuity update. It does not claim that open workstreams are complete, that application source is integrated, or that a successful governance run certifies the product.


## Checkpoint documentation CI

- Recovery-governance workflow [52293796136](https://github.com/AMMBureau/ammbureau/actions/runs/52293796136) completed successfully for an earlier revision of this checkpoint branch (`82d801c529c3466551a68d462f9294a58b34a4e4`).
- Subsequent edits corrected Markdown line breaks and refreshed the post-merge CI evidence. Those later documentation revisions require their own exact-head workflow validation before this checkpoint PR is eligible to merge.


## Round663 live refresh — post-PR #900 — 28 December 2026

This addendum supersedes earlier "latest main" references in this checkpoint where later merges are listed below. The repository history was advanced by three additional merges:

- **PR #895** — merged the live parallel-engineering continuity checkpoint as `9afb16bf9444000f663c93bea88c87fdbc43908f`. Exact-head recovery-governance run [52294363801](https://github.com/AMMBureau/ammbureau/actions/runs/52294363801) passed.
- **PR #899** — added hostile thrown-Proxy regression coverage to the Developer Platform OAuth PKCE policy. Merge: `0d45b86190ff702d892bfb874cfab1690852f29b`. Developer application registration policy, frontend build/tests and recovery governance post-merge runs [52314523214](https://github.com/AMMBureau/ammbureau/actions/runs/52314523214), [52314523263](https://github.com/AMMBureau/ammbureau/actions/runs/52314523263), [52314523193](https://github.com/AMMBureau/ammbureau/actions/runs/52314523193) completed successfully.
- **PR #900** — added hostile thrown-Proxy regression coverage to developer application draft registration, testing both application input and trusted server context. Merge: `7730817aa0ab1576900707d6ce52dcdf8e7d97b4`. Exact-head developer application policy run [52314904122](https://github.com/AMMBureau/ammbureau/actions/runs/52314904122) passed. Post-merge runs were launched for frontend build/tests [52314972951](https://github.com/AMMBureau/ammbureau/actions/runs/52314972951), recovery governance [52314973020](https://github.com/AMMBureau/ammbureau/actions/runs/52314973020), and developer application policy [52314972985](https://github.com/AMMBureau/ammbureau/actions/runs/52314972985); their job steps completed successfully at the time of this refresh.

These PRs are narrow test/security-boundary improvements, not delivery of the full Developer Platform OAuth server, credential lifecycle, authenticated application registration or MAC vault.

### Current issue-level execution boundaries reaffirmed

- **#654 / #646 WordPress:** AMMB Connect remains a local-only v0.1.0 alpha. PR #889 merged multisite per-site settings isolation at `d5bce5534d62133cb35186f999e088acb16c351e`; post-merge WordPress workflow [52226053250](https://github.com/AMMBureau/ammbureau/actions/runs/52226053250) passed all seven jobs (PHP 7.4 and 8.2–8.6 plus disposable real WordPress runtime), and recovery governance [52226053295](https://github.com/AMMBureau/ammbureau/actions/runs/52226053295) passed all three jobs. The runtime workflow now covers real core registration/rendering, official Plugin Check, multisite conversion, second-site isolation, and scoped uninstall. Remaining WP1 gates are manual keyboard/screen-reader/accessibility and RTL/localization review, explicit minimum/current WordPress core compatibility matrix, reproducible release ZIP/package-boundary inspection, security/privacy review and any WordPress.org manual directory review. OAuth/API/member data remain separately gated.
- **#110 MAC:** architecture and policy helpers exist; actual MAC source recovery, vault, provider adapters, environment sync and release orchestration remain prerequisites. Continue source-to-capability reconciliation; do not fabricate runtime contracts.
- **#91 / #6 frontend and build:** isolated preview workspace CI passes, including lockfile install, TypeScript/Vite build and frontend contract tests on PR #900 merge. The full Round20/Round23/Iteration16 product frontend and root/server dependency graph are still not integrated or runtime-verified.
- **#32 audit integrity:** selected immutable audit schema and intent candidates do not provide global transactional business mutation + outbox guarantees. Preserve open status pending reconciled routes/services and replica-set failure-injection acceptance.
- **#420 data rights:** independent-review policy safeguards do not replace authenticated actor/subject/tenant derivation or route/service/worker enforcement. PR #905 (`8e09c3310a06914c3e5328362834babb283674ec`) hardens legal-hold release actors/reasons against C1, bidi and Unicode line separators while preserving U+200D; exact-head lifecycle, erasure-safeguard, frontend and recovery-governance workflows passed, and all four post-merge workflows passed.
- **#453 cross-border transfers:** policy/model/adapter safeguards do not provide the authenticated registry or universal egress enforcement. PR #904 (`039b9ffc1bae6ca0eebaa26f12df8f798fb87d25`) hardens consent revocation actor IDs against C1, bidi and Unicode line separators while preserving U+200D; exact-head and all three post-merge policy/frontend/recovery workflows passed.
- **#160 / #30 source recovery:** Round20, Round23 and Iteration16 baselines are checksum-verified, but the distinct Round68 322-file payload and exact Round72–76 patch bytes remain recovery gaps; preserve all parent and patch integrity constraints.
- **#1 governance:** main branch protection remains disabled and requires repository-administrator configuration; the connected GitHub integration cannot configure it.

### Current next actions

1. Keep the recovered source integrity and requirement-crosswalk work separate from preview/UI work; no blind archive overlay or promotion across missing parent patches.
2. Continue the WordPress WP1 validation lane without enabling remote data exchange.
3. Continue Developer Platform and policy hardening only where a specific unhandled boundary is demonstrated; avoid repeated test-only work that does not advance service prerequisites.
4. Recover the authentic MAC and complete application route/service/worker source before implementing dependent runtime operations.
5. Keep all issue statuses open until their full acceptance evidence exists.

**Production remains NO-GO.** No live provider deployment, secret provisioning, destructive cleanup, migration or external integration activation is authorized by these policy/test merges.
