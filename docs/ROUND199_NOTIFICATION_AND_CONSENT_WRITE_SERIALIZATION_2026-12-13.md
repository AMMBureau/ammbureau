# Round199 — Notification and consent write serialization

Date: 2026-12-13

## Reconciled frontend behavior

The recovered Round197 frontend branch had reintroduced race-prone notification and consent handlers compared with the separately supplied Round190–Round194 candidate patches. This increment ports the missing safety behavior into the Round195–Round198 Notifications workspace candidate without blindly replacing the newer application source.

- Added synchronous `useRef` locks for individual notification reads, bulk reads and manual inbox refresh; all three operations share one lock and release it in `finally`.
- Made individual read idempotent in frontend state: unread count decreases only when the target was unread, and an existing read timestamp is preserved.
- Added busy-state UI feedback and disabled inbox controls while a read/refresh action is in flight.
- Added a synchronous preference-write lock so rapid toggles cannot issue overlapping writes based on stale preference state.
- Added independent per-purpose consent locks, pending labels, and disabled consent controls.
- Updated the Round195 workspace regression assertions to test the stronger synchronous-lock implementation rather than the former React-state-only guard.

## Verification

- Focused serialization regression tests: **5 passed, 0 failed**.
- Full offline contract suite: **264 passed, 0 failed, 0 skipped**.
- TSX transpilation diagnostics: **0**.
- Build remains blocked before application compilation by `TS2688: Cannot find type definition file for vite/client` (exit 2).
- Browser E2E, live API/database, accessibility runtime, and deployment were not run.

## Provenance and release status

This is a cumulative candidate patch on top of Round23 + Round195 + Round196 + Round197 + Round198. It reconciles selected Round190–Round194 behaviors into that newer Notifications workspace. It is not canonical `main` integration, and does not resolve the missing Round24–Round30 source lineage. Production remains **NO-GO**.
