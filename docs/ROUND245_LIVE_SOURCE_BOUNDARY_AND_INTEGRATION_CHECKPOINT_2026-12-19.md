# Round245 — live source boundary and integration checkpoint (19 December 2026)

## Scope and observation point

This checkpoint was prepared from a fresh recursive Git tree and file reads of `main` at commit `6646a1b4938a71a00396829573ec89ddc9f6d75a`. It corrects the earlier simplified statement that the canonical branch contained no backend source at all. The current tree contains meaningful backend scaffolding, but not an integrated runnable backend application.

## Verified canonical tree

Present on `main`:
- `frontend/`: React 19 / Vite / TypeScript preview workspace, package manifest and lockfile, app shell, navigation, country dataset and tests.
- `server/models/`: 26 Mongoose model files, including account, member, tenant, introduction, Wali, moderation, verification, notification, consent and erasure-related models.
- `server/tenantContext.ts`: AsyncLocalStorage tenant scope and Mongoose tenant-isolation plugin.
- `server/tenantQuerySafety.mjs` plus declarations and tests: recursive aggregation-stage and protected-ownership-update guards.
- `server/memberPrivacy.mjs` plus declarations: explicit member-discovery projection and filter escaping.
- `server/validation.ts`: Zod request/profile schemas.
- `scripts/tenant-query-safety-tests.mjs` and `scripts/tenant-model-registration-tests.mjs`.

Not present at this observation point:
- root `package.json` / root lockfile;
- `server/index.ts` or another backend HTTP application entry point;
- `server/authorization.ts` and `server/security.mjs`;
- integrated API routes, service layer, startup/bootstrap, root build/test scripts or deployable backend target.

The GitHub contents API returned 404 for the absent root package manifest, `server/index.ts`, `server/authorization.ts` and `server/security.mjs`; the recursive tree independently confirms those paths are absent. Do not mistake models and middleware utilities for a complete backend.

## Verification evidence

- Latest `main` commit: `6646a1b4938a71a00396829573ec89ddc9f6d75a`.
- Governance workflow for that exact commit: [run 50485876973](https://github.com/AMMBureau/ammbureau/actions/runs/50485876973), completed successfully.
- Frontend build and 23 contract tests: [run 50485304946](https://github.com/AMMBureau/ammbureau/actions/runs/50485304946), passed on commit `cda76f4da897694fa1f7ae57546736f863849e45`; this is an earlier code-bearing commit, not the current docs-only HEAD.
- Governance workflow for the frontend commit: [run 50485304949](https://github.com/AMMBureau/ammbureau/actions/runs/50485304949), passed.
- Tenant safety workflow is configured for relevant pull-request path changes and a specific backend branch push; this checkpoint did not run a new tenant test job against `main`.

## Current implementation boundary

The frontend is a preview-only SPA. Its local role selector is not authenticated authorization; discovery country preferences are client-side state, not a connected search endpoint; module actions do not establish live service integration. The 249-entry country/territory dataset and frontend tests are useful completed components, not evidence of full member discovery.

Backend tenant-safety and member-privacy helpers are present, but no HTTP application entry point or service/route integration exists on canonical `main`. Their presence does not establish that all database access paths invoke them. Mongoose model registration, route authorization, session/MFA, CSRF/CSP, upload/evidence scanning, notifications, moderation, erasure execution, audit durability and authenticated API journeys remain unverified as an integrated runtime.

## Recovery and PR dispositions

The Round20 / Iteration16 / Round23 archive decision remains unchanged:
- Round20 plus the manifest-verified Round23 overlay is the broad product baseline.
- Iteration16 changes must be ported selectively after per-path semantic and dependency review.
- The 66 divergent shared paths are not a mechanical merge list.
- Preserve Round20 MFA/session, moderation/erasure, notification lease/idempotency and API-client safeguards; selectively port verified Iteration16 tenant/CSRF/CSP hardening.
- Do not wholesale-overlay either candidate or apply patches across missing parents.

The six previously identified open draft/evidence PRs remain subject to their integrity and completeness holds. In particular, PR #149 has a repository artifact hash mismatch; PRs #43, #59 and #60 are incomplete or evidence-only. Do not merge these as application source.

## Ordered engineering work

1. Recover exact Round20 and Round23 parent artifacts into a reproducible integration workspace and preserve their verified hashes.
2. Build an integration branch from the verified baseline; map every Round20/Iteration16/23 path to keep, port, adapt, or reject with rationale.
3. Reconcile all 66 divergent paths and review the 49 Iteration16-only paths; no blanket overlay.
4. Restore the complete backend HTTP application, authorization and security modules with the broad Round20 product scope.
5. Integrate tenant context, aggregation/update guards and member privacy projection at every applicable model/service/route boundary; add adversarial tests for query operators, aggregation nesting, bulk writes, document deletes, upserts and tenant switching.
6. Restore and verify session/MFA, CSRF/CSP, rate limits, upload/evidence scanning, notification idempotency, moderation, erasure and durable audit workflows.
7. Add root dependency manifest/lockfile and reproducible full build; run all offline tests, then Mongo/API/browser integration tests.
8. Connect the frontend to authenticated APIs and replace preview-only role state and placeholder actions with server-authorized workflows.
9. Verify MAC vault/provisioning, deployment registry/provider adapters, Telegram provisioning and autonomous-agent lifecycle in a live authenticated multi-tenant staging deployment.
10. Require backup/restore, rollback, security and privacy acceptance evidence before production approval.

## Release decision

**PRODUCTION: NO-GO.** No deployable full-stack application, authenticated live runtime, production build, complete API integration, or autonomous-agent/Telegram lifecycle is certified by this checkpoint. The latest governance success and earlier frontend CI success are limited to their respective workflow scopes.
