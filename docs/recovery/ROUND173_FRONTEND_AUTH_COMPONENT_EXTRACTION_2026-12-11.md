# Round173 — Frontend authentication component extraction (11 December 2026)

## Disposition

**Candidate implementation completed; canonical source integration remains blocked.** This round continues the Round170 isolated candidate and does not alter application source on `main`.

## Change

Extracted the authentication and first-login MFA enrollment UI from the monolithic `src/App.tsx` into `src/components/AuthScreen.tsx`. The extracted component preserves its existing callback contract, tenant selection, registration, email verification, password recovery, moderation appeal, MFA setup and recovery-code flows. The Round172 local clipboard actions for the authenticator secret and URI remain in the extracted component.

The MFA and moderation UI contract tests now inspect the extracted component. No new runtime dependency was introduced.

## Verification

- `npm run test:offline`: **261 passed, 0 failed, 0 skipped**.
- `node --check` across all candidate `.mjs` files: passed.
- `npm run build`: blocked at `TS2688`, missing `vite/client` type definitions.
- `npm run runtime:preflight`: **0/15 passed; 15 blocked**. Project-local dependencies and lockfile are absent; Docker/Podman/MongoDB/ClamAV tools are unavailable; npm registry DNS returned `ECONNREFUSED`.

## Acceptance still outstanding

- Browser rendering, responsive layout, keyboard and screen-reader acceptance.
- Full TypeScript/Vite build and reproducible dependency installation.
- Live API/MongoDB/MFA verification, including authenticator QR rendering (not implemented in this round).
- Remaining frontend decomposition and localization/accessibility acceptance.
- Canonical source lineage reconciliation, reviewed application-source integration, tenant-isolation runtime tests and deployment acceptance.

## Safety and release decision

This is a source refactor in an isolated Round170-derived candidate. Offline contract tests do not establish browser or runtime behavior. No application source was merged to `main`; no production deployment was attempted. **Production remains NO-GO.**

## Reproduction artifact

Candidate patch archive: `AMMB_Round173_Frontend_Auth_Modularization_Patch_2026-12-11.zip`

SHA-256: `492b1e463c6a9a183987615bab77b1ef0ec25f270103aa9ab9b39615f1ef9a0d`

The archive contains the source diff, extracted component snapshot and reproduction/verification notes.