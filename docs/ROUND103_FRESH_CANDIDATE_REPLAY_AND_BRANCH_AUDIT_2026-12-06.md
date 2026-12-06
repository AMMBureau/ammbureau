# Round103 — fresh candidate replay and Git branch audit

**Audit date:** 6 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Production decision:** **NO-GO**  
**Scope:** fresh replay of the independently recoverable Round23 source snapshot, current branch-tree audit, and recovery-bundle inventory. No application files were added to `main`.

## 1. Fresh Round23 replay

The Round23 candidate patch archive was rematerialized and its SHA-256 independently recomputed:

- Archive: `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip`
- SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`
- Extracted candidate workspace: 239 regular files.
- `npm run test:offline`: **246 passed, 0 failed, 0 skipped**.
- JavaScript/MJS/CJS syntax: **71 files checked, 0 errors**.

These results apply only to the isolated Round23 archive, not to GitHub `main`.

## 2. Fresh build and runtime results

The same isolated candidate was checked in this environment:

- `npm run runtime:preflight`: **0/15 passed; 15 blocked**.
- `npm run build`: blocked by TypeScript `TS2688`, missing `vite/client` type definitions.
- Project `node_modules` does not contain Vite, TypeScript, React, Express, Mongoose, Vitest or tsx.
- Dependency lockfile is absent.
- npm registry resolution failed with `ECONNREFUSED`; no cached packages were available to complete installation.
- Docker, Podman, MongoDB server/shell and ClamAV are not installed.

No live database, API, browser, deployment or operational verification is claimed.

## 3. Live branch-tree audit

GitHub currently reports:

- `main`: `5a128fa0b92069f4d72150616b18dfe69a855ad9`, **protected=false**.
- `recovery/round56-round20-reproduction`: 73 entries, documentation/recovery only; no root application manifest, `server/` or frontend `src/`.
- `recovery/round47-iteration16-candidate-validation`: 71 entries, documentation/recovery only; no application tree.
- `candidate/audit-integrity-transactional-outbox`: 105 entries, documentation/recovery only; no application tree.
- PR #37 remains draft and is documentation/design-only; it is not merge-eligible.

The current connected integration cannot read or modify branch protection. An administrator must configure and verify the required rules before canonical application-source integration.

## 4. Recovery bundle inventory correction

The 88.7 MB `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip` handoff bundle was independently inspected. It contains 89 entries, including 85 historical source/research archives, Round20 and Iteration16 lineage packages, and handoff evidence. It does **not** contain the named Round41, Round42 or Round43 full-source candidate ZIPs or their patch ZIPs. Round42/43 checksum and manifest metadata therefore cannot substitute for those missing payload bytes.

The Round23 candidate is the latest complete source snapshot independently available in the inspected recovery bundle for this replay. It must not be described as the latest project implementation unless newer source payloads are recovered.

## 5. Disposition

1. Keep `main` governance-only until source lineage and branch protection are resolved.
2. Preserve Round20, Round23 and Iteration16 as distinct immutable snapshots.
3. Recover Round41–43 full-source and patch payloads if they exist outside the inspected Library and handoff bundle.
4. Review source changes semantically before any root integration; do not use a wholesale overlay.
5. Restore dependency access or provide a trusted package cache, generate a lockfile, and pass clean frontend/backend builds.
6. Execute disposable MongoDB replica-set, tenant isolation, API authorization, MAC demo-data lifecycle, moderation/evidence, erasure, outbox and browser E2E gates.

**No application source was imported into `main`. Production remains NO-GO; 0/97 requirements are production-certified.**
