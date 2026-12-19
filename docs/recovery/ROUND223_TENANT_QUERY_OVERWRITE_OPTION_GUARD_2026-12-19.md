# Round223 — reject overwrite options in tenant query middleware

Date: 2026-12-19

## Change merged

PR [#153](https://github.com/AMMBureau/ammbureau/pull/153) was squash-merged into canonical `main`.

- Merge commit: `b703ee2840397cb6d008595381522d025d6b6496`
- Source: `server/tenantContext.ts`
- Regression coverage: `scripts/tenant-query-safety-tests.mjs`

The tenant query middleware now rejects a query configured with `overwrite: true` before it processes the filter or update. This is an additional fail-closed guard alongside the existing rejection of replacement-style update documents and the explicit disabling of `replaceOne` and `findOneAndReplace`.

The regression contract asserts that the middleware checks the overwrite option and returns the tenant-owned collection denial.

## Verification

Both PR-head GitHub Actions checks passed:

- Tenant query safety — passed. The workflow runs the dependency-free tenant safety and model-registration test suites.
- Recovery documentation invariants — passed.

The PR-head checks are source-level contract verification. They do not prove live Mongoose behavior against a MongoDB replica set or full authenticated application runtime.

## Tenant model registration inventory

A separate source inspection of all 26 model files found:
- 25 tenant-owned model files register `tenantIsolationPlugin`.
- The global `Tenant` registry intentionally does not register that plugin.

This is a static registration inventory, not runtime proof that every database access path is scoped.

## Remaining release gates

The full recovered product frontend/backend remains unintegrated into canonical `main`. Reproducible dependency installation and full application build, complete source reconciliation, live Mongoose/MongoDB replica-set tests, authenticated browser E2E, audit/outbox integrity, MAC vault/provider/release lifecycle and autonomous-agent lifecycle remain outstanding. Production remains **NO-GO**.
