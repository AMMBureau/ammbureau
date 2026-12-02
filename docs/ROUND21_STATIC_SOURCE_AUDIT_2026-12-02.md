# AMMB Round 21 — static source, provenance and runtime-preflight audit

**Date:** 2 December 2026  
**Source under test:** isolated Round 20 recovery candidate only  
**Production decision:** NO-GO

## Scope

This pass did not alter application source files. It checked source-file provenance, JavaScript module syntax, the project's own runtime preflight, and the candidate's documentation/backlog inventory.

## Results

| Check | Result | Interpretation |
|---|---|---|
| Source manifest | PASS — 234/234 entries checked, 0 missing, 0 mismatched | Every file listed in the candidate's `SOURCE_FILE_MANIFEST.json` matched its recorded size and SHA-256. This is candidate integrity, not correctness of implementation. |
| Node syntax check | PASS — exit 0 | All `.mjs` and `.js` files under `scripts`, `server`, and `src` passed `node --check`. Does not type-check TypeScript/TSX or build the app. |
| Offline tests | PASS — 244 passed, 0 failed, 0 skipped | Previously reproduced against the same isolated candidate. |
| Runtime preflight | BLOCKED — 0/15 passed, 15 blocked | Project dependencies, lockfile, container runtime, MongoDB tools, ClamAV, and npm registry DNS are unavailable. |
| TypeScript/Vite production build | BLOCKED | Missing project dependencies, including `vite/client`; no successful build. |

## Runtime preflight detail

The candidate's own `npm run runtime:preflight` reported:

- Project-local packages absent: Vite, TypeScript, React, React DOM, Express, Mongoose, Vitest and tsx.
- No supported dependency lockfile.
- Docker, Podman, mongod, mongosh and clamscan absent from PATH.
- npm registry DNS failed with `ECONNREFUSED`.

The preflight exited with code 2. No lockfile was fabricated and no dependency install is claimed.

## Documentation and backlog inventory

- 62 Markdown documents under `docs/`.
- 24 DOCX documents under `docs/`.
- 26 rows in `docs/IMPLEMENTATION_BACKLOG.csv`: 8 P0, 11 P1 and 7 P2 entries.
- The 26 backlog rows are backlog categories/records, **not** a defensible count of all product modules. They must not be represented as total modules built or remaining.
- The candidate's `IMPLEMENTATION_STATUS.md` and backlog contain overlapping historical statuses and explicit runtime caveats. The master requirements, roadmap and backlog need a controlled reconciliation before module totals can be published.

## Important scope limitations

This pass does not prove TypeScript type correctness, Vite bundling, MongoDB migrations, API startup, live HTTP security, live tenant isolation, browser E2E, accessibility, provider delivery, actual privacy erasure/backup propagation, malware scanning, moderation evidence durability or deployment recovery.

## Next actions

1. Restore registry access or provide a verified offline npm cache; install from the declared package ranges.
2. Generate a lockfile with a documented Node/npm version and review dependency changes.
3. Pass client and server type-check/build and Vitest.
4. Import the source only after the 143 divergent normalized archive paths have provenance-based resolutions; keep it on a review branch.
5. Run disposable MongoDB/API tests, tenant boundary negatives, MFA/step-up, moderation/evidence, erasure lifecycle, and MAC demo-data lifecycle.
6. Reconcile all 62 Markdown and 24 DOCX candidate documents against one canonical product requirements and implementation register; then publish actual module counts from an enumerated module catalog.

## Evidence files

- `AMMB_Round20_Runtime_Preflight.log`
- `AMMB_Round20_Node_Syntax_Check.log`
- `AMMB_Round20_Offline_Tests_Reproduced.log`
- `AMMB_Round20_Build_Blocker.log`
- `SOURCE_FILE_MANIFEST.json`

**Conclusion:** source candidate integrity and JavaScript syntax are independently checked, and 244 offline tests pass. The runtime environment is currently unable to build or launch the application. Production remains NO-GO.
