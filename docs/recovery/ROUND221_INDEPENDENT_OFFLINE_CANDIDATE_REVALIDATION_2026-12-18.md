# Round221 — independent offline candidate revalidation

Date: 2026-12-18

## Result

The three preserved recovery archives were freshly revalidated from the extracted workspaces available in the current execution environment.

| Candidate | Archive SHA-256 | Offline contract tests | Production build |
|---|---|---:|---|
| Round20 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 244 passed, 0 failed, 0 skipped | Blocked: TS2688, missing `vite/client` |
| Round23 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | 246 passed, 0 failed, 0 skipped | Blocked: TS2688, missing `vite/client` |
| Iteration16 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 126 passed, 0 failed, 0 skipped | Blocked: TS2688, missing `vite/client` |
| **Total** | Three distinct archives | **616 passed, 0 failed, 0 skipped** | **No candidate production build completed** |

## Reproduction details

Runtime versions:
- Node.js `v22.16.0`
- npm `10.9.2`

Round20 and Round23:
- Command: `npm run test:offline`
- Both commands completed successfully in their respective extracted candidate workspaces.

Iteration16:
- The package's `test:offline` script chains four Node test groups. The groups were rerun separately to retain individual results:
  - Core security/privacy/authorization/offline contracts: 102 passed.
  - Proxy-hardening and tenant-aggregation guard contracts: 9 passed.
  - Bootstrap-registration security contracts: 6 passed.
  - Member-discovery privacy contracts: 9 passed.
- Total: 126 passed.

Build:
- Command: `npm run build` in each of the three candidate workspaces.
- All three stop at TypeScript `TS2688`: cannot find type definition file for `vite/client`.
- The workspaces do not have installed dependencies. The failure occurs before server compilation and Vite production bundling, so it is not evidence that later build stages pass or fail independently.
- No lockfile was fabricated and no dependency shim was added.

## Acceptance boundary

These are offline tests of preserved candidate workspaces only. They are not canonical-main tests and do not establish that the candidate source is integrated, that dependencies can be installed reproducibly, or that the application runs.

Still outstanding:
1. Complete path-by-path Round20/Round23/Iteration16 semantic reconciliation and exact patch-parent verification.
2. Transfer the selected complete source into a dedicated integration branch with per-file hashes and independently fetched-back verification.
3. Restore trusted registry or verified offline-cache access; generate a genuine lockfile only after a successful clean install.
4. Pass frontend and server TypeScript checks, production builds and dependency-backed tests.
5. Run disposable MongoDB replica-set, authenticated API, tenant-isolation, browser E2E, migration-preflight and failure-injection tests.
6. Reconcile all 97 requirements and 26 workstreams to exact source, tests and acceptance evidence.
7. Complete MAC vault/provider/release lifecycle and the autonomous-agent/Telegram lifecycle in an authenticated staging deployment.
8. Resolve repository branch protection and all administrative permission gates.

No source archive was overlaid onto canonical `main` by this revalidation. No production database, provider account, secret, Telegram integration or deployment was changed.

**Production remains NO-GO.**
