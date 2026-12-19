# Round210 — recovered application build blocker recheck (19 December 2026)

## Scope

Re-ran the production build command in each preserved application candidate workspace. This is a local candidate verification, not a canonical-main build.

## Environment and command

- Node.js: `v22.16.0`
- npm: `10.9.2`
- Command: `npm run build`
- Workspaces:
  - `/mnt/data/ammb-recovery/r20/AMMBureau_app`
  - `/mnt/data/ammb-recovery/r23/ammb-round21-next`
  - `/mnt/data/ammb-recovery/i16/AMMBureau_iteration16_recovery_2026-11-29/AMMBureau_iteration16_workspace`
- All three workspaces had no `node_modules` directory at the time of the check.

## Results

| Candidate | Build exit | Result |
|---|---:|---|
| Round20 | 2 | Blocked |
| Round23 | 2 | Blocked |
| Iteration16 | 2 | Blocked |

All three fail at the first TypeScript stage with:

```
error TS2688: Cannot find type definition file for 'vite/client'.
  The file is in the program because:
    Entry point of type library 'vite/client' specified in compilerOptions
```

The Vite build and server build stages are not reached. This is consistent across all three candidates and does not establish that the dependency registry is currently unavailable; it establishes that dependencies are not installed in these extracted workspaces and the required Vite client types cannot be resolved.

## Required next actions

1. Restore access to a trusted npm registry or provision a verified offline npm cache.
2. Perform a clean install from the exact selected candidate manifest.
3. Generate/review a lockfile only after a successful clean install; do not fabricate one.
4. Run client TypeScript, server TypeScript, Vite production build and all tests on the same candidate commit.
5. Keep Round20/Round23/Iteration16 as preserved evidence until semantic source reconciliation and security review select the integrated baseline.

## Release boundary

- Offline source-contract tests passed in Round209 (Round20 244/244; Round23 246/246; Iteration16 126/126).
- Those offline tests do not replace the production build.
- The full recovered application remains unintegrated into canonical `main`; canonical frontend CI only validates the isolated preview workspace.
- No live authenticated API, MongoDB, browser E2E or production deployment is certified.
- Production remains **NO-GO**.

Related: [Issue #6 — reproducible dependency installation and production build](https://github.com/AMMBureau/ammbureau/issues/6).
