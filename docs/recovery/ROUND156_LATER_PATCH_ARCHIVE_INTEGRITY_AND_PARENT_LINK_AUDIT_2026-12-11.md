# Round156 — later patch archive integrity and parent-link audit

**Date:** 11 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Disposition:** patch artifacts verified in isolation; no candidate replay or application integration.

## Verified archive payloads

The preserved Round31–Round38 candidate patch ZIPs were materialized and checked independently.

| Round | ZIP SHA-256 | ZIP CRC | Payload/manifest verification |
|---|---|---|---|
| 31 | `cc3cb733fbd487725936b6255c41bbc4de78c859da6f7454506d827506aba947` | PASS | 7 entries match the path-only Round31 manifest |
| 32 | `3123e39d3e5053006e03d168a3e9a00315584121e91e2f65fbf7ddf5779cfda2` | PASS | 7/7 payload sizes and SHA-256 match manifest |
| 33 | `c3d01a4f486e290e4ce90a9644dd5a9bbc0c610ab828cccf6be4617c29bfb2ff` | PASS | 7 entries match path-only Round33 manifest |
| 34 | `9cc6935baf1b62df0f66065e024daab7343ffa1e4cb6dd99484ea5d10c5f1c30` | PASS | 5/5 payload sizes and SHA-256 match manifest |
| 35 | `fd10aeaa63552d0a0c77a31fa33d376eaa63d83ba842925a0977c3bbe410fc34` | PASS | 5/5 payload sizes and SHA-256 match manifest |
| 36 | `818e27d29e13512218ae6e1d7ff2700632a37ce54bcf06c24c7f9d033eafd2db` | PASS | 2 delta entries; no embedded patch manifest |
| 37 | `002e14c8e8732fc102d86488099082a6864f2cf8b75574ebd8cfc5ad70a8379e` | PASS | 2 delta entries; no embedded patch manifest |
| 38 | `604b4929c87d02ddd28ade5ce9ea2427ae439f41398ddf959e84a9e8595758ce` | PASS | 3 delta entries; no embedded patch manifest |

ZIP CRC and internal payload integrity do not establish that a patch can be replayed against an unavailable parent tree.

## Parent-chain findings

- Round31 manifest declares base candidate `AMMB_Round30_Recovery_Candidate_Patch_2026-12-02.zip` with SHA-256 `a9df069e7f199c67efbda1f13078e8df3a3127967a57e426e95c9030b5d71210`. The exact Round30 candidate ZIP is absent from the recovered Library ZIP inventory.
- Round32 declares Round31 archive SHA-256 `cc3cb733...`, matching the independently calculated Round31 archive hash.
- Round33 declares Round32 archive SHA-256 `3123e39d...`, matching the independently calculated Round32 archive hash.
- Round34 declares Round33 candidate as its base. Its five payload files match their declared sizes and SHA-256 values; its manifest does not encode a parent archive hash.
- Round35 declares Round34 patch as its base. Its five payload files match their declared sizes and SHA-256 values; its manifest does not encode a parent archive hash.
- Round36, Round37 and Round38 are small delta archives without embedded patch manifests. Their accompanying audit documents describe them as sequentially derived from Round35, Round36 and Round37 respectively. These descriptions are evidence of declared lineage, not cryptographic parent verification.

Therefore, the preserved later sequence is **Round31 → Round32 → Round33 → Round34 → Round35 → Round36 → Round37 → Round38**, but its Round30 parent is missing. It cannot be replayed onto Round23 or treated as a standalone cumulative source snapshot.

## Round31–38 security changes represented by the deltas

- Round31: encrypted evidence storage root access hardening.
- Round32: moderation evidence metadata/file access audit coverage.
- Round33: recent step-up authentication for moderation evidence metadata listing.
- Round34: legacy tenant backfill inventory coverage.
- Round35: null and malformed tenant ID backfill safety.
- Round36: complete tenant backfill model coverage tests.
- Round37: confines raw MongoDB collection access to the explicit legacy migration.
- Round38: rejects unsafe tenant aggregation stages and tenant ownership mutation patterns.

These improvements must be preserved when the missing parent chain is recovered. The archive deltas have not been executed against a clean full application candidate in this audit.

## Next safe recovery actions

1. Recover the exact Round30 candidate archive and verify SHA-256 `a9df069e...`; also recover the exact Round24–Round29 patch parents.
2. Replay Round24–Round30 in their declared parent order and validate each patch's payload hashes and offline tests.
3. Replay Round31–Round38 in order, retaining the verified security changes above.
4. Run the complete offline suite after each patch, then restore dependencies/lockfile and run clean builds and disposable runtime acceptance.
5. Integrate only after source lineage, build, database/API, browser, tenant isolation, moderation, privacy and deployment gates pass.

**Production remains NO-GO.** No application source was merged into canonical `main`.