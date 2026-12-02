# AMMB Round 24 — Demo Data Visibility and MAC Controls

**Date:** 2 December 2026  
**Base:** Round23 isolated recovery candidate. This is a candidate-only source patch; it is not yet imported into canonical GitHub application source.

## Finding

The existing MAC could seed, count and delete synthetic demo batches, but had no persisted visibility switch. The tenant isolation plugin enforced tenant ownership but did not exclude `isDemoData=true` records from ordinary tenant queries. Synthetic profiles and other records could therefore appear in ordinary tenant discovery/listing workflows even when the operator intended the dataset to be hidden.

## Remediation

1. Added `Tenant.demoDataVisible`, default `false`.
2. Added a shared `demoDataQueryFilter` policy and applied it to tenant-owned Mongoose query operations and aggregation pipelines alongside tenant isolation.
3. Ordinary tenant queries now exclude demo records by default. MAC can explicitly show or hide synthetic records for the tenant.
4. Demo-account sessions are confined to their own `demoBatchId`, even when the tenant enables visibility for ordinary users.
5. Login and session authentication explicitly resolve demo accounts without weakening the tenant boundary.
6. MAC inventory, seed and deletion routes use a server-side, role-checked opt-in to include demo records. No client-supplied flag can enable this bypass.
7. Added `PATCH /api/platform/demo-data/visibility`; it requires tenant Master Admin or Platform Admin, step-up authentication, strict boolean validation and an audit event.
8. Updated the MAC panel with explicit show/hide controls and status text. Batch deletion remains separately confirmed and scoped.

## Verification

- Full offline suite: **256 passed, 0 failed, 0 skipped**.
- New demo-visibility policy tests: **10 passed** within the full suite.
- Existing tenant isolation, authorization, demo-data safety and route inventory tests pass after their contracts were updated for the additional middleware and endpoint.
- JavaScript syntax checks: **exit 0**.
- TypeScript/Vite build: blocked before project compilation by missing `vite/client` type definitions (`TS2688`).
- Runtime preflight: **0/15 passed, 15 blocked**; npm registry DNS is unavailable and there is no dependency lockfile or offline package cache.
- No live MongoDB/API/browser test could be run: dependencies and database/container runtimes remain unavailable.

## Behaviour matrix

| Request context | Demo data behaviour |
|---|---|
| Ordinary account; tenant visibility off (default) | Demo records excluded |
| Ordinary account; tenant visibility on | Tenant demo records visible |
| Demo account | Only its own demo batch is query-visible |
| Explicit MAC inventory/seed/delete scope | All demo batches in the active tenant are visible to the operation |
| Any context | Tenant isolation remains enforced |

## Safety and remaining checks

- The visibility toggle does not seed or delete data; those remain separate, privileged operations.
- Turning visibility off hides records from ordinary tenant queries but does not delete them.
- Turning visibility on deliberately makes synthetic records visible to ordinary tenant users in that tenant; MAC confirms this action.
- Run live integration tests with at least two tenants, two demo batches and ordinary/demo/admin accounts before production. Verify discovery, introductions, chapter/event lists, account login, session refresh, all CRUD paths, aggregation, notifications and cleanup.
- Validate Mongoose middleware behaviour against the installed project version once dependencies are restored; the present tests include policy unit tests and source-contract checks, not database-backed integration.

**Release status: NO-GO.** Candidate-only remediation; no claim of live runtime or production verification.
