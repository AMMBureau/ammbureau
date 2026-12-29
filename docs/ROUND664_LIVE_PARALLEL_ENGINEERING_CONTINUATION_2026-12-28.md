# Round664 — live parallel engineering continuation — 28 December 2026

## Exact repository state

- Repository: `AMMBureau/ammbureau`
- Default branch: `main`
- Exact main commit inspected: `cac88fedd9c759d5881f75ca669867565abfe1a4` (PR #906).
- Recursive Git tree: 871 tracked entries; response was not truncated.
- Main branch protection: disabled (`protected=false`; required status-check enforcement off).
- Repository root has no root-level `package.json`; the React/Vite/TypeScript workspace is `frontend/` with its own `package.json` and lockfile.
- `server/` contains selected policy modules, lifecycle helpers and Mongoose models. The inspected tree does not contain a server bootstrap, authenticated route graph, complete service layer or worker graph.
- `integrations/wordpress/` and `integrations/woocommerce/` are present. Their existence does not establish production-connected account onboarding or end-to-end live integrations.

## Latest merged security work

- PR #904 merged as `039b9ffc1bae6ca0eebaa26f12df8f798fb87d25`: Unicode C1, bidi and line/paragraph control rejection for transfer-consent revoker identities, while preserving U+200D. Exact-head and post-merge transfer policy, frontend build/test and recovery-governance workflows passed.
- PR #905 merged as `8e09c3310a06914c3e5328362834babb283674ec`: equivalent Unicode control hardening for legal-hold release actor/reason fields, with U+200D preserved. Exact-head and post-merge lifecycle, erasure safeguard, frontend build/test and recovery-governance workflows passed.
- PR #906 merged as `cac88fedd9c759d5881f75ca669867565abfe1a4`: checkpoint evidence for the above. Exact-head and post-merge recovery-governance workflows passed.

These are input/policy hardening changes. They do not complete authenticated workflows, transactional audit, legal-hold registry, erasure execution, transfer registry or universal egress enforcement.

## Open pull-request holds confirmed by live search

The open PR search returned #37, #43, #59, #60 and #149. Preserve their current draft/evidence-only dispositions:
- #37: transactional-outbox architecture candidate, not runtime implementation.
- #43: incomplete Round29 source evidence, not canonical application source.
- #59/#60: partial Round130/131 audit evidence, not global audit remediation.
- #149: Round221 patch repository-byte/provenance mismatch; do not merge or cherry-pick.

## Parallel workstream execution register

| Workstream | Main-branch evidence | Next engineering action | Acceptance boundary |
|---|---|---|---|
| Full frontend and source recovery (#91, #160) | `frontend/src/App.tsx`, React/Vite workspace, lifecycle modules and tests exist; historical candidate source still requires exact lineage reconciliation. | Reconcile verified Round20 baseline with Iteration16 tenant/security protections and Round23 MFA/moderation; map all recovered modules and deltas before promotion. | Reproducible install/build, exact provenance, authenticated browser journeys, tenant-isolation E2E. |
| Build pipeline (#6) | Frontend workspace package manifest and lockfile exist; no root package manifest/server bootstrap in inspected tree. | Establish a reproducible complete-app dependency and build graph without inventing server entry points. | Clean install from lockfile; typecheck/build of every deployable workspace; exact-head CI. |
| Data rights / erasure (#420) | Data-rights Mongoose model and lifecycle/review policies exist. Model-level self-review/approval checks are defence in depth. | Recover authentic route/service/worker lineage; implement authenticated actor/tenant/subject derivation, independent reviewer assignment, hold registry, approval lifecycle and bounded erasure executor. | Two-tenant replica-set tests, independent review, legal-hold denial, transactional audit/outbox, export/erasure and recovery E2E. |
| Cross-border transfer (#453) | Policy, assessment model/adapter and consent state policy exist; PR #904 hardened revoker identity input. | Implement tenant-scoped assessment registry, authenticated approval/revocation, expiry/review workers, processor change handling and actual egress middleware/adapters. | Exhaustive API/queue/AI/notification/telemetry/log/backup/support egress tests; fail closed on stale or revoked evidence. |
| Audit integrity (#32) | Audit models/policies and partial Round130/131 evidence exist; #37 is design only. | Recover the complete audit call graph; add durable transactional outbox and migrate privileged mutations in bounded slices. | Atomic business mutation + audit intent, idempotent delivery, fail-closed persistence, crash/retry and tenant tests. |
| Developer Platform (#728) | Application-registration and OAuth PKCE policy primitives/tests exist. | Implement authenticated app registration, authorization-code persistence/one-time consumption, token lifecycle/revocation/scopes, sandbox and webhook/publication services. | Tenant-bound OAuth integration tests, replay/PKCE negatives, audit and secret-vault integration. |
| WooCommerce (#729) | Integration plugin foundation and webhook signature/tenant-binding policy exist. | Implement authenticated store binding, MAC-managed secret adapter, durable inbox/outbox, unique delivery dedupe, retry worker and store disconnect/data lifecycle. | Disposable WooCommerce runtime tests for signature failures, replay, retries, tenant mismatch and privacy erasure. |
| WordPress (#646/#654) | AMMB Connect plugin foundation and CI/runtime evidence exist. | Continue package-boundary/release ZIP, minimum/current WordPress compatibility, accessibility, keyboard, screen-reader, RTL and localization gates. | Reproducible distributable package and manual acceptance; API/OAuth remains gated on backend readiness. |
| MAC/MAD (#3/#4/#110) | Provider contract and architecture documentation exist; no verified operational vault or complete MAC service graph. | Recover exact MAC source and vault contract; then build UI-independent, authenticated, audited, write-only provisioning and provider adapters. | Secret values never enter source/docs/chat/logs; verified vault write/read permissions, rotation/revocation, provider sync and staging. |
| Chapters, billing, notifications, messaging, verification, safety and moderation | Frontend lifecycle/domain modules and selected models/policies exist. | Reconcile each UI lifecycle with authenticated server APIs, durable persistence, tenant permissions, consent, audit and worker semantics. | Module-specific authenticated E2E and failure/retry tests; do not equate frontend state machines with operational backend services. |
| Governance and release | Main branch protection is disabled; production gates remain incomplete. | Administrator must enable rulesets/branch protection; keep deployment gated while source/build/runtime prerequisites are absent. | Required checks enforced, protected main, staging sign-off, backup/restore/rollback and security acceptance. |

## Safe execution rules

1. Keep independent workstreams moving in parallel, but do not fabricate missing route, service, worker, vault or deployment interfaces merely to make a lane appear complete.
2. Prefer real feature implementation with focused tests over repetitive test-only hardening when the required source and dependency contracts are available.
3. Preserve exact historical artifacts, hashes and parent lineage. Reports and manifests are not substitutes for missing payload bytes.
4. Never commit secret values, member personal data or production credentials.
5. Do not run destructive migrations, demo-data cleanup, production deployments or external integration activation without the required live acceptance gates.
6. Keep draft/evidence PRs isolated until provenance and exact-head checks pass; merge source only after the actual runtime boundary is verified.
7. Update this register and linked issues with evidence as work advances; distinguish source-present, tested, runtime-verified and operational states.

## Release decision

**Production remains NO-GO.** This checkpoint records a fresh live repository audit and actionable parallel execution plan. It does not claim that authenticated backend workflows, full application build, production integrations, MAC vault, live database execution or staging acceptance are complete.
