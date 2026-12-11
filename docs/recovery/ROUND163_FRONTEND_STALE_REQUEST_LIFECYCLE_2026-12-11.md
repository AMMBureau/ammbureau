# Round163 — Frontend stale-request lifecycle hardening

Date: 2026-12-11

## Scope

Continued the isolated recovered AMMB frontend candidate. This iteration addresses request lifecycle correctness when users switch workspaces or authenticated accounts while API calls are in flight.

## Changes

1. Workspace data loading accepts an optional `AbortSignal` and passes it to each request in that page's load sequence.
2. The page/account effect creates an `AbortController` and aborts outstanding work during cleanup, preventing stale page responses from racing with the current workspace.
3. Expected cancellation errors are suppressed from user-facing error banners; real request failures continue to be reported.
4. Candidate README and module matrix record the lifecycle behavior and validation boundary.

## Validation

- Focused frontend shell contracts: 9 passed, 0 failed.
- Production build attempted and blocked before Vite bundling: TypeScript reports `TS2688: Cannot find type definition file for 'vite/client'`.
- Browser E2E, actual browser rendering, live API integration and full accessibility verification remain pending.
- This candidate does not include the complete backend/offline test suite; no full-stack test claim is made.

## Release and integration status

This is an isolated candidate archive, not an application-source commit to canonical `main`. The recovered source lineage remains incomplete, and the frontend cannot be declared production-ready until dependencies/build, browser E2E, API/database runtime, tenant isolation and security gates pass. Production remains NO-GO.
