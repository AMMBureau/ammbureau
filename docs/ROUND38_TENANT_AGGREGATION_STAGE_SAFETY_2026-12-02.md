# AMMB Round 38 — Tenant Aggregation Stage Safety

**Date:** 2 December 2026  
**Scope:** Isolated recovery candidate after Round37. No application source was merged into canonical main.

## Finding
The tenant-isolation plugin prepends a tenant-and-demo-visibility $match stage to every aggregation pipeline. MongoDB stages including $geoNear, Atlas $search/$vectorSearch, $documents, and change-stream/global-introspection stages either require first-stage placement or do not represent ordinary tenant-scoped collection reads. Allowing them would produce invalid pipelines or create pressure for callers to bypass the tenant plugin.

## Remediation
Expanded hasUnsafeTenantAggregation() to reject these unsupported stages, including when nested in $facet pipelines:
- First-stage-only or collectionless: $geoNear, $search, $vectorSearch, $documents, $changeStream.
- Global/server introspection: $currentOp, $collStats, $indexStats, $planCacheStats, $listLocalSessions, $listSessions.

Added regression coverage for every stage at the top level and nested in $facet. Existing cross-collection and write-stage prohibitions remain. This is fail-closed behavior; tenant-aware geospatial/search aggregation requires a separate design.

## Verification
- Focused tenant-boundary + aggregation safety tests: **14 passed, 0 failed**.
- Full offline suite: **276 passed, 0 failed, 0 skipped**.
- Clean Round37 extraction retest: **276 passed, 0 failed, 0 skipped**.
- Runtime preflight: **0/15 passed; 15 blocked** (missing dependencies and lockfile, unavailable Docker/Podman/MongoDB/ClamAV, npm registry DNS ECONNREFUSED).
- Build blocked by TS2688: Cannot find type definition file for vite/client.

## Limitations and release decision
Static/offline tests do not prove live MongoDB behavior or tenant isolation. Cross-tenant/chapter live negative tests, runtime startup, browser E2E and source archive provenance reconciliation remain open. Recovered application source remains isolated from canonical main.

**Release decision: NO-GO.** Candidate-only fail-closed aggregation safety improvement; no production approval.