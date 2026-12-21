# Round 394 — Round31–Round38 recovery patch lineage and replay gate

**Date:** 21 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Disposition:** Patch ZIPs retrieved and integrity-checked; replay blocked by missing Round30 base candidate.  
**Production:** NO-GO.

## 1. Retrieved patch archive integrity

Eight patch ZIPs were materialized from the Library into an isolated review directory. Their SHA-256 hashes were recomputed and every ZIP passed CRC verification (`ZipFile.testzip() = None`).

| Round | ZIP SHA-256 | ZIP entries | Patch scope |
|---|---|---:|---|
| 31 | `cc3cb733fbd487725936b6255c41bbc4de78c859da6f7454506d827506aba947` | 7 | Evidence storage symlink/root access hardening |
| 32 | `3123e39d3e5053006e03d168a3e9a00315584121e91e2f65fbf7ddf5779cfda2` | 8 | Moderation evidence access audit and server/package/docs delta |
| 33 | `c3d01a4f486e290e4ce90a9644dd5a9bbc0c610ab828cccf6be4617c29bfb2ff` | 7 | Recent step-up authentication for evidence metadata listing |
| 34 | `9cc6935baf1b62df0f66065e024daab7343ffa1e4cb6dd99484ea5d10c5f1c30` | 6 | Legacy tenant backfill inventory coverage |
| 35 | `fd10aeaa63552d0a0c77a31fa33d376eaa63d83ba842925a0977c3bbe410fc34` | 6 | Null/malformed tenant-ID backfill coverage |
| 36 | `818e27d29e13512218ae6e1d7ff2700632a37ce54bcf06c24c7f9d033eafd2db` | 2 | All tenant-owned models included in backfill test inventory |
| 37 | `002e14c8e8732fc102d86488099082a6864f2cf8b75574ebd8cfc5ad70a8379e` | 2 | Raw MongoDB collection access constrained to migration function |
| 38 | `604b4929c87d02ddd28ade5ce9ea2427ae439f41398ddf959e84a9e8595758ce` | 3 | Unsafe tenant aggregation stages rejected, including nested facet pipelines |

ZIP entry counts include patch manifests and documentation where present; they are not source-file counts.

## 2. Manifest and parent-link verification

- **Round31 manifest** declares its base as `AMMB_Round30_Recovery_Candidate_Patch_2026-12-02.zip` with expected SHA-256 `a9df069e7f199c67efbda1f13078e8df3a3127967a57e426e95c9030b5d71210`.
- The exact Round30 source patch ZIP was not located in the inspected Library inventory. A checksum record and Round30 evidence documentation are present, but they do not supply the missing archive bytes.
- **Round32** names the Round31 ZIP as parent and its recorded parent SHA matches the retrieved Round31 ZIP. All seven manifest-listed payload files independently match declared sizes and SHA-256 hashes.
- **Round33** names the Round32 ZIP as parent and its recorded parent SHA matches the retrieved Round32 ZIP. The ZIP CRC passes; its patch manifest does not include per-file hashes.
- **Round34** identifies the Round33 candidate as its base. All five manifest-listed payload files independently match declared sizes and SHA-256 hashes.
- **Round35** identifies the Round34 patch as its base. All five manifest-listed payload files independently match declared sizes and SHA-256 hashes.
- **Round36, Round37 and Round38** are small sequential candidate deltas with no embedded patch manifest; their ZIP CRCs pass and their contents are summarized above. Their source notes explicitly state candidate-only scope and that canonical main was not modified by those rounds.

Round29 is also a missing predecessor in the Round30 lineage. Its checksum note records expected patch SHA-256 `7852bf0ba4b9129a40d0a5bbbc09274ff7f83b8b94209ca4843f57237fb87586`; the corresponding full Round29 patch archive was not located in the inspected Library inventory.

## 3. Security and operational significance

1. **Evidence storage (Round31):** symlink-aware evidence-root checks and evidence storage access hardening.
2. **Moderation evidence (Rounds32–33):** audit coverage for evidence access and recent step-up authentication for metadata listing; these are sensitive staff actions and should remain tenant-scoped and auditable.
3. **Tenant backfill completeness (Rounds34–36):** migration inventory must cover every tenant-owned model, including later model additions and null/malformed legacy tenant IDs.
4. **Raw Mongo access (Round37):** direct native collection access is an intentional privileged migration exception, not an ordinary service access pattern. Static source checks constrain it to the legacy migration function.
5. **Aggregation safety (Round38):** rejects collectionless/first-stage-only and global introspection stages such as `$geoNear`, `$search`, `$vectorSearch`, `$documents`, `$changeStream`, `$currentOp`, `$collStats`, `$indexStats`, `$planCacheStats`, `$listLocalSessions` and `$listSessions`, including nested `$facet` cases.

Recorded candidate suite progression includes Round31 268/268, Round33 271/271, Round34 272/272, Round35 273/273, Round36 274/274, Round37 275/275 and Round38 276/276 offline tests. These historical candidate test counts are not new runs against canonical main and do not prove a live database runtime.

## 4. Replay decision

Do not apply these deltas to Round20 or current `main` by filename or round number alone. They belong to a Round29 → Round30 → Round31 → … → Round38 lineage. The Round30 base archive bytes are missing, and the Round29 parent is also absent from the inspected inventory. Applying the later patches to a different source snapshot would silently fabricate lineage and could overwrite security-sensitive server code.

Required next steps:
1. Recover the exact Round29 and Round30 source patch archives, verify their expected SHA-256 hashes, and inspect their embedded manifests.
2. Reconstruct the Round31–Round38 working tree in a clean directory with exact parent-hash checks at each step.
3. Re-run the full offline suite after each patch and compare the reconstructed tree to Round20, Round23, Iteration16 and canonical main.
4. Reconcile security-sensitive server/index, evidence storage, tenant migration, aggregation and moderation behavior by path and test before any source promotion.

**Conclusion:** Round31–Round38 patch payloads are now preserved and integrity-checked, but the missing parent archives prevent safe replay. The lineage is documented rather than guessed. All 97 AMMB requirements remain **UNVERIFIED — NOT ACCEPTED**; production remains **NO-GO**.
