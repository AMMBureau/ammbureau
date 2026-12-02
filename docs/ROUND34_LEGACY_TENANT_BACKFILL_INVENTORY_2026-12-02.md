# AMMB Round 34 — Legacy Tenant Backfill Inventory Coverage

**Date:** 2 December 2026  
**Scope:** Isolated recovery candidate derived from Round33. No application source was merged into canonical `main`.

## Finding

The tenant-isolation plugin is installed on the AuthToken, ErasurePlan, ErasureReceipt and ErasureLegalHold models, but the startup legacy-tenant backfill inventory omitted their MongoDB collections. Existing documents in those collections without `tenantId` would therefore not be counted by the startup migration guard and would remain inaccessible through tenant-scoped model queries.

## Remediation

Added the missing collection names to `migrateLegacyRecords()`:

- `authtokens`
- `erasureplans`
- `erasurereceipts`
- `erasurelegalholds`

Extended the tenant-boundary contract suite to ensure these collections remain represented in the explicit legacy backfill inventory.

The existing migration remains fail-closed: it refuses to proceed when unassigned legacy records exist unless an operator explicitly enables `ALLOW_LEGACY_TENANT_BACKFILL=true` after backup and ownership validation. This patch does not execute a database migration or automatically assign records.

## Verification

- Full offline suite: **272 passed, 0 failed, 0 skipped**.
- Full offline suite after applying the patch to a clean extraction: **272 passed, 0 failed, 0 skipped**.
- Tenant-boundary contract tests: **5 passed, 0 failed**.
- JavaScript syntax checks: passed.
- Runtime preflight: **0/15 passed; 15 blocked** (missing project dependencies and lockfile, npm registry DNS `ECONNREFUSED`, and unavailable Docker/Podman/MongoDB/ClamAV tools).
- Build: blocked by `TS2688: Cannot find type definition file for 'vite/client'`.

## Remaining limitations

- No live MongoDB was available to inspect actual unscoped document counts in these collections.
- No legacy backfill was run; ownership validation, backup and explicit operator approval remain mandatory.
- Cross-tenant and chapter-scope runtime negative tests remain unavailable until the app can run against a disposable database.
- Source archive provenance conflicts remain unresolved; recovered application source stays isolated from canonical `main`.

**Release decision: NO-GO.** This is a candidate-only source patch. Canonical `main` remains documentation-only with no recovered application source merged.
