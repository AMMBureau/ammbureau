# Round803 — live main source-boundary audit and parallel delivery correction — 30 December 2026

## Why this audit exists

Round802 established the parallel engineering work programme. A fresh inspection of canonical `main` on 30 December found material source changes that make some earlier historical status statements stale. This report supersedes only the source-presence observations below; it does not certify application integration, production operation or legal readiness.

## Canonical main evidence

Audited tree HEAD: `47a227c8c71ba65443a10f99d3716c689861799c`.

### Repository structure

The root currently contains `.github/`, `docs/`, `frontend/`, `integrations/`, `policy-engine/`, `recovery/`, `scripts/`, and `server/`, alongside `README.md` and `RECOVERY_STATUS.md`.

- `frontend/package.json` and `frontend/package-lock.json` exist. The package defines Vite/TypeScript build and Node test scripts.
- `frontend/src/App.tsx` and `frontend/src/main.tsx` exist. The frontend README explicitly defines the current workspace as a navigation/accessibility preview, not the recovered complete Round23 application or production-ready frontend. It says account/tenant/role selectors are preview labels and live API integration is pending.
- The frontend source includes lifecycle and contract modules for account security, agent execution/policy, API client, chapters/events, data rights, discovery/countries/preferences, introductions, member blocking/consent/media/profile, membership entitlements, notifications/outbox/preferences, private messaging, provider webhook inbox, safety/support/verification cases, tenant/staff access and Wali consent. The repository includes corresponding focused test files and separate navigation, accessibility and country tests.
- `server/` contains a substantial set of policy, service and model-guard modules with focused tests. Verified examples include tenant mutation transactions; member profile and safety/block services; data-rights request and erasure-preview services; developer OAuth redemption and webhook replay/delivery services; FMP partner-support, journal-recording and synthetic ROI snapshot services; notification outbox worker/dispatch services; cross-border transfer assessment; and WooCommerce webhook receipt services.
- `integrations/wordpress` and `integrations/woocommerce` exist, as does a `policy-engine/registry` directory.
- No root `package.json`, root lockfile, integrated root server bootstrap or conventional root application entry point was found in the root listing. This does not mean there is no frontend workspace or no server-side code; it means the complete integrated application/runtime boundary remains unproven.

## Verified implementation boundaries

| Area | Source now present | Still not established by this audit |
|---|---|---|
| Frontend | React/Vite workspace, navigation shell, preview UI, lifecycle contracts and tests. | Recovered full application parity, live API integration, authenticated browser flows, complete member journey, accessibility/localization sign-off. |
| Server | Numerous policy primitives, transaction helper, domain services, model guards and unit tests. | Complete server bootstrap, route inventory, authentication middleware wiring, production database models/indexes/runtime, global mutation coverage. |
| FMP | Partner support package policy; finance journal policy and transactional shadow journal recording; synthetic ROI calculator and snapshot recording; reversal/period/payout-readiness policies and tests. | Complete CRM/agreement/partner portal, offer and funds-acceptance workflows, production accounting approvals, real payout execution (explicitly disabled), regulatory authorization. |
| Developer Platform | Application/authorization-code/PKCE/token policies; transactional OAuth redemption service; webhook signature/replay/delivery policies and worker services. | Complete authenticated OAuth/token HTTP route integration, refresh rotation runtime, vault adapter, developer portal, sandbox and end-to-end third-party onboarding. |
| Privacy and transfer | Data-rights request/erasure preview, legal-hold, cross-border assessment and related policy/service tests. | Complete authenticated subject/reviewer APIs, full egress PEP coverage, operational erasure executor, live database/storage acceptance and jurisdiction-specific legal review. |
| MAC/MAD | Provider/deployment/secret-reference policy and dry-run planning; demo cleanup inventory/receipt policies and recording service. | Verified live vault, write-only provisioning, real provider deployment adapter, authenticated cleanup executor and external storage runtime. |
| Integrations | WordPress/WooCommerce code and dedicated workflows exist. | Full connected AMMB identity/tenant lifecycle, live webhook receiver/receipt persistence in production, end-to-end store lifecycle and release acceptance. |
| Jurisdiction engine | Draft registry and operational specification. | Signed/current legal bundles, deterministic runtime PDP/PEP integration, approved launch-market addenda and qualified legal review. |

## Workflow evidence boundary

The Round802 documentation commit's recovery-governance workflow completed successfully. That workflow is a documentation/recovery governance check; it is not the frontend build workflow.

The frontend workflow `.github/workflows/frontend-build.yml` runs `npm ci --prefix frontend`, `npm run build --prefix frontend` and `npm test --prefix frontend` when frontend/server paths change. The workflow definition itself is not evidence that these steps passed for the audited main HEAD. Do not infer a frontend build pass from a recovery-governance pass.

## Corrected issue coordination

- Issue #1068's historical prerequisite must be updated: canonical main now has a frontend workspace and substantial server-side policy/service code. The actual remaining boundary is full authenticated application integration, server bootstrap/routes, policy decision/enforcement wiring, and legal/source approval—not absence of all frontend/server source.
- Issue #910 must be treated as continuation and integration of partial FMP foundations, not greenfield creation. Existing partner support, shadow journal and synthetic ROI recording services should be reviewed and completed against the issue acceptance criteria. No live funds or payout operation is authorized.
- Issue #32 remains open: the presence of `tenantMutationTransaction.mjs` and related focused tests is meaningful partial infrastructure, but does not prove that every privileged domain mutation is routed through it, that every critical audit intent is atomically persisted, or that replica-set/runtime failure-injection acceptance passed.
- Recovery issue #30 remains open until the exact Round72–Round76 patch bytes or a checksum-matching complete candidate are independently recovered and replayed.

## Parallel next increments

1. **Frontend integration lane:** inventory each navigation area against actual API contracts; keep preview labels explicit; implement only verified endpoints and add browser-level authenticated journey tests after route availability is established.
2. **Server/runtime lane:** inventory every model, service and mutation entry point; define a single bootstrap and dependency-injection composition root; connect authentication, tenant context, policy gates and transaction helper consistently. Do not fabricate unavailable routes.
3. **FMP lane:** audit partner-support package versioning/receipts, journal recording and ROI snapshot recording together; add end-to-end transaction/idempotency/reversal/period-close tests and partner statement contracts; keep all fixtures synthetic and payouts disabled.
4. **Developer/integration lane:** connect OAuth redemption and webhook workers to authenticated HTTP routes only after vault, tenant and transactional dependencies are verified; preserve PKCE, single-use authorization codes, hash-only tokens and replay controls.
5. **Privacy/jurisdiction lane:** map every outbound data boundary to transfer assessment/consent and every material action to jurisdiction PDP/PEP coverage; maintain fail-closed behavior on unknown, expired, unsigned or conflicting policy.
6. **MAC/MAD lane:** keep secret values out of GitHub; complete vault contracts and authenticated dry-run/cleanup orchestration with durable receipts before enabling any side effects.
7. **Recovery lane:** independently recover missing artifacts and keep historical replay lineage distinct from new reconstructions.

## Release status

This is a source-presence and integration-boundary audit only. It is not a build report, security certification, legal opinion, deployment record or production acceptance. The frontend workspace remains explicitly preview-only; backend policy/services remain partially integrated until a complete authenticated runtime is demonstrated. Live financial payouts, production secret provisioning, data erasure execution and production enforcement of draft jurisdiction rules remain disabled/gated. Production remains **NO-GO**.
