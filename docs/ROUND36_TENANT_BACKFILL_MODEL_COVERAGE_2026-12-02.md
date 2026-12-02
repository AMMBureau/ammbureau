# AMMB Round 36 — Complete Tenant Backfill Model Coverage

**Date:** 2 December 2026  
**Scope:** Isolated recovery candidate derived from Round35. No application source was merged into canonical `main`.

## Finding

The tenant-boundary regression suite verified that all tenant-owned Mongoose models install the tenant-isolation plugin, but its legacy-backfill inventory assertion checked only four selected collections. This left future model additions vulnerable to omission from the startup legacy-tenant migration inventory without a test failure.

## Remediation

- Replaced the narrow four-collection coverage with a completeness assertion derived from every tenant-owned model file in `server/models` (excluding the global `Tenant` registry model).
- Added explicit Mongoose pluralization mappings for `NotificationOutbox` and `SavedSearch` in the test's expected collection names.
- The assertion now fails with the exact missing collection names whenever a tenant-owned model is added without corresponding legacy migration coverage.
- No production source behavior or database data was changed in this round; this is a test-coverage hardening change.

## Verification

- Full offline suite: **274 passed, 0 failed, 0 skipped**.
- Full offline suite after applying the patch to a clean Round35 extraction: **274 passed, 0 failed, 0 skipped**.
- Tenant-boundary focused suite: **7 passed, 0 failed**.
- Runtime preflight: **0/15 passed; 15 blocked** (project dependencies and lockfile unavailable, npm registry DNS `ECONNREFUSED`, Docker/Podman/MongoDB/ClamAV unavailable).
- Build: blocked by `TS2688: Cannot find type definition file for 'vite/client'`.

## Remaining limitations

- This is a static contract assertion, not a live MongoDB inventory or migration test.
- Tenant/chapter cross-boundary runtime negative tests remain blocked until dependencies and a disposable MongoDB environment are available.
- Source archive provenance conflicts remain unresolved; recovered application source remains isolated from canonical `main`.

**Release decision: NO-GO.** Candidate-only test-hardening change; no production approval.
