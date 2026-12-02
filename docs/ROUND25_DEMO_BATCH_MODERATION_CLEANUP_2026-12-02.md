# AMMB Round 25 — Demo-batch moderation cleanup and encrypted evidence lifecycle

**Date:** 2 December 2026  
**Base candidate:** Round24 recovery candidate patch (`9e0c248e136e7910770461d0cc0ead72d92d7a45d8857c59af09342b46662d9f`)  
**Status:** Isolated recovery candidate only; not merged into canonical GitHub application source.

## Finding

Round24 implemented demo visibility and tenant-scoped batch tagging. A follow-up lifecycle review found that the MAC cleanup registry omitted `ModerationCase`, `ModerationAppeal` and `ModerationEvidence`. Demo-generated moderation workflows could therefore leave tagged moderation records behind after a batch deletion. In addition, moderation evidence is stored as encrypted files outside MongoDB; deleting only the evidence document would leave the encrypted file on disk. Evidence uploaded by an administrator against a demo case also did not inherit the case's demo-batch markers.

## Remediation

1. Added moderation cases, appeals and evidence metadata to the shared demo model registry. Inventory, per-batch counts, rollback and explicit deletion now include them.
2. Centralized deletion in `deleteDemoBatchRecords(batchId)` so seed rollback and MAC deletion share the same cleanup sequence.
3. Before deleting database records, cleanup enumerates evidence metadata for the selected batch and removes each encrypted storage object. `ENOENT` is treated as already removed; any other storage error aborts cleanup while retaining metadata, allowing a retry rather than silently losing the storage reference.
4. Evidence uploaded against a synthetic moderation case inherits `isDemoData` and `demoBatchId` from that case, even when an ordinary administrator performs the upload.
5. Added regression tests for registry coverage, file-first deletion, evidence marker inheritance and centralized cleanup.
6. Updated the demo-data guide, API documentation, implementation status and documentation index in the isolated candidate.

## Verification

- Full offline suite: **257 passed, 0 failed, 0 skipped**.
- Focused demo-data safety and visibility tests: **17 passed, 0 failed**.
- JavaScript syntax checks: exit 0.
- Runtime preflight: **0/15 passed; 15 blocked** (project dependencies absent, no lockfile, Docker/Podman/MongoDB/ClamAV unavailable, npm registry DNS connection refused).
- TypeScript/Vite build: blocked before project compilation by `TS2688: Cannot find type definition file for 'vite/client'`.
- No live MongoDB or filesystem integration run was possible in this environment. The cleanup sequence is source-contract tested, not yet verified against a live encrypted evidence directory and database.

## Remaining release gates

- Inject file deletion failures and verify retry behaviour against a real private evidence directory.
- Verify multi-tenant, multi-batch cleanup with live MongoDB, including moderator-created evidence on demo cases.
- Verify cleanup counts reconcile to zero for all batch-tagged collections and auth tokens while retaining audit history.
- Restore deterministic dependency installation, build, API runtime, browser E2E and production operational tests.
- Reconcile source provenance across preserved archives before importing the candidate into canonical GitHub application source.

**Release decision: NO-GO.** This is a candidate-only remediation. No live runtime, database integration, browser E2E, production approval or canonical source merge is claimed.
