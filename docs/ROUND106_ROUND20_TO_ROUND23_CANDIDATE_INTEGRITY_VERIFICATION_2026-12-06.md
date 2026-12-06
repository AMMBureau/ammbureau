# Round106 — Round20 base to Round23 candidate integrity verification

**Audit date:** 6 December 2026  
**Candidate:** Round23 recovery candidate  
**Disposition:** eligible for isolated source review only; not canonical or production-ready.

## 1. Archive identity and parent proof

The exact Round20 base named by the Round23 patch manifest was recovered:

- Base: `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip`
- SHA-256: `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`
- Round23 candidate archive SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`
- The candidate patch manifest's declared base SHA matches the recovered base archive exactly.

This resolves the base-hash question for the Round23 snapshot; it does not resolve the missing Round24–Round30 chain after Round23.

## 2. File-level comparison

- Round20 base archive: **233 regular files**.
- Round23 candidate archive: **239 regular files**.
- **231** base files are byte-identical in the candidate.
- **2** base files are replaced and match the exact patch manifest hashes: `.env.example` and `package.json`.
- The declared new test file `scripts/erasure-env-config-tests.mjs` matches the patch manifest size and SHA-256.
- Six candidate additions were accounted for: the declared test file, `RECOVERY_CANDIDATE_NOTICE.md`, `SOURCE_FILE_MANIFEST.json`, `ROUND23_PATCH_MANIFEST.json`, and two documentation records. The two documentation records are not enumerated in the Round23 patch manifest and are therefore explicitly classified as supplemental/unmanifested additions, not silently treated as declared patch changes.
- No base file is missing; no unexpected source-file modification or patch-hash mismatch was found.

Supplemental document hashes:
- `docs/ROUND22_DOCUMENTATION_ROADMAP_MODULE_RECONCILIATION_2026-12-02.md`: `8ae9ed552c8b83b4514b4673545b29a2aaca78a7737a965c74007a78d3fc05f2`
- `docs/ROUND23_ERASURE_ENV_DEFAULTS_REMEDIATION_2026-12-02.md`: `daeddd2d9dfc7041022867fa201c4660b6a887e3fa8b197cd084695d54b01786`

## 3. Archive safety checks

Both ZIP archives were checked for path traversal/absolute paths, duplicate file paths and symbolic links. No unsafe paths, duplicates or symlinks were found. A high-confidence scan for AWS access-key patterns, embedded private-key headers, literal JWTs and credential-bearing MongoDB URIs returned **zero findings**.

## 4. Fresh candidate verification

The extracted Round23 candidate was freshly tested:

- Offline suite: **246 passed, 0 failed, 0 skipped**.
- JavaScript/MJS/CJS syntax: **71 files checked, 0 errors**.
- Runtime preflight: **0/15 passed, 15 blocked** (project dependencies absent, no lockfile, Docker/Podman/MongoDB/ClamAV unavailable, npm registry DNS `ECONNREFUSED`).
- Build: blocked by `TS2688`, missing `vite/client` type definitions.

No live MongoDB, API, browser E2E, deployment or operational verification is claimed.

## 5. Integration decision

Round23 is now a reproducibly identified and freshly tested isolated source snapshot. It is not safe to call it the latest implementation because later source payloads are missing and Round24–Round30 patch lineage is broken. The two supplemental documentation additions also require explicit provenance registration before any canonical import.

Keep it isolated. Recover Round24–Round30 patches and Round39–Round43 full-source/patch payloads, then reconstruct the next complete candidate sequentially. Production remains **NO-GO**; 0/97 requirements are production-certified.
