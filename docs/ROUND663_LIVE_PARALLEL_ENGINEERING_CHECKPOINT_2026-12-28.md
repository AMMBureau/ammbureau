# Round663 — live parallel engineering checkpoint — 28 December 2026

## Verified repository baseline

- Repository: `AMMBureau/ammbureau`
- Default branch: `main`
- Exact main commit inspected: `8f9ac6fee54fa7f9b150ad6710d95f6292b9389b`
- Recursive tree: **870 tracked entries**, not truncated.
- Main branch protection: **disabled** (`protected=false`; required status-check enforcement off).
- Latest recovery-governance push run observed for this exact commit: [52291580552](https://github.com/AMMBureau/ammbureau/actions/runs/52291580552), completed successfully.
- The successful recovery-governance workflow is not a full application build, security certification, or production acceptance.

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
| P1 | #420 — independent data-rights review | Policy primitive exists; authenticated actor/subject/tenant derivation and actual backend route/service/worker enforcement remain absent. |
| P1 | #110 — MAC control plane | Provider-independent architecture exists; operational vault, provider adapters, environment sync and release orchestration remain outstanding. |
| P1 | #3 / #4 — MAC/MAD demo lifecycle | Model inventory and fail-closed eligibility policies exist; complete authenticated controls and safe cleanup executor are not operational. |
| P1 | #728 — Developer Platform | Registration and PKCE policy primitives exist; OAuth endpoints, code persistence/consumption, tokens, revocation, scopes, audit and vault integration remain outstanding. |
| P1 | #729 — WooCommerce | Plugin/runtime foundation exists; authenticated store binding, API client, signed webhooks, idempotent sync and privacy lifecycle remain outstanding. |
| P1 | #646 / #654 — WordPress | AMMB Connect and multisite isolation foundations exist; compatibility, directory readiness and authenticated API/OAuth onboarding remain outstanding. |
| P1 | #453 — cross-border transfers | Policy/model/adapter foundations exist; authenticated registry and universal outbound-egress enforcement remain outstanding. |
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
