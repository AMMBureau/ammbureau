# Round 192 — Frontend notification inbox operation serialization

Date: 2026-12-12
Scope: isolated AMMB Round23 recovery candidate; not canonical main.

## Change
- Added one shared in-flight guard for individual "mark read" and bulk "mark all read" operations.
- Prevented individual and bulk operations from racing and overwriting unread-count/inbox state.
- Disabled both action types while either operation is pending.
- Released the busy state in finally paths so failed requests do not permanently lock the inbox.

## Verification
- Focused tests: 3 passed, 0 failed.
- Full declared offline suite: 264 passed, 0 failed, 0 skipped.
- npm run build: blocked before project compilation by TS2688, missing vite/client type definitions.
- Browser E2E and live API/database verification were not run.

## SHA-256
- src/App.tsx: 3602f46f1d53635ea0263d9d3300796ba0e1b669212345077bdeda3869365af6
- package.json: fc3f31ee8a2e80c2877ee69c7cda6613e822783f9fd97259402b7f83bf17a7e2
- scripts/frontend-notification-inbox-serialization-tests.mjs: fe9200b49199abca3a00ee69c7cda6613e822783f9fd97259402b7f83bf17e54120

## Release status
Candidate-only. No canonical main integration or deployment. Production remains NO-GO pending source recovery/integration, dependency restoration, reproducible build, runtime/security/acceptance verification.
