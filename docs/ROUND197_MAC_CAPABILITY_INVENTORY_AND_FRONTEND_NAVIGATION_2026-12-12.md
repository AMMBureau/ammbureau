# Round197 — MAC capability inventory and frontend navigation

Date: 2026-12-12

## Implemented
- Replaced generic MAC cards and the vague API-coverage message with an explicit capability inventory.
- Added direct navigation from MAC to Chapters, Events, Verification and Audit workspaces.
- Identified tenant configuration and account/role management as available in the current MAC.
- Marked verification and audit runtime acceptance as pending.
- Marked environment secrets/Vercel synchronization as not implemented in this frontend. No browser-side secret handling was added.
- Marked privacy erasure as partial: governance/preview exists, but end-to-end deletion and backup propagation are not verified.

## Security
- No backend endpoint was invented and no missing integration is simulated.
- Deployment credentials must remain server-side and must never be exposed to browser code.
- New navigation uses the existing role-aware page guard; backend authorization remains authoritative.

## Verification
- Focused frontend access tests: 5 passed, 0 failed.
- Full offline contract suite: 257 passed, 0 failed, 0 skipped.
- TSX syntax diagnostics: 0.
- Build blocked before project compilation: TS2688, missing vite/client type definitions (exit 2).
- Browser E2E, live API/database, accessibility runtime and deployment not run.

## Recovery and release
This is a patch for the local Round23 + Round195 + Round196 recovery candidate. It does not establish canonical main integration. Earlier Round185–Round194 lineage remains unverified in this candidate. Production remains NO-GO pending canonical source recovery/integration, dependency restoration, reproducible build, runtime/security/acceptance verification and verified deployment.
