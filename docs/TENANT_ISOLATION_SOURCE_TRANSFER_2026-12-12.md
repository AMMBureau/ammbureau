# Tenant isolation source transfer — 2026-12-12

## Transfer inventory

This branch carries the Round23 tenant-scope middleware and its complete model registration set.

- `server/tenantContext.ts`: AsyncLocalStorage tenant scope; query, save, insertMany and aggregation middleware; prohibited bulkWrite and estimatedDocumentCount behavior; tenant ownership update guard.
- `server/tenantQuerySafety.mjs` and `.d.mts`: fail-closed aggregation and update mutation checks.
- `server/models/*.ts`: 25 tenant-owned models register `tenantIsolationPlugin`.
- `server/models/Tenant.ts`: global tenant registry intentionally does not install tenant-owned middleware.
- `scripts/tenant-query-safety-tests.mjs`: nine helper regression tests.
- `scripts/tenant-model-registration-tests.mjs`: verifies each tenant-owned model imports and applies the plugin and that the global Tenant registry does not.

## Defect corrected during transfer

`server/models/NikahChecklist.ts` imported the plugin but invoked it on `NikahChecklistSchema`, an undefined identifier. The actual schema variable is `ChecklistSchema`. The call now targets the defined schema. The registration test covers this defect and future missing registrations.

## Evidence

- Local Round23 offline suite: **267 passed, 0 failed, 0 skipped**.
- GitHub Actions run `48961960213`: tenant query and model registration workflow successful.
- GitHub Actions run `48961960219`: repository recovery governance checks successful.
- Latest branch commit after workflow path correction: `0413d74dcab99985129b462dbeac0c4ddd3778b8`.

## Remaining integration and release gates

This transfer is not the whole application. It does not include the full API bootstrap, every API route, frontend, dependency manifests/lockfile, or database runtime. The plugin's schema-level registration is source evidence; live tenant-boundary tests still need a disposable MongoDB instance. Review all model query usage for operations outside the middleware contract, verify tenant context is established for every authenticated request and background worker, and run authorization and cross-tenant negative tests in the live runtime.

**Status: source transferred to draft PR #87; not merged; not production verified.**
