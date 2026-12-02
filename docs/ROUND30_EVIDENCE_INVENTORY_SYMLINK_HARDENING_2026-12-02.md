# AMMB Round 30 — evidence inventory symlink hardening and archive completeness

**Date:** 2 December 2026  
**Base:** Round29 recovery candidate patch  
**Status:** Isolated recovery candidate; no application source merged into canonical `main`.

## Findings

1. The Round29 file inventory enumerated the configured evidence directory without first rejecting a symlinked storage root. Although it did not delete files, it could inventory an unintended filesystem target if the configured path were replaced with a symlink.
2. The reconciliation helper trusted the `storageKeys` array returned by its injected adapter. The built-in inventory validates names, but custom adapters could return malformed values.
3. Extracting the Round29 recovery ZIP revealed that `.env.example` (a hidden root-level file) was omitted from the archive. Four offline test modules then failed with `ENOENT`, despite passing in the original working tree. The template was restored from the verified Round27 source tree; no secrets were added.

## Changes

- `listEvidenceFiles()` now uses `lstat` on the configured storage root and refuses symlinked roots and non-directory paths.
- `auditEvidenceStorage()` validates every adapter-provided storage key against the 48-hex-character storage-key contract.
- Added two regression tests: symlinked storage-root refusal and malformed adapter-key rejection.
- Restored `.env.example` in the extracted candidate and ensured the new ZIP packaging includes hidden files.
- Updated API, demo-data, implementation-status and index documentation.

## Verification

- Full offline suite in working tree: **267 passed, 0 failed, 0 skipped**.
- Full offline suite after extracting Round30 ZIP: **267 passed, 0 failed, 0 skipped**.
- Focused evidence reconciliation suite: **6 passed, 0 failed**.
- JavaScript syntax checks across `scripts`, `server` and `src`: passed.
- `npm run runtime:preflight`: **0/15 passed, 15 blocked** (project dependencies absent, no lockfile, Docker/Podman/MongoDB/ClamAV absent, npm registry DNS `ECONNREFUSED`).
- `npm run build`: blocked by `TS2688: Cannot find type definition file for 'vite/client'`.
- No live database, shared-volume, API or browser E2E verification is claimed.

## Archive completeness

The Round29 archive extraction omitted `.env.example`; this caused four offline suite failures. Round30 restores the file and packages the entire candidate tree including dotfiles. The Round30 ZIP was re-extracted and its offline suite passed all 267 tests.

## Remaining work and release decision

- Implement a trusted, tenant-complete metadata enumerator and run it against disposable multi-tenant MongoDB plus the shared encrypted volume.
- Reconcile orphan/missing findings under retention, backup and legal-hold policy; do not automatically delete files.
- Restore deterministic dependency installation and build; no lockfile can be generated until npm registry or a trusted offline package cache is available.
- Run live API security, cross-tenant negative tests, browser E2E, backup/restore and deployment verification.
- Reconcile archive provenance before merging recovered application source into canonical `main`.

**Release decision: NO-GO.** Round30 is an offline-verified candidate hardening and packaging correction, not a live production verification or deployment.
