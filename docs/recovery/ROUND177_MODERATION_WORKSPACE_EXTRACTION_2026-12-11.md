# Round177 — Moderation workspace frontend extraction (11 December 2026)

## Change

Extracted the 12 KB `ModerationWorkspace` component from the monolithic `src/App.tsx` into `src/components/ModerationWorkspace.tsx`. The root app now imports the dedicated component and retains the same account/message callback contract.

Preserved moderation workflow behavior and safeguards:
- tenant context header on evidence downloads;
- step-up MFA before sensitive actions and restricted evidence downloads;
- evidence MIME/size validation and quarantine status handling;
- case triage, assignment, escalation, enforcement and appeals controls.

Updated the existing moderation UI contract test to inspect the extracted component, and added a focused extraction regression test to the offline suite.

## Verification

- `npm run test:offline`: **265 passed, 0 failed, 0 skipped**.
- `node --check` across all candidate `.mjs` files: passed.
- The full TypeScript/Vite build remains blocked by the known missing `vite/client` type definitions. This round did not claim a successful build.
- Runtime preflight remains at the last reproduced result of **0/15 passed, 15 blocked**.

## Artifact

`AMMB_Round177_Moderation_Workspace_Modularization_Patch_2026-12-11.zip`

SHA-256: `58813dd4dafa19a3b08fd4ce885347625c3f830bec131141d29c54cfbe5e37eb`

The ZIP CRC check passed. It contains the modified App, extracted component, package/test updates, manifest and checksums.

## Boundary

Candidate-only, based on the isolated Round170-derived candidate plus Rounds172–176. This PR is documentation-only; application source is not integrated into canonical `main`. Browser acceptance, live MongoDB/API tenant-isolation testing, full build/dependency restoration and deployment remain outstanding. Production remains **NO-GO**.