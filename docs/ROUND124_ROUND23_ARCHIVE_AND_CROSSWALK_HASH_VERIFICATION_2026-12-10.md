# Round124 — Round23 archive and 97-requirement crosswalk hash verification

**Date:** 10 December 2026  
**Candidate archive:** `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip`  
**Archive SHA-256:** `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`  
**Crosswalk:** `recovery/evidence/AMMB_97_REQUIREMENT_SOURCE_CROSSWALK_ROUND23_2026-12-10.json`  
**Crosswalk blob SHA:** `23113177aec945021a47bf99bbe5ad2243681e4b`  
**Disposition:** ARCHIVE INTEGRITY AND 90/90 CROSSWALK FILE-HASH CHECK PASS.  
**Release decision:** PRODUCTION NO-GO.

## 1. Exact archive verification

The Round23 ZIP was materialized from the Library entry `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip` and checked locally.

| Check | Result |
|---|---|
| Archive bytes | 1,342,554 |
| SHA-256 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` |
| ZIP entries | 250 |
| ZIP CRC check | PASS — no corrupt member |
| Source manifest entries | 234 |
| Round23 patch manifest entries | 3 |

The computed archive SHA-256 exactly matches the candidate archive SHA declared by the 97-row crosswalk and Round118 manifest.

## 2. Original source manifest and Round23 overlay

The archive contains `ammb-round21-next/SOURCE_FILE_MANIFEST.json` and `ammb-round21-next/ROUND23_PATCH_MANIFEST.json`. Both declare the same Round20 parent SHA-256:

`2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`.

Recomputed file bytes and SHA-256 against the archive:

| Category | Result |
|---|---:|
| Original manifest entries | 234 |
| Unchanged original entries matching | 232 |
| Expected overlay targets matching the patch manifest | 2 |
| Missing source-manifest paths | 0 |
| Unexpected content/size mismatches | 0 |
| Round23 patch entries matching exact size/hash | 3/3 |

The two changed original-manifest paths are `.env.example` and `package.json`; both match their Round23 patch-manifest values. The additional `scripts/erasure-env-config-tests.mjs` entry also matches its patch-manifest size and SHA-256. The original source manifest is retained as parent provenance, not incorrectly rewritten to pretend the overlay was unchanged.

## 3. Independent verification of the 97-requirement crosswalk file-hash index

The 90 `candidate_file_hashes` records in the GitHub crosswalk JSON were extracted as path/byte-count/SHA-256 tuples and independently compared to the corresponding bytes inside the exact Round23 ZIP.

| Check | Result |
|---|---:|
| Crosswalk file-hash records | 90 |
| Paths present in archive | 90/90 |
| Byte sizes matching | 90/90 |
| SHA-256 values matching | 90/90 |
| Missing paths | 0 |
| Size/hash mismatches | 0 |

This closes the source-byte verification gap recorded in the earlier Round123 structural QA report for the 90 indexed files.

## 4. What this verification does not establish

- It verifies the exact 90 file entries indexed by the crosswalk, not every possible path mention or every one of the 234 original manifest files as a requirement mapping.
- It does not prove that each mapped feature fully satisfies its acceptance criteria.
- It does not create the 45 missing requirement-specific acceptance tests identified by Round123.
- It does not merge Round20 with Iteration16 or resolve the 66 divergent shared files.
- It does not recover the missing Round24 patch payload or the historical Round72–Round76 chain.
- It does not verify the separate Round118 candidate bytes against this archive beyond the manifest's recorded parent/patch evidence.
- It does not establish a production build, MongoDB/API runtime, browser E2E, backup/restore or deployment acceptance.
- Canonical `main` still has no application source tree; this report is documentation/evidence only.

## 5. Required next work

1. Keep all 97 rows UNVERIFIED — NOT ACCEPTED until their full requirement-specific tests and runtime criteria pass.
2. Add dedicated acceptance tests for the 45 requirements identified in Round123, prioritizing P0 security, tenant isolation, identity, audit and privacy.
3. Continue the Round20/Iteration16 function-level security reconciliation and recover the exact missing patch chain or explicitly create a newly named candidate with new lineage.
4. Restore trusted dependency installation and a reproducible lockfile; then pass clean frontend/backend build.
5. Execute disposable MongoDB replica-set, API, tenant-boundary, MAC lifecycle, moderation/evidence, erasure and browser tests.
6. Protect `main` before any application-source integration.

**Conclusion:** Round23 archive SHA/CRC, its 234-entry source manifest, all three patch entries and all 90 crosswalk file-hash records have now been independently verified against archive bytes. This is strong provenance evidence for the isolated Round23 candidate only. It does not convert candidate source into canonical application source or acceptance. Production remains **NO-GO**.
