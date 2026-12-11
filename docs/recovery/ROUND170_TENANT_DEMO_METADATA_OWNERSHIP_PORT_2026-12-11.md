# AMMB Round170 — tenant/demo metadata ownership hardening port

**Date:** 11 December 2026  
**Base candidate:** Round168 isolated candidate; archive SHA-256 `f7de5bdcd36b3096af435f471fd5b01f19936320637abb80cb1e24459eeb4a14`.  
**Recovered source evidence:** Round67 patch stored at GitHub commit `19171ebcdcd5f46a57f5cd07678741439dd3b491`, path `recovery/patches/ROUND67_TENANT_DEMO_METADATA_HARDENING.diff`, blob SHA `8f8bef37c0f966e74d7422c1db7c3d571ba5e2eb`. Its declared base is the Round63 candidate ZIP SHA `9a97c675b00f3dcd8a0ef17623e3636a08251858579abb7db00621cff9717072`.  
**Additional source evidence:** Round38 archive SHA-256 `604b4929c87d02ddd28ade5ce9ea2427ae439f41398ddf959e84a9e8595758ce`.  
**Disposition:** independent path-level behavioral port onto Round168; not a replay of Round63/Round67 or Round37/Round38 ancestry; candidate-only.

## Changes ported

- Make `demoBatchId` and `isDemoData` server-owned on every new document save, including ordinary non-demo writes; reject changes to these fields on existing document saves.
- Make `insertMany` overwrite caller-supplied demo metadata using trusted tenant context, including clearing forged markers for non-demo writes.
- Protect `tenantId`, `demoBatchId`, and `isDemoData` from direct and dotted-path update mutations. `$setOnInsert` accepts only direct protected metadata keys because middleware overwrites those values from trusted context; malformed update operator payloads fail closed.
- Stamp tenant and demo metadata from trusted context on every upsert.
- Disable replacement update operations that could erase tenant/demo ownership fields.
- Add `findOneAndRemove` and `count` to tenant-scoped query middleware.
- Preserve the Round38 aggregation denylist and additionally reject `$searchMeta`; reject malformed non-array aggregation pipelines.
- Add contract/regression tests for metadata ownership, dotted paths, malformed operators, query operation coverage, replacement rejection, and invalid/unsafe aggregation stages.

## Verification

- Focused tenant-query, tenant-boundary, and demo-data safety suites: **18 passed, 0 failed**.
- Full offline contract suite: **260 passed, 0 failed, 0 skipped**.
- JavaScript syntax checks: **73 files passed**.
- Runtime preflight: **0/15 passed; 15 blocked** (project dependencies and lockfile absent; Docker/Podman/MongoDB/ClamAV unavailable; npm registry DNS returns `ECONNREFUSED`).
- Build: **blocked** at `TS2688: Cannot find type definition file for 'vite/client'`.
- No live Mongoose/MongoDB/API, browser, accessibility, deployment, backup, or restore acceptance is claimed.

## Provenance and limits

The Round67 payload was recovered from a GitHub commit, but its exact Round63 base candidate archive is not available in the current working directory. Applying the diff directly to Round168 would violate its declared base. Instead, the narrow semantic changes were independently reviewed and ported by file into the Round168 candidate while retaining the Round38 additions already present. This report does not claim byte-identical replay or Round67 source lineage reconstruction.

Round68 remains report-only in GitHub: its commit contains README, index, and audit report changes, not the source patch or full candidate. Round129's report and manifest are recovered, but its 40,812-byte source patch is still not present in GitHub commit payloads inspected so far. Round130 and Round131 branch names exist, but the Round159 branch-tree audit found no application source in the inspected Round131 branch; it contains only recovery/governance files plus the status validator.

**Production status remains NO-GO.** The code is still isolated from canonical `main`; dependency/build/runtime and live acceptance gates remain unresolved.
