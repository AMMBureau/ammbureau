# AMMB Round167 — exhaustive recovery archive inventory and parent-chain gaps

**Date:** 11 December 2026  
**Repository:** AMMBureau/ammbureau  
**Disposition:** recovery evidence only; no application-source import or production approval.

## Inventory procedure and result

The Library was recursively listed for ZIP and patch files, including pagination. The complete handoff bundle was materialized and independently inspected with ZIP CRC validation. The complete handoff bundle is 88,704,592 bytes, SHA-256 `86a89c83fd876396d5eadb708fc816469b84731081b740684976225f20d29171`; it contains 89 entries, including the 85 original project archives and handoff inventory. ZIP integrity passed.

The 85-archive manifest contains no Round29 or Round30 recovery source archive, no Round67/68 source archives and no Round129/130/131 patch payloads. The separate Library ZIP inventory likewise exposes Round30 verification evidence and Round31–38 patch/evidence ZIPs, but no Round30 source ZIP or Round67/68/129–131 source patch ZIPs.

## Round30 — exact evidence and chain

Round30 checksum sidecar records:
- Expected source archive: `AMMB_Round30_Recovery_Candidate_Patch_2026-12-02.zip`
- Expected SHA-256: `a9df069e7f199c67efbda1f13078e8df3a3127967a57e426e95c9030b5d71210`
- Verification-evidence ZIP SHA-256: `d5844852c1a5e93719428c5c50766e151b63122fa459ce6f3a9f54fb7c328a28`

The evidence ZIP CRC passes and contains logs, a patch manifest and the Round30 report; it does not contain the Round30 application source archive.

Round30 manifest identifies its parent:
- Round29 archive: `AMMB_Round29_Recovery_Candidate_Patch_2026-12-02.zip`
- Parent SHA-256: `7852bf0ba4b9129a40d0a5bbbc09274ff7f83b8b94209ca4843f57237fb87586`

Round29 evidence manifest in its verification ZIP identifies its parent:
- Round28 archive: `AMMB_Round28_Recovery_Candidate_Patch_2026-12-02.zip`
- Parent SHA-256: `c60f3fa2132c971dc6dfbb8e8159fbaeba0ea243257e68c303fb0fd30e5a83f0`

Neither the Round29 nor Round28 source archive is present in the recovered Library ZIP inventory or the complete handoff bundle. The missing chain therefore begins before Round30; the exact Round30 archive cannot be recreated by renaming evidence or synthesizing files.

Round30 manifest records 10 changed paths, with exact SHA-256 values:
- `.env.example`: `056964bd1b3681ceb28d65342ab7f618d9c17d6248e371e3438a35e306d83887`
- `docs/API.md`: `7f8917c4ccf9a74646f64467e8519f9ea4a49ce13f5644be9b3201c966457f97`
- `docs/DEMO_DATA_AND_AUTONOMOUS_TESTING.md`: `f057cef724cbcedde8ae3b22f2cd733717740faec7805d3133b030e22e141e55`
- `docs/IMPLEMENTATION_STATUS.md`: `eeddf4315ca24f6ca425d84d101a0050ab4d2f3b8d13386168959c14e4caf247`
- `docs/INDEX.md`: `416805564e7be5153dd3a184fdf8a79949eed0336e43c17f7984e35179171388`
- `scripts/evidence-storage-reconciliation-tests.mjs`: `04ec4643d57c18127baf87876248c7148bad1955ec4f7e2d8e74b841bd588c2d`
- `server/evidenceStorage.mjs`: `fa7f524ca864ea9185e555f01df1cd0007dbca6fdd2b4d4beb89f7d7f33a7de2`
- `server/evidenceStorageAudit.mjs`: `6c68d52be17c6c62257a1d118704fbfe86207491d3e6f5e8ac38948b55b17223`
- Round30 report appears twice in the manifest under root and docs paths, same content hash `4e2eb078d256df56abb988158260b0e70c21de923a6a2fcc9674a09089f9fd1f`.

The Round30 report describes symlink-root rejection, adapter storage-key validation, and restoration of the hidden `.env.example` file. Historical test claims are preserved as evidence only.

## Round31–38

The Round31 source patch ZIP is present and CRC-valid (SHA-256 `cc3cb733fbd487725936b6255c41bbc4de78c859da6f7454506d827506aba947`). Its manifest explicitly pins the missing Round30 parent SHA above. Round32 and Round33 manifests pin their immediate parents; Round34–38 payloads are present but do not repair the missing Round30 ancestry. They are not replayed onto Round23.

## Round67/68

Only `ROUND68_VERIFICATION_SUMMARY.md` was found. It identifies the Round67 candidate SHA-256 as `ee47a3d6ebac30b5d79368cffa769ffeebcdb6fffa63d72dca1406cec1e527e2` and records a 106-route inventory refresh plus 251 offline tests. Neither the Round67 candidate archive nor Round68 source patch archive is present in the exhaustive ZIP inventory. The summary is not source payload.

## Round129–131

Earlier handoff references identify:
- Round129 patch: 40,812 bytes, SHA-256 prefix `e2d735db`.
- Round130 patch: 55,521 bytes, SHA-256 prefix `fee88248`.
- Round130 reverse-patch check text: 35 bytes, says only “PASS”.

The full payloads and complete hashes are not present in the Library ZIP inventory. Round131 lineage evidence is incomplete. The brief reverse-patch check is not proof of patch contents, parent commit, or replayability.

## Canonical GitHub state

The current main branch remains docs-only for the recovery work. Checks previously confirmed these application entry points are absent from main: `package.json`, `src/App.tsx`, `server/index.ts`. Round166 is a separate Round23-derived candidate and its source patch is not merged. PR #64 is documentation-only and remains open; it contains no app source.

## Safe next actions

1. Request/recover the original Round28–30 source archives and exact Round67–68/129–131 payloads from the original handoff location or producer.
2. Verify every recovered archive against the recorded SHA-256 before extraction.
3. Reconstruct parents in order, comparing each changed path to its declared base.
4. Do not cherry-pick or replay Round31–38 or Round166 onto main until the missing parent chain is reconciled.
5. Build a provenance ledger for each final file and only then create the application integration branch.
6. Restore dependencies from a reachable registry or trusted cache; generate a lockfile only from a successful, reproducible install.
7. Complete disposable MongoDB/API/browser, tenant-negative, MFA/step-up, moderation evidence, erasure, MAC demo-data, backup/restore and deployment acceptance.

**Release decision: NO-GO.** The archive inventory is more complete, but source lineage, runnable canonical application integration, dependencies, runtime and production acceptance remain unresolved.
