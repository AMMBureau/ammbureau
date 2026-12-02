# AMMB Round 26 — legacy demo evidence cleanup hardening

**Date:** 2 December 2026  
**Base:** Round25 candidate patch `AMMB_Round25_Recovery_Candidate_Patch_2026-12-02.zip`  
**Status:** Isolated recovery candidate; not merged into canonical GitHub application source.

## Finding

Round25 propagated `isDemoData` and `demoBatchId` to newly uploaded evidence attached to synthetic moderation cases. Older evidence records may predate that change and have neither marker. Searching only `ModerationEvidence.demoBatchId` could therefore miss an encrypted evidence file when MAC deletes the corresponding demo batch. The previous cleanup also needed an explicit guard against malformed storage keys before deleting any records.

## Changes

1. Extracted cleanup ordering into `server/demoBatchCleanup.mjs` with injected models and storage deletion, making failure behaviour directly testable.
2. Fetches the target batch's moderation cases, then inventories evidence using `demoBatchId` **or** `caseId` in those demo cases.
3. Validates the complete evidence inventory before destructive work. Any missing/invalid storage key aborts before file or database deletion.
4. Deletes encrypted evidence files first. `ENOENT` remains idempotent through the storage adapter; other storage errors abort and preserve database metadata for retry.
5. Deletes discovered evidence metadata by exact `_id`, including legacy evidence without a batch marker, then removes remaining batch-tagged records and demo-account auth tokens.
6. Added four focused regression tests, including actual encrypted-file deletion in a temporary directory and an injected storage failure.
7. Updated API, demo-data, implementation-status and index documentation.

## Verification

- Full offline suite: **261 passed, 0 failed, 0 skipped**.
- Focused cleanup + demo-data safety tests: **11 passed, 0 failed**.
- JavaScript `.mjs` syntax checks across `scripts`, `server` and `src`: exit 0.
- Runtime preflight: **0/15 passed; 15 blocked** (project dependencies missing, lockfile absent, Docker/Podman/MongoDB/ClamAV unavailable, npm registry DNS `ECONNREFUSED`).
- Build: blocked before project compilation by `TS2688: Cannot find type definition file for 'vite/client'`.
- No live MongoDB/API integration or browser E2E was possible. Tests prove file-system deletion and injected failure ordering with fake model adapters, not live Mongoose behaviour.

## Remaining acceptance gates

- Run against disposable MongoDB and a private evidence volume; verify tenant isolation and exact deletion counts across every registered collection.
- Exercise process crash between file deletion and metadata deletion; confirm retry removes stale metadata and does not affect other batches.
- Restore deterministic dependency installation and complete TypeScript/Vite build, live API security suite and browser E2E.
- Reconcile archive provenance before importing candidate source into canonical GitHub application source.

**Release decision: NO-GO.** This is candidate-only source remediation. No live runtime, production approval or canonical source merge is claimed.
