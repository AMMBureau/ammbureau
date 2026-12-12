# AMMB P0 source reconciliation decision record — 2026-12-12

## Executive decision

**Do not overlay either recovery snapshot onto the other. Do not merge the frontend bootstrap PR as if it were the recovered product.** Round23 remains the current UI/product baseline; Iteration16 is a security/backend supplement. Shared files require targeted, reviewed reconciliation.

## Reproduced inventory history

The initial inventory recorded 238 Round23 files, 163 Iteration16 files, 114 shared paths, 66 divergent shared paths, 124 Round23-only paths and 49 Iteration16-only paths.

After the local P0 discovery-privacy and tenant-aggregation changes, a fresh comparison on 2026-12-12 produced this current inventory (excluding the generated ledger itself):

| Measure | Current result |
|---|---:|
| Round23 files | 242 |
| Iteration16 files | 163 |
| Shared paths | 117 |
| Shared paths with different contents | 69 |
| Round23-only paths | 125 |
| Iteration16-only paths | 46 |

The counts differ from the initial inventory because the Round23 recovery snapshot changed. The current local file-by-file ledger is `docs/P0_FILE_RECONCILIATION_LEDGER_2026-12-12.md` in the recovery workspace; it is not yet transferred into this PR. Counts are structural, not a semantic decision about which version is correct.

Key conflict areas include `package.json`, `compose.yml`, `nginx.conf`, `server/index.ts`, `server/authorization.ts`, `server/tenantContext.ts`, `server/security.mjs`, `server/models/Member.ts`, `server/validation.ts`, `src/App.tsx`, and `src/lib/api.ts`.

## Frontend baseline

Round23 contains the existing application frontend:
- `src/App.tsx`, `src/main.tsx`
- `src/styles.css` and `src/styles/tokens.css`
- `src/lib/api.ts`, `src/lib/tenant.ts`, and API path-safety helpers
- shared UI components under `src/components/`

The separate PR #85 workspace shell is not a replacement for this application. The actual Round23 frontend has not yet been transferred into the canonical repository.

## Local P0 remediations and tests

The local Round23 recovery workspace now includes:
- per-field member discovery opt-in visibility, allowlist response projection, opt-in-gated discovery filters, audit logging and counselor-directory minimization;
- stricter tenant aggregation rejection for unscoped/search/positional stages and malformed pipeline input.

Latest local offline contract suite: **267 passed, 0 failed, 0 skipped**. Two additional tests verify that all 25 tenant-owned Mongoose models register the tenant-isolation plugin and that the global Tenant registry remains intentionally outside tenant-scoped middleware. Integration review also found and corrected a schema-variable defect in NikahChecklist.ts. The two latest tests cover direct/dotted tenant ownership mutation rejection, dotted `$setOnInsert`, mixed operator/replacement updates and safe caller-validated replacements. The tenant-query helper, Mongoose tenant middleware, all 25 tenant-owned model files, global Tenant registry, and focused tests have since been transferred to separate draft PR #87. The PR includes a Node 22 GitHub Actions workflow; run 48961960213 passed the tenant query and model-registration tests, and run 48961960219 passed repository recovery governance checks. PR #87 remains draft and is 34 commits ahead of main. It does not yet include the complete backend bootstrap or discovery/privacy route changes. The reusable discovery privacy projection, declarations and validation primitives have since been transferred to dependent draft PR #88, with five projection/filter tests and a passing Node 22 workflow (run 48962389744). Full API discovery routes, audit logging, counselor directory integration and frontend consent controls are still not transferred or integrated. No code from PR #87 is merged into `main`.

## Reconciliation rules

1. Preserve Round23 member-facing UI and workflows as the baseline unless a concrete defect requires change.
2. Review Iteration16-only security modules as targeted candidate imports; integrate only with compatibility tests.
3. Classify every divergent shared path as: retain Round23, port a specific Iteration16 security fix, or reconcile by rewrite. Record rationale and tests.
4. Keep tenant identity and authorization server-derived. UI role selectors remain previews only.
5. Preserve fail-closed authorization, tenant isolation, session revocation, step-up checks, privacy controls, audit trails, and MAC-controlled synthetic-data cleanup.
6. Do not introduce mock data, fake API success, simulated matching/chat, or client-side authorization as production functionality.
7. Do not add dependencies until registry/install access is available and a lockfile can be generated and reviewed.

## Delivery gates / status

| Gate | Status |
|---|---|
| Snapshot inventory and conflict identification | Reproduced; current count 69 divergent shared paths |
| Round23 offline contract suite | **267/267 passing locally** |
| File-by-file semantic disposition of all divergent paths | Not complete |
| Tenant query guard and tenant model registration source transfer | Draft PR #87; helper/middleware, all 25 tenant-owned model registrations, global Tenant model, tests and workflow transferred; full backend bootstrap/runtime integration outstanding |
| Discovery privacy source transfer | Partial in dependent draft PR #88; projection/validation/tests transferred; route/audit/counselor/UI integration outstanding |
| Complete Round23 frontend committed to canonical repo | Not complete |
| Dependency lockfile + clean install | Blocked / not verified |
| Frontend and backend production build | Not verified |
| API + disposable MongoDB runtime | Not verified |
| Live HTTP security + browser E2E | Not verified |
| Privacy erasure + backup propagation runtime | Not verified |
| Production release | **NO-GO** |

Latest runtime preflight rerun: **0/15 passed, 15 blocked** (missing project-local dependencies and lockfile, unavailable Docker/Podman/MongoDB/ClamAV tools, and npm registry DNS ECONNREFUSED). TypeScript compilation therefore remains unverified.

## Immediate next execution sequence

- P0: complete semantic disposition of the current 69 divergent paths and 46 Iteration16-only paths.
- P0: transfer the recovered Round23 frontend and required build/config files into a dedicated recovery PR without dropping existing canonical repository content.
- P0: reconcile backend/security modules and tests in small, isolated commits.
- P1: establish a reproducible package manifest/lockfile and CI install/build before UI library adoption.
- P1–P5: implement the member journey, safety/admin, ecosystem, then real-time workflows in the approved order.

## Provenance and limits

This record describes local recovery workspaces available on 2026-12-12 and PR #85. It does not claim local files are already present on GitHub. No production deployment or live service verification was performed.
