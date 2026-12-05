# AMMB Round75 — Evidence Cleanup Fail-Closed Correction

Date: 2026-12-04 (verification session)  
Repository: `AMMBureau/ammbureau`  
Status: isolated incremental source candidate; not merged into `main`; production remains NO-GO.

## Finding

Round74's demo-batch cleanup deletes encrypted moderation-evidence files before deleting their metadata rows. The shared `deleteEvidence` helper treated an invalid storage key as a successful no-op (`return`). In the cleanup path this could allow the caller to continue deleting evidence metadata even though the encrypted object was not addressed or removed. That is not fail-closed behavior and could leave an untracked encrypted object.

## Correction

- `deleteEvidence` now rejects non-string or malformed storage identifiers with an explicit error.
- Missing files remain idempotent (`ENOENT` is still treated as already deleted).
- Filesystem errors other than `ENOENT` continue to propagate, stopping cleanup before metadata deletion.
- Added regression coverage for undefined, null, empty, path-traversal, invalid-character and wrong-length identifiers.

## Verification

- Applied the Round75 patch to a fresh copy of the Round74 clean candidate; `git apply --check` passed.
- `npm run test:offline`: **267 passed, 0 failed, 0 skipped** on the clean Round75 extraction.
- Evidence-storage focused suite: **11 passed, 0 failed**.
- MJS syntax: **74 files checked, 0 errors**.
- `git diff --check`: passed.
- ZIP integrity: verified with no corrupt entries.

## Unchanged release blockers

- `npm run build` stops at `TS2688: Cannot find type definition file for 'vite/client'`.
- Runtime preflight remains **0/15 passed; 15 blocked**: project dependencies absent, no lockfile, Docker/Podman/mongod/mongosh/ClamAV unavailable, npm registry DNS returns `ECONNREFUSED`.
- No live MongoDB/Mongoose integration, API, browser E2E, deployment, evidence object-store integration, privacy erasure, backup propagation or restore verification was performed.

## Patch artifact

`ROUND75_EVIDENCE_CLEANUP_FAIL_CLOSED.patch`  
SHA-256: `379a7b1ef9dc04ae0855ae15582d5a9481b3cc6d660c96e224ffaceb7c7ba7ee`  
Size: 2,456 bytes; 25 lines.

This patch is incremental to the Round74 candidate. Apply the Round72, Round73 and Round74 patches in order to the exact Round20 source archive, then apply Round75. Do not apply it directly to `main` or an unrelated source snapshot.

## Delivery boundary

This report records a local source-level correction. The application source patch remains an isolated candidate and is not integrated into GitHub `main`. This PR changes documentation only. Production remains NO-GO.
