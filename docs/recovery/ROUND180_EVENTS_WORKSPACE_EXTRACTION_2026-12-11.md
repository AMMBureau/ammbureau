# Round180 — Community Events workspace extraction (11 December 2026)

## Candidate implementation

Extracted the Community Events page from the monolithic `src/App.tsx` into `src/components/EventsWorkspace.tsx`.

The extraction preserves:
- event listing and display;
- publishing form for admin, master_admin, chapter_admin and event_organizer roles;
- authenticated event-registration API calls;
- existing parent-owned form state and event-creation callback.

Accessibility improvements:
- explicit page heading association;
- decorative icons hidden from assistive technology;
- empty directory exposed as a status;
- global action feedback exposed as a polite, atomic live region.

Added four regression contracts to `scripts/events-workspace-extraction-tests.mjs` and included them in `npm run test:offline`.

## Verification

- `npm run test:offline`: **271 passed, 0 failed, 0 skipped**.
- `node --check` across all candidate `.mjs` files: passed.
- Global TypeScript `transpileModule` syntax pass across 12 `.ts`/`.tsx` source files: **0 syntax diagnostics**. This is a syntax transpilation check, not a full typecheck.
- Full TypeScript/Vite build: blocked at `TS2688`, missing `vite/client` type definitions.
- Runtime preflight: **0/15 passed; 15 blocked**. Project-local dependencies and lockfile are absent; Docker/Podman/MongoDB/ClamAV tools are unavailable; npm registry DNS returns `ECONNREFUSED`.

## Artifact

`AMMB_Round180_Events_Workspace_Extraction_Overlay_2026-12-11.zip`

SHA-256: `ab13542c8e5cc504adf785077b9332121b5459e68b9aea8db1243c1f3c4241fe`

The ZIP CRC check passed. It is a file overlay for the Round179-derived candidate, not a canonical-main integration patch.

## Integration and release boundary

This PR is documentation-only. Application source remains isolated because canonical `main` still lacks the recovered application source tree and the exact source lineage remains incomplete. Browser acceptance, live MongoDB/API tenant-isolation tests, reproducible dependency installation and deployment acceptance remain outstanding. Production remains **NO-GO**.