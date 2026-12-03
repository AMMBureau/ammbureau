# Round 41 — dotted tenant-ownership update guard (2 December 2026)

## Finding

The tenant update safety helper rejected direct changes to `tenantId`, update pipelines and `$rename`, but it did not explicitly reject dotted update paths such as `tenantId.subfield` or positional variants. The `$setOnInsert` exception also skipped dotted paths.

## Remediation

- Updated `server/tenantQuerySafety.mjs` to inspect every update path.
- Exact `tenantId` remains allowed only under `$setOnInsert`, where tenant middleware validates and stamps it.
- Direct `tenantId`, every `tenantId.*` dotted path, positional tenant paths and dotted `$setOnInsert` paths are rejected.
- Added regression cases for `$set`, `$unset`, `$inc` and `$setOnInsert`, including positional syntax.
- No runtime data, MongoDB instance or production database was changed.

## Verification

- Focused tenant-boundary and query-safety suites: **17 passed, 0 failed**.
- Full offline suite: **279 passed, 0 failed, 0 skipped**.
- Syntax checks for both changed JavaScript modules: passed.
- Runtime preflight: **0/15 passed; 15 blocked** (project-local dependencies and lockfile absent; Docker/Podman/MongoDB/ClamAV unavailable; npm registry DNS returned `ECONNREFUSED`).
- Build: blocked with `TS2688: Cannot find type definition file for 'vite/client'`.

## Release and source-control status

- This is a recovery-candidate source change only. It is not merged into canonical `main`.
- The 97-row implementation backlog remains: 15 source-implemented but runtime-unverified, 12 foundation, 24 partial, 41 planned, 2 release gates and 3 prototype/concept/metadata rows. **0/97 are production-certified.**
- Production remains **NO-GO** until deterministic dependency installation, successful client/server build, live MongoDB/API and cross-tenant negative tests, browser E2E, migration/index review, backup/restore and operational controls are verified.
