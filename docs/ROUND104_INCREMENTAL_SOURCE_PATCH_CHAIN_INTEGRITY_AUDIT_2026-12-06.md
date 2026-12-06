# Round104 — incremental source-patch chain integrity audit

**Audit date:** 6 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Production decision:** **NO-GO**  
**Scope:** inspect the recovered Round31–Round38 delta archives and reconcile their declared parent chain. No source changes were applied to the application candidate or GitHub `main`.

## 1. Recovered delta artifacts

| Round | SHA-256 | Delta entries | Parent evidence |
|---|---|---:|---|
| 31 | `cc3cb733fbd487725936b6255c41bbc4de78c859da6f7454506d827506aba947` | 7 | Manifest names missing Round30 patch and declares its SHA-256 |
| 32 | `3123e39d3e5053006e03d168a3e9a00315584121e91e2f65fbf7ddf5779cfda2` | 8 | Manifest parent hash matches recovered Round31 archive |
| 33 | `c3d01a4f486e290e4ce90a9644dd5a9bbc0c610ab828cccf6be4617c29bfb2ff` | 7 | Manifest parent hash matches recovered Round32 archive |
| 34 | `9cc6935baf1b62df0f66065e024daab7343ffa1e4cb6dd99484ea5d10c5f1c30` | 6 | Manifest names Round33 candidate; no explicit parent hash in manifest |
| 35 | `fd10aeaa63552d0a0c77a31fa33d376eaa63d83ba842925a0977c3bbe410fc34` | 6 | Manifest names Round34 patch |
| 36 | `818e27d29e13512218ae6e1d7ff2700632a37ce54bcf06c24c7f9d033eafd2db` | 2 | Report states clean Round35-derived candidate |
| 37 | `002e14c8e8732fc102d86488099082a6864f2cf8b75574ebd8cfc5ad70a8379e` | 2 | Report states Round36-derived candidate |
| 38 | `604b4929c87d02ddd28ade5ce9ea2427ae439f41398ddf959e84a9e8595758ce` | 3 | Report states Round37-derived candidate |

All eight ZIP payloads were materialized and their SHA-256 hashes recomputed. The manifests and patch notes support the sequential parent relationships from Round31 through Round38, with Round34's parent hash not explicitly declared.

## 2. Blocking gap

Round31 explicitly declares its base as:

- `AMMB_Round30_Recovery_Candidate_Patch_2026-12-02.zip`
- Expected SHA-256: `a9df069e7f199c67efbda1f13078e8df3a3127967a57e426e95c9030b5d71210`

That Round30 patch payload is not present in the inspected Library inventory or the 88.7 MB handoff bundle. The Round24–Round30 incremental source chain is also not fully represented by recovered patch payloads. Round30 verification evidence alone is not a source patch.

Therefore, although Round31–Round38 deltas are individually recoverable and their declared parent chain from Round31 onward is substantially corroborated, the complete Round23-to-Round38 candidate cannot be reconstructed or truthfully replayed from the available artifacts. Applying these deltas directly to Round23 would silently omit intervening changes and is rejected.

## 3. What the deltas contain

- Round31: evidence storage root-access boundary and evidence-storage regression tests.
- Round32: moderation evidence access audit, API changes, and package scripts.
- Round33: step-up authentication for moderation evidence metadata listing.
- Round34–35: legacy tenant backfill inventory completeness and null/malformed tenant ID handling.
- Round36: coverage for every tenant-owned Mongoose model in backfill inventory tests.
- Round37: regression guard restricting raw MongoDB collection access to the migration boundary.
- Round38: fail-closed tenant aggregation-stage safety for collectionless, global-introspection and first-stage-only MongoDB operators, including nested facets.

These are meaningful candidate improvements, but their source files cannot be promoted independently without the exact parent candidate and full regression context.

## 4. Required recovery

1. Recover the exact Round30 patch ZIP matching the declared SHA-256 above.
2. Recover any missing Round24–Round30 base/delta artifacts needed to prove the complete chain.
3. Verify Round34's parent candidate hash and each delta's file-level expected hashes.
4. Reconstruct Round38 in a clean workspace, run the complete offline suite, syntax checks, and manifest validation.
5. Continue recovery of Round39–Round43 full-source and patch payloads.
6. Keep all reconstructed candidates on isolated review branches; do not overwrite canonical governance-only `main`.

**Disposition:** Round31–Round38 patch bytes are recovered; full candidate reconstruction remains blocked by the missing Round30 base and earlier chain gaps. No source patch was applied. Production remains NO-GO; 0/97 requirements are production-certified.
