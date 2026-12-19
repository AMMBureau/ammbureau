# Round182 — GitHub frontend branch content audit

**Date:** 2026-12-19  
**Scope:** read-only comparison of the frontend integration/recovery branches against the recovered Round23 candidate.  
**Decision:** preview shell is not the recovered application; do not merge it as whole-frontend integration.

## Branches inspected

The recursive Git trees were fetched from GitHub for:

- `frontend/round23-operationalisation-2026-12-13`
- `frontend/recovery-integration-bootstrap`
- `frontend/round165-source-comparison`

All three branches contain the same nine frontend paths and the same blob hashes for every frontend file:

| Path | Size | Blob SHA |
|---|---:|---|
| `frontend/README.md` | 1,869 | `a797dbe15e84ab35aaded03bd005517f8a48c98d` |
| `frontend/index.html` | 455 | `4dc4f9fa05de6ed2d9e7395f26e4cb2d49cf3643` |
| `frontend/package.json` | 466 | `dce48c45e40764f4a5ae77b12b532017c4c6a640` |
| `frontend/src/App.tsx` | 9,483 | `c9b31b516c5ed62df31b00362b233acf8b87b585` |
| `frontend/src/main.tsx` | 303 | `41886d03a19edda9c56e5606d5c916a5b6f3d981` |
| `frontend/src/styles.css` | 8,934 | `6837925c677cd67b62790066badab940e7bae959` |
| `frontend/tsconfig.json` | 331 | `5c256619c1e74bb0dcde046ce2ab8eb7639f9158` |
| `frontend/vite.config.ts` | 172 | `744f3dd0172307585d9e605d281e6a4b5e9cdde5` |

The tree also contains the `frontend/src` directory entry. No integrated backend source tree is present in these frontend branches.

## Comparison with recovered Round23 candidate

The independently inspected Round23 archive identifies `src/App.tsx` as approximately 102 KB and includes the Express/Mongoose server, shared API/tenant helpers, scripts, models, and deployment configuration. Its 15-page route union includes overview, profile, discovery, introductions, Wali, verification, reports, services, chapters, events, MAC, MAD, audit, platform and moderation.

The GitHub branch's `frontend/src/App.tsx` is only 9,483 bytes and is the preview/foundation shell. It is not a byte-for-byte copy or complete integration of the recovered Round23 app. The three branches share the same shell blob, so they are not three independent implementations.

## Required integration decision

1. Preserve the shell as a navigation/accessibility foundation where useful.
2. Do not claim or merge it as the complete AMMB frontend.
3. Transfer the full Round23 frontend together with matching server/API contracts, shared libraries, styles, models, scripts and configuration only after the Round20/Iteration16/security source reconciliation is complete.
4. Keep preview role/tenant selectors from being treated as server-side authorization.
5. Establish the exact per-file provenance manifest and run clean dependency install, typecheck, production build, API/database tests and browser E2E on the resulting integration commit.

## Current release boundary

This audit is a GitHub tree/blob comparison only. It does not integrate application code or establish build/runtime acceptance. Canonical `main` remains without the complete application source tree. Production remains **NO-GO**.
