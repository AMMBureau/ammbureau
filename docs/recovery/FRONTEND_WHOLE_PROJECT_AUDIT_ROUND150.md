# AMMB Whole-Frontend Implementation — Round150

## Scope delivered

Round150 continues the isolated Round20-derived candidate after Round149. It extracts the MAC demo-data management panel from `src/App.tsx` into `src/components/DemoDataPanel.tsx` and keeps the same component mounted in both tenant Master Admin Console and Platform Admin surfaces.

The extraction preserves the existing API contract and safeguards:
- Fetches tenant/platform demo-data inventory from `/platform/demo-data`.
- Seeds synthetic data only when demo data is enabled and no existing batch is present.
- Shows one-time temporary credentials and provides an explicit hide control.
- Requires explicit browser confirmation before deleting a selected batch.
- Displays batch counts and aggregate synthetic totals.
- Retains existing server-side production confirmation, role authorization, tenant scoping, batch-limited cleanup, token cleanup and audit retention contracts.

The app shell imports the dedicated component; both existing placements remain intact. The demo-data safety test now reads the extracted component, and the frontend contract suite verifies extraction and critical controls.

## Verification

- `npm run test:offline`: **279 passed, 0 failed, 0 skipped**.
- Focused demo-data and frontend contract checks: **30 passed, 0 failed**.
- Source parser contract included in focused checks passed.
- This is source-level/offline contract evidence only; it is not browser, live API, database, or production verification.

## Remaining frontend work

The complete frontend is **not finished**. `src/App.tsx` still contains substantial feature-page rendering and state orchestration. Further decomposition is required for moderation, member profile/privacy, discovery, introductions/Wali, verification, chapters/events, services, tenant administration, platform administration, audit and analytics. Each feature needs typed request/response models, explicit loading/empty/error/retry/validation states, role/tenant-aware workflow tests, and browser-level verification.

## Build and release blockers

The previous Round149 build attempt failed before application compilation because `vite/client` type definitions were unavailable; dependencies and a package lockfile were not available in the recovery environment. This round did not resolve dependency installation, TypeScript/Vite build, browser E2E, live API, MongoDB, evidence malware scanning, deployment, restore testing, or route-by-route runtime authorization verification. Production remains **NO-GO**.

## Candidate integrity

Round150 remains an isolated recovery candidate. It has not been merged or pushed as application source to `main`. Do not treat this archive or its offline tests as a production release.
