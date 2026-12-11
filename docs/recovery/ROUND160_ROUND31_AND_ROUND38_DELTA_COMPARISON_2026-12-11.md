# Round160 — isolated delta comparison against Round20 baseline

**Date:** 11 December 2026  
**Scope:** Read-only byte-level source comparison. No patch replay or application-source merge.

## New inspection

The preserved Round31 and Round38 ZIPs were compared directly with the matching Round20 source files.

### Round31: encrypted evidence storage

- Round20 already contains `server/evidenceStorage.mjs` (77 lines).
- Round31 contains a 110-line revision of that file.
- The visible delta adds an explicit real-directory/non-symlink check before reads/deletes and a read-only encrypted-evidence inventory function that rejects symlink roots and reports unexpected entries.
- Round31 also contains `scripts/evidence-storage-tests.mjs`, backlog/status/index documentation and a manifest.
- The Round31 archive declares its base as Round30. R24–R30 patch payloads are still missing, so Round31 cannot be replayed as a complete cumulative patch on Round20/23.

### Round38: tenant aggregation safety

- Round20 already contains `server/tenantQuerySafety.mjs` (32 lines).
- Round38 contains a 37-line revision.
- The visible delta adds rejection of first-stage-only, collectionless and server/global-introspection aggregation stages: `$geoNear`, `$search`, `$vectorSearch`, `$documents`, `$changeStream`, `$currentOp`, `$collStats`, `$indexStats`, `$planCacheStats`, `$listLocalSessions` and `$listSessions`.
- Round38 also contains focused tenant-query-safety tests and its audit note.
- Round38 is derived after Round37, whose declared lineage begins from Round36; Round31–38 are downstream of the missing Round24–30 chain.

## Decision

Both deltas look security-relevant, but they are not accepted into the canonical application tree. Applying only the changed files to Round20/23 would silently omit intervening source changes and could create a hybrid that never existed or was tested as a whole. The tests bundled with the later patches are not proof of compatibility with the Round20/23 baseline.

The safe next step is recovery of the missing Round24–Round30 parent payloads, then sequential hash verification and clean-extraction replay through Round38. If those parents cannot be recovered, a separately versioned, explicitly rebased remediation must be built and tested from the verified Round20/23 baseline rather than represented as a replay of Round38.

**No source files were changed. Production remains NO-GO.**