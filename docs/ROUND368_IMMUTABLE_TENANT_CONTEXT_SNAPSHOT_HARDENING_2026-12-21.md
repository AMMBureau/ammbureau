# Round368 — immutable tenant context snapshot hardening

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Base:** `main` after PR #368  
**Release decision:** **PRODUCTION NO-GO**

## 1. Implementation delivered

PR [#368](https://github.com/AMMBureau/ammbureau/pull/368) merged at `ed8ae4b5edb7b6e5d12f072201a7ec2bfec45aa4`.

Files:
- `server/tenantScope.mjs`
- `server/tenantScope.d.mts`
- `server/tenantContext.ts`
- `scripts/tenant-scope-tests.mjs`
- `.github/workflows/tenant-query-safety.yml`
- `.github/workflows/recovery-governance.yml`

The new `normalizeTenantScope` helper:
- Requires a plain object with explicit own data properties.
- Requires non-empty string `tenantId` and `tenantSlug`.
- Allows only the optional `demoBatchId` field.
- Rejects inherited properties, getters/setters, class instances, arrays, unknown keys and malformed demo batch identifiers.
- Copies validated values into a frozen snapshot.

`runWithTenant` now validates the callback and stores the immutable normalized snapshot in AsyncLocalStorage. This prevents caller mutation of the original object from changing the active tenant context.

## 2. Verification

Exact PR-head checks passed:
- Tenant query safety: https://github.com/AMMBureau/ammbureau/actions/runs/50787012964
- Recovery governance: https://github.com/AMMBureau/ammbureau/actions/runs/50787012476

Post-merge:
- Tenant query safety passed: https://github.com/AMMBureau/ammbureau/actions/runs/50787158793
- Recovery governance passed: https://github.com/AMMBureau/ammbureau/actions/runs/50787158794.
- Documentation-only PR #369 post-merge recovery governance passed: https://github.com/AMMBureau/ammbureau/actions/runs/50787433491.

## 3. Scope boundary

This hardens the tenant context data shape and prevents mutable-reference drift. It does **not** authenticate the caller, establish tenant authorization, or prove that the supplied tenant identity was derived from verified credentials. Production middleware must derive tenant identity from a verified server-side session/token and enforce tenant membership before calling `runWithTenant`.

The helper's unit tests and CI do not replace full Mongoose middleware integration tests, cross-tenant database tests or a live authenticated multi-tenant runtime.

## 4. Release status

The wider project still has no verified complete authenticated API bootstrap or live database-backed application. All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**. Production remains **NO-GO**.
