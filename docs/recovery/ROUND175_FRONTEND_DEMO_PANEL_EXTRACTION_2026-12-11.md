# Round175 — Frontend demo-data panel extraction (11 December 2026)

## Disposition

**Implemented and offline-contract-tested in the isolated candidate; live acceptance and canonical source integration remain outstanding.**

## Change

Extracted the MAC demo-data lifecycle panel from `src/App.tsx` into `src/components/DemoDataPanel.tsx`. The component retains its existing parent callback contract and API paths for:
- refreshing tenant demo-data state and totals;
- generating a synthetic batch behind the existing enabled/busy gates;
- showing and hiding one-time synthetic account credentials;
- confirming and deleting a selected demo batch;
- reporting deletion totals and retained cleanup audit status.

The demo-data contract tests now inspect the extracted component. No new dependency was introduced.

## Verification

- `npm run test:offline`: **262 passed, 0 failed, 0 skipped**.
- Candidate `.mjs` syntax checks: passed.
- Full TypeScript/Vite build: blocked at `TS2688`, missing `vite/client` definitions.
- Runtime preflight: **0/15 passed; 15 blocked** because project dependencies/lockfile, runtime tools and registry access are unavailable.

## Acceptance outstanding

The component extraction does not prove live MAC operation. Disposable MongoDB/API tests must still verify seed/hide/show/enable/disable/cleanup lifecycle, tenant isolation, non-demo preservation, legal-hold blocking, evidence cleanup, audit intent/completion and crash/retry behavior. Browser and accessibility acceptance also remain outstanding.

## Artifact

`AMMB_Round175_Demo_Panel_Modularization_Patch_2026-12-11.zip`

SHA-256: `541860fc0f20381fcec8d738c3468e110e899b71b09114bf82596261caba2089`

The archive contains the source diff, manifest and verification notes.

**Boundary:** isolated candidate only; no application source is integrated into canonical `main`. Production remains **NO-GO**.