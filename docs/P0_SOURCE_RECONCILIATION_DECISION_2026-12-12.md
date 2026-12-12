# AMMB P0 source reconciliation decision record — 2026-12-12

## Executive decision

**Do not overlay either recovery snapshot onto the other. Do not merge the frontend bootstrap PR as if it were the recovered product.** Round23 is the current UI/product baseline; Iteration16 is a security/backend supplement. Their shared files have material divergence and require targeted, reviewed reconciliation.

## Reproduced inventory

A filesystem comparison of the two available recovery workspaces produced:

| Measure | Result |
|---|---:|
| Round23 files | 238 |
| Iteration16 files | 163 |
| Shared paths | 114 |
| Shared paths with different contents | 66 |
| Round23-only paths | 124 |
| Iteration16-only paths | 49 |

The two snapshots are not interchangeable. Key conflicting paths include `package.json`, `compose.yml`, `nginx.conf`, `server/index.ts`, `server/authorization.ts`, `server/tenantContext.ts`, `server/security.mjs`, `src/App.tsx`, `src/lib/api.ts`, and multiple security/tenant tests.

Iteration16-only server modules include:
- `server/memberPrivacy.mjs` and `server/memberPrivacy.d.mts`
- `server/tenantAggregationGuard.mjs` and `server/tenantAggregationGuard.d.mts`

These are candidate security/privacy additions, not proof that they are compatible with Round23. Their callers, exports, middleware ordering, model semantics, tests, and build/runtime packaging must be reconciled before integration.

## Frontend baseline

Round23 contains the existing application frontend:
- `src/App.tsx` (105,165 bytes in this workspace)
- `src/main.tsx`
- `src/styles.css` and `src/styles/tokens.css`
- `src/lib/api.ts`, `src/lib/tenant.ts`, and API path-safety helpers
- shared UI components under `src/components/`

The separate PR #85 workspace shell is not a replacement for this application. The actual Round23 frontend has not yet been transferred into the canonical repository. Do not describe the shell as the complete frontend.

## Offline verification reproduced

Command: `npm run test:offline` in the Round23 workspace.

Result on 2026-12-12:
- **251 passed**
- **0 failed**
- **0 skipped**
- duration approximately 3.4 seconds

These are offline contract/unit tests. They do not prove dependency installation, TypeScript/Vite production build, API startup, database connectivity, browser E2E, or live HTTP/security behavior.

## Reconciliation rules

1. Preserve Round23 member-facing UI and workflows as the baseline unless a concrete defect requires change.
2. Review Iteration16-only security/privacy modules as targeted candidate imports; integrate only with explicit compatibility tests.
3. For each of the 66 divergent shared files, classify the change as: retain Round23, port a specific Iteration16 security fix, or rewrite/reconcile. Record rationale and tests. Never resolve by blindly choosing the newer-looking snapshot.
4. Keep tenant identity and authorization server-derived. UI role selectors remain previews only.
5. Preserve fail-closed authorization, tenant isolation, session revocation, step-up checks, privacy controls, audit trails, and MAC-controlled synthetic-data cleanup.
6. Do not introduce mock data, fake API success, simulated matching/chat, or client-side authorization as production functionality.
7. Adopt shadcn/ui and TanStack incrementally after package/lockfile and style compatibility are established; do not add dependencies until registry/install access is available and a lockfile can be generated and reviewed.

## Delivery gates / status

| Gate | Status |
|---|---|
| Snapshot inventory and conflict identification | **Reproduced** |
| Round23 offline contract suite | **251/251 passing** |
| File-by-file reconciliation of 66 divergent paths | **Not complete** |
| Iteration16 security module integration | **Not complete** |
| Complete Round23 frontend committed to canonical repo | **Not complete** |
| Dependency lockfile + clean install | **Blocked / not verified** |
| Frontend and backend production build | **Not verified** |
| API + disposable MongoDB runtime | **Not verified** |
| Live HTTP security + browser E2E | **Not verified** |
| Privacy erasure + backup propagation runtime | **Not verified** |
| Production release | **NO-GO** |

## Immediate next execution sequence

- P0: build a path-level reconciliation ledger for all 66 divergent files and all 49 Iteration16-only files; trace imports/callers for the privacy and aggregation guard modules.
- P0: transfer the recovered Round23 frontend and required build/config files into a dedicated recovery PR without dropping existing canonical repository content.
- P0: reconcile backend/security modules and tests in small, isolated commits.
- P1: establish a reproducible package manifest/lockfile and CI install/build before UI library adoption.
- P1–P5: implement the member journey, safety/admin, ecosystem, then real-time workflows in the order defined by the acceleration plan.

## Provenance and limits

This record describes local recovery workspaces available to the engineering session on 2026-12-12. It does not claim those files are already present on GitHub. The environment could not resolve `github.com` from the local shell during this run; repository changes are therefore made only through the connected GitHub integration, and local bulk source transfer remains a separate delivery constraint. No production deployment or live service was performed.
