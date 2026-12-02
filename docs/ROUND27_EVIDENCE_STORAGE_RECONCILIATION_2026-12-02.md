# AMMB Round 27 — read-only encrypted evidence storage reconciliation

**Date:** 2 December 2026  
**Base:** Round26 recovery candidate patch  
**Status:** Isolated recovery candidate; not merged into canonical GitHub application source.

## Finding

Round26 hardened demo-batch deletion but did not provide a way to discover orphan encrypted files (file exists without metadata), missing encrypted objects (metadata exists but file is absent), malformed metadata keys, or unexpected entries in the private evidence directory. Automatic deletion would be unsafe: the storage directory is shared across tenants, and a tenant-filtered metadata query would incorrectly label other tenants' files as orphans.

## Changes

1. Added `listEvidenceFiles()` as a read-only directory inventory. It accepts only regular files with the 48-hex-character `.enc` naming convention and does not follow symlinks.
2. Added `auditEvidenceStorage({ listMetadata, listFiles })`, returning missing files, orphan files, invalid metadata record IDs, unexpected directory entries and inventory counts.
3. Kept the audit non-destructive. It never deletes files or changes database records.
4. Documented that the helper requires a system-wide evidence metadata view because the evidence directory is shared. It is intentionally not exposed as a tenant-scoped HTTP endpoint.
5. Added temporary-directory tests for orphan/missing detection, invalid metadata, unexpected entries, missing directory behaviour, and non-destructive audit.
6. Updated API, demo-data and implementation-status documentation.

## Verification

- Full offline suite at Round27: **263 passed, 0 failed, 0 skipped**. Round28 follow-up regression suite: **264 passed, 0 failed, 0 skipped**.
- Focused reconciliation tests at Round27: **2 passed, 0 failed**. Round28 follow-up: **3 passed, 0 failed**.
- JavaScript syntax checks across `scripts`, `server` and `src`: exit 0.
- The new test creates actual encrypted files in a temporary directory and verifies that an orphan file remains untouched by the audit.
- No live MongoDB/system-wide evidence-volume run was possible; no real-world orphan/missing count is claimed.
- Existing runtime preflight remains **0/15 passed** and TypeScript/Vite build remains blocked by missing `vite/client` types.

## Safety and acceptance gates

- Run the helper only with a trusted system-wide metadata view; do not use tenant-scoped query middleware for a shared storage directory.
- Review each orphan and missing-file result against audit logs, backups and retention/legal-hold requirements before remediation.
- Do not automatically delete orphan files until an approved retention window, backup verification and human-reviewed dry-run process exist.
- Run against a disposable multi-tenant MongoDB and private evidence volume; verify that every evidence record belongs to exactly one tenant and that all keys reconcile.
- Continue dependency/lockfile recovery, clean build, API security tests and browser E2E.
- Reconcile archive provenance before importing the candidate into canonical GitHub application source.

**Release decision: NO-GO.** This is candidate-only, read-only audit functionality. No live production inventory, deletion, runtime integration or canonical source merge is claimed.
