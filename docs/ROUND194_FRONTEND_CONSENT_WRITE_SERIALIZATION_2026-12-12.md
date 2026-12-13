# Round 194 — Frontend consent-write serialization

Date: 2026-12-12
Scope: isolated AMMB Round23 recovery candidate; not canonical main.

## Change
- Added independent in-flight state per consent purpose (marketing communications and product analytics).
- Prevented duplicate rapid submissions for the same consent purpose while allowing unrelated purposes to be updated independently.
- Disabled the relevant control while its write is pending and exposed a "Saving…" state.
- Added aria-pressed to communicate the granted state programmatically.
- Preserved server-authoritative consent response, error feedback, and finally-based busy-state cleanup.

## Verification
- Focused tests: 3 passed, 0 failed.
- Full declared offline suite: 270 passed, 0 failed, 0 skipped.
- npm run build: blocked before compilation by TS2688, missing vite/client type definitions.
- Browser E2E, live API/database and assistive-technology runtime checks were not run.

## SHA-256
- src/App.tsx: c903f304660ab36ff14ae4acb026277536356718e49eea98275c7e62d86b390a
- package.json: 8bf5e29b6e98c2efaa82a247172973d2ed7e2631793cff19839f3bb3c739b22a
- scripts/frontend-consent-write-serialization-tests.mjs: 0781faa5e9bf5c8d1050573e12d364cd2550ff08c8612fada63cedd138a2cdeb
- offline test log: 58a2aa5c1a22a70a22cdd6e646b24a15f5061c5038c9dac28a5f808ab036c148
- patch ZIP: 18fc8b07a7fb20d247ced024cde1ffcc1b7ee54f0f1b559c22a7683e95aba61f

## Release status
Candidate-only. No canonical main integration or deployment. Production remains NO-GO pending source recovery/integration, dependency restoration, reproducible build, runtime/security/acceptance verification.
