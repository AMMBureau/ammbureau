# Round211 — dependency registry and local cache preflight (19 December 2026)

## Finding

The Round210 `TS2688: Cannot find type definition file for vite/client` message is a downstream symptom of absent installed dependencies in the extracted candidate workspaces. It is not evidence that the application manifests omit Vite.

## Candidate manifest inspection

All three preserved candidates declare:
- `vite: ^6.0.7` in `devDependencies`;
- `@vitejs/plugin-react: ^4.3.4` in `dependencies`;
- `typescript: ^5.7.3` in `devDependencies`.

The workspaces are:
- Round20: `/mnt/data/ammb-recovery/r20/AMMBureau_app`
- Round23: `/mnt/data/ammb-recovery/r23/ammb-round21-next`
- Iteration16: `/mnt/data/ammb-recovery/i16/AMMBureau_iteration16_recovery_2026-11-29/AMMBureau_iteration16_workspace`

None contains a root npm lockfile or `node_modules` directory. The extracted archives also do not contain Git metadata; they must remain provenance-verified recovery artifacts, not be treated as working clones.

## Registry and cache probe

Environment:
- Node.js `v22.16.0`
- npm `10.9.2`

Command:
```sh
npm view vite version --fetch-retries=0 --fetch-timeout=8000
```

Result:
```
npm error code EAI_AGAIN
npm error syscall getaddrinfo
npm error errno EAI_AGAIN
npm error request to https://registry.npmjs.org/vite failed
```

Local npm cache:
- `npm cache verify` succeeded.
- Verified content: 0 bytes.
- Index entries: 0.
- Cache directory approximately 8 KiB.

Therefore, this environment cannot currently resolve the public npm registry and has no cached package payloads to satisfy an offline install.

## Correct interpretation

- Vite is declared in all three manifests.
- The Vite client type is unavailable because dependencies have not been installed.
- The immediate external blocker is registry DNS/network access; the empty cache prevents offline recovery.
- Do not fabricate a package lock, manually invent package integrity hashes, or copy the preview workspace lockfile into the recovered app. The preview workspace has a different dependency graph (React 19 versus React 18 in the candidates).

## Next safe actions

1. Restore DNS/network access to the configured trusted npm registry, or provision an authenticated and integrity-verified package mirror/cache.
2. Select the candidate lineage before dependency resolution; Round20/Round23/Iteration16 manifests and scripts differ.
3. Run a clean install in an isolated candidate clone, create and review a lockfile from the successful resolver output, and commit it with the selected source.
4. Run client TypeScript, server TypeScript, Vite production build, complete offline tests and database-backed runtime tests on the same immutable commit.
5. Keep the candidate source separate from canonical `main` until semantic security reconciliation is reviewed.

## Release boundary

This preflight does not integrate recovered source or certify the application build. The frontend preview CI remains an isolated workspace only. Live authentication, MongoDB, browser E2E, MAC, Telegram and autonomous-agent lifecycle remain unverified. Production remains **NO-GO**.

Related: [Issue #6 — reproducible dependency installation and production build](https://github.com/AMMBureau/ammbureau/issues/6).
