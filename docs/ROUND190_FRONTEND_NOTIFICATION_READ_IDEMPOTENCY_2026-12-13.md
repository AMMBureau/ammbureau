# Round190 — notification read-state idempotency

Date: 13 December 2026

## Change
Fixed a frontend notification-inbox state bug: repeating a mark-as-read action previously decremented the unread counter even when the notification was already read. The handler now checks the current inbox state before decrementing, preserves the original read timestamp, updates only the targeted notification, and retains API error feedback.

## Verification
- Focused notification read-state tests: **3 passed, 0 failed**.
- Declared `npm run test:offline`: **259 passed, 0 failed, 0 skipped**.
- `npm run build`: blocked before compilation by missing `vite/client` type definitions (`TS2688`).
- Browser E2E, live API/database and assistive-technology runtime checks: not run.

## SHA-256
- `src/App.tsx`: `250aec9be9b92c0fb5aaa365268f16421eb6e586ea6e050bd7c5105ba934075c`
- `package.json`: `28cc3618b006597cf8db07e791e3b30ba33ba1fa2c8f7e7eb5dbfaa86dbacdbb`
- `scripts/frontend-notification-read-idempotency-tests.mjs`: `18cbc54b799e205a78bb238ede9dc732f2c4b70445951ad516add063a3584803`
- Offline test log: `2df05ac409124deb0c6d6450afb034f0f05b18dc2b1229780dbad82c90330644`
- Patch ZIP: `c9da77e7eb656b27f7dd14d242fc28d06d44ee23306ecb8adc389d606374e8a6`

## Integration boundary
This is a Round23-derived isolated recovery candidate patch, not integrated into canonical `main`. Missing Round24–Round30 source lineage remains unresolved. Production remains **NO-GO**.
