# Round285 — later patch lineage and exact payload audit

**Date:** 20 December 2026  
**Repository:** AMMBureau/ammbureau  
**Audited main commit:** `f8d6d6c55ce19e4611e40352f7d5ccce3899ef27`  
**Release decision:** **PRODUCTION NO-GO**

## 1. Current main and recent frontend CI

- PR [#219](https://github.com/AMMBureau/ammbureau/pull/219) merged Discover tab-scoped session persistence at `bc43531c34128e83b76d005ab99f37b15f46f4ad`.
- Post-merge frontend build/tests run [50602590473](https://github.com/AMMBureau/ammbureau/actions/runs/50602590473) passed, including committed-lockfile install, TypeScript/Vite build and frontend contracts.
- Post-merge recovery governance run [50602590434](https://github.com/AMMBureau/ammbureau/actions/runs/50602590434) passed, including tenant isolation and privacy contracts.
- PR #221 was closed as a duplicate of #219, not merged. Four of its five changed files are byte-identical to main; the only remaining difference was wording in an accessibility test name.
- PR [#223](https://github.com/AMMBureau/ammbureau/pull/223) merged the correction to Round283's post-merge CI record at `f8d6d6c55ce19e4611e40352f7d5ccce3899ef27`.

The Discover preference persistence is still preview-only. It does not save to authenticated member profiles or filter live server discovery.

## 2. Fresh source baseline revalidation

Fresh isolated offline reruns: Round20 **244/244**, Round23 **246/246**, Iteration16 **126/126** — **616 passed, 0 failed, 0 skipped** across three separate candidate suites. The exact archive hashes and path matrix are recorded in Round284 work evidence and prior Round277/Round250 reports.

All three recovered candidate `npm run build` commands again stopped before application compilation at `TS2688: Cannot find type definition file for 'vite/client'`. No dependencies were installed and no lockfile was fabricated. This is distinct from the currently passing frontend preview CI.

## 3. Round68 exact 322-file archive — still not recovered

The historical Round68 intake report declares:

- Candidate: `AMMB_Round68_Tenant_Lifecycle_Confirmation_2026-12-15.zip`.
- Expected SHA-256: `6c8f5c590530de712af8a65976239d2bee12c3a19946a701eb2e8a0961774ad4`.
- Expected extracted inventory: 322 files.
- Historical offline result: 306 passed; runtime preflight 0/15; no lockfile or live runtime.

The GitHub branch `docs/round68-candidate-intake-clean-main-2026-12-19` contains the intake report, Round184/Round186 checksum sidecars, Round61/63/67 patch diffs, Round118/123 candidate artifacts and evidence manifests. It does **not** contain the Round68 ZIP. The separate exhaustive 348-entry Library inventory and complete ZIP-name inventory did not locate the target. The 85-archive handoff bundle also contains no Round68 archive, and the repository has no release assets. A similarly named verification summary or older ZIP is not a substitute.

## 4. Round72–Round76: reports and branches exist; exact patches do not

Branches and reports exist for each round, but a fresh inspection of their `recovery/patches` directories found only the earlier Round61, Round63 and Round67 diffs. The Round85 recovery audit explicitly records that the exact Round72–Round76 patch payloads were not found. The reports' declared patch hashes are evidence, not the missing patch bytes:

| Round | Reported patch SHA-256 | Reported size | Exact patch file in inspected branch/Library? |
|---|---|---:|---|
| Round72 | `221466bd095f5f5a105e28c8147894fdba3df76fd92f230a4fe078b55d1851bd` | not recorded in report | No |
| Round73 | `bc61e4bcb9c59af2c46ccd90c295c690998efb723979a3b483a7fb02cb129fe4` | not recorded in report | No |
| Round74 | `431fdc8e6bc25c4955880ec3bd88dbcc0cc4108b09b04ada8e66a71b02700c4d` | 48,005 bytes | No |
| Round75 | `379a7b1ef9dc04ae0855ae15582d5a9481b3cc6d660c96e224ffaceb7c7ba7ee` | 2,456 bytes | No |
| Round76 | `6661457576ab444ebc73f5af686ab3f34cbd7879257815452a09547cc40150dd` | not recorded in report | No |

Do not reconstruct these historical patch files from prose or reuse their recorded hashes for newly created bytes. The earlier Round61/63/67 diffs are distinct artifacts and do not establish Round72–76 replay.

## 5. Round129–Round131: manifests and lineage evidence, not source payloads

### Round129

The branch `docs/round68-candidate-intake-clean-main-2026-12-19` contains `recovery/evidence/AMMB_Round129_Demo_Data_Cleanup_Manifest_2026-12-10.json`. It declares:

- Base Round23 archive SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.
- Required prior patch chain Round125–Round128 with declared hashes.
- Patch `AMMB_Round129_Demo_Data_Cleanup_Audit_Hardening_2026-12-10.patch`, 40,812 bytes, SHA-256 `e2d735db1a7d55162078781b05fadbedbb639ad9c194f7f2744ec8cfe9fca7e0`.
- Historical candidate claim: 276 offline tests passed; build TS2688; runtime preflight 0/15.

The manifest and report exist, but the exact Round129 patch file and the required Round125–Round128 source patch payloads are not in the inspected `recovery/patches` directory or the Library ZIP inventory. The historical sequential-replay claim cannot be independently replayed from the currently available exact bytes.

### Round130

The branch `recovery/round130-durable-audit-intents-evidence` contains `recovery/evidence/AMMB_Round130_Durable_Audit_Intents_Manifest_2026-12-10.json`. It declares patch size 55,521 bytes and SHA-256 `fee88248627b6d379c8843961f387be34713823b926f729ec3e20e8e011f81a7`, dependent on the missing Round129 patch. Its branch `recovery/patches` contains Round61/63/67 diffs and Round118 MAC patch chunks, but not the Round130 source patch. PR #59 remains documentation/evidence-only and explicitly partial: only three privileged workflows are migrated, no transactional coupling exists, and the legacy audit helper still swallows errors.

### Round131

The branch `recovery/round131-audit-lineage-reconciliation` contains the Round131 report and a Round129 manifest, but no Round131 source patch. Its finding is an unresolved conflict between Round98's claimed fail-closed audit helper and Round130's claim that the helper still catches and suppresses persistence errors. Preserve this as **UNRESOLVED — SOURCE LINEAGE CONFLICT**; do not infer which behavior is canonical without the exact parent/source payloads. PR #60 is documentation/evidence only.

## 6. Positive recovery leads: Round118 and Round123

Unlike the missing payloads above, the Round68 intake branch contains:

- `recovery/round118/round118-mac-demo-lifecycle.patch.gz.b64` (30,764 bytes; Git blob `1796b5fcde6351184111449cb373fd0326677fed`).
- `recovery/evidence/AMMB_Round118_MAC_Lifecycle_Manifest_2026-12-09.json`.
- `recovery/round118/ROUND123_ITERATION16_TENANT_HARDENING.patch` (8,051 bytes; Git blob `65dd39c0e7a0cb53684dcebfe0845155a4bd283a`).

The Round130/131 branches also preserve five chunked base64 parts for the Round118 MAC patch. Round118's recovery status records expected decoded patch SHA-256 `75231d450d2f0e3b20fbdaf6c25662369e29cdd68e22b0ee4e067295bcd98163`; Round123 is described as incremental to Round118. Round286 CI independently reassembled the five Round118 chunks, matched the full representation SHA-256, decompressed the patch and matched its declared size/SHA-256 and changed-path manifest, and verified the Round123 patch's exact Git blob identity. The Round118→Round123 chain has still not been replayed against a clean Round23 extraction. Do not promote until sequential source replay and offline tests pass. These artifacts do not substitute for Round72–76 or Round129–131.

## 7. Round161–Round163

No branch matching Round161, Round162 or Round163 was returned by the repository branch search, and no corresponding ZIP appeared in the exhaustive Library ZIP inventory. These payloads remain **NOT LOCATED**; candidate summaries or later-round artifacts must not be relabelled as them.

## 8. 85-archive handoff integrity

The preserved `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip` was independently checked: size 88,704,592 bytes; SHA-256 `86a89c83fd876396d5eadb708fc816469b84731081b740684976225f20d29171`; 85 nested archives; 90,086,297 nested bytes. All 85 matched the internal manifest's sizes and SHA-256 values and passed ZIP CRC validation (0 errors). It is an earlier handoff collection and does not contain the later exact payloads listed above.

## 9. Next safe execution order

1. Decode and independently verify the Round118 compressed patch against its manifest, then replay Round118 and Round123 sequentially on a fresh exact Round23 extraction; compare every changed file and rerun all focused/offline tests.
2. Recover exact Round72–Round76, Round125–Round130 and Round161–Round163 patch bytes from their original storage or verified source; never recreate and relabel missing historical artifacts.
3. Resolve Round98/Round130 audit-helper behavior from exact source trees; design global audit integrity around transaction/outbox semantics rather than treating selected pending intents as completion.
4. Reconcile all source deltas with the existing Round207/Round244 per-path decisions and current `main`; preserve later tenant-query/demo metadata hardening.
5. Integrate only reviewed, exact, replayable source changes on a dedicated branch; pass clean dependency install, complete build, disposable MongoDB/API, authenticated browser E2E and failure-injection acceptance.
6. Complete autonomous-agent lifecycle and MAC/MAD control plane in authenticated staging, followed by backup/restore and rollback verification.

**PRODUCTION: NO-GO.** The 97-requirement register remains **0/97 production-certified**. Do not commit credentials, private member data, connection strings or secret values.
