# Round 191 — Frontend notification preference write serialization

Date: 2026-12-12
Scope: isolated AMMB Round23 recovery candidate; not canonical `main`.

## Change
- Added a single in-flight state for notification preference updates.
- Prevented a second preference write from starting while the first is pending.
- Disabled all preference controls during the pending write so rapid clicks cannot submit stale full-preference snapshots out of order.
- Preserved server-authoritative response state and existing error feedback; busy state is always cleared in `finally`.

## Verification
- Focused contract tests: 2 passed, 0 failed.
- Full declared offline suite: 261 passed, 0 failed, 0 skipped.
- `npm run build`: blocked before project compilation by missing `vite/client` type definitions (`TS2688`).
- Browser E2E, live API/database, and assistive-technology runtime checks were not run.

## Integrity
- `src/App.tsx`: `f26d5974d2a7be4ba22ec20b64e4cc1c9965eab20b258cd9cb85a8418ee806a2`
- `package.json`: `b36745ef74dc926b3983b02948d1d627a983cb4be71ad979c1001032eac912df`
- `scripts/frontend-notification-preference-serialization-tests.mjs`: `4a86f79e61e08c9b757cc7da6a8f67b09a2b80ac2a92d0f66d2f326e235de7f9`

## Release status
Candidate-only patch. No canonical source integration or deployment occurred. Production remains NO-GO pending source lineage/recovery, dependency restoration, reproducible build, runtime/security/acceptance verification, and controlled integration.
