## Round118 — MAC demo-data lifecycle reconstruction (9 December 2026)

- Created a newly named Round23-derived candidate patch; it does not claim historical Round72–Round76 replay.
- Added tenant-persisted demo generation and visibility settings, MAC settings API/UI, hidden-demo query/aggregation filtering, strict intent/completion audits, schema-driven tenant-model cleanup, evidence-object deletion before metadata and cleanup remainder checks.
- Candidate validation: 254/254 offline contract tests; 71/71 JS syntax checks; clean patch replay on a fresh Round23 extraction.
- Full build blocked by TS2688 missing `vite/client`; runtime preflight 0/15; MongoDB/API/browser acceptance not verified.
- Exact patch hash: `75231d450d2f0e3b20fbdaf6c25662369e29cdd68e22b0ee4e067295bcd98163`; five compressed patch parts, manifest and replay instructions are under `recovery/patches/round23/` and `recovery/evidence/`.
- Candidate-only, not integrated into canonical `main`. Production remains **NO-GO**; 0/97 requirements production-certified. See [Round118 report](docs/ROUND118_MAC_DEMO_DATA_LIFECYCLE_RECONSTRUCTION_2026-12-09.md).

## Latest operational status matrix — Round117 (9 December 2026)

- [Round117 operational status matrix](docs/ROUND117_OPERATIONAL_STATUS_MATRIX_2026-12-09.md) classifies components as FULLY OPERATIONAL, PARTIALLY OPERATIONAL, NOT OPERATIONAL, or BLOCKED / NOT VERIFIED.
- Repository documentation/recovery governance and its documentation-only CI are operational. **No application feature is certified fully operational on canonical main.**
- Candidate-only implementation evidence is explicitly separated from live application operation. Round74/76 MAC reports exist, but exact patch payloads remain unavailable for independent replay.
- Application source remains absent from canonical main; clean dependency installation/build, MongoDB/API runtime, browser E2E, security/privacy and production release gates remain blocked or unverified. **Production remains NO-GO; 0/97 requirements are production-certified.**

## Latest repository verification — 10 December 2026

- During this status refresh, GitHub Actions run #267 (“AMMB recovery governance checks”) completed successfully.
- Its only job is `Recovery documentation invariants`. This workflow validates recovery-documentation invariants only; it is not an application build, application test suite, MongoDB/API runtime test or production certification.

---

## Machine-readable 97-row evidence matrix — 10 December 2026

- Added `recovery/evidence/AMMB_97_REQUIREMENT_SOURCE_CROSSWALK_ROUND23_2026-12-10.json`.
- Independently fetched and parsed the committed JSON: 97 unique requirement IDs, 97 source/test mapping records, 90 unique candidate file hashes and one isolated AMMB-075 patch record.
- The JSON identifies Round23 as the candidate source and explicitly records `canonical_main.application_source_integrated=false`. It is not an acceptance or production-readiness claim.

---

## Round116 — complete initial 97-requirement candidate crosswalk — 10 December 2026

- Completed initial source/test mapping for all 97 original backlog IDs: P0 AMMB-001–026 (Round113), P1 AMMB-027–082 (Round115), P2 AMMB-083–097 (Round116).
- Mapping includes exact Round23 candidate paths, key file SHA-256 values, relevant tests, and explicit no-source/partial assessments.
- This completes the initial crosswalk, **not implementation acceptance**. All 97 remain UNVERIFIED — NOT ACCEPTED; no row is production-certified.
- Major absent capabilities include compatibility/likes, chat/chaperone messaging, member media lifecycle, payment/subscription lifecycle, usage quotas, support, custom domains and dedicated data-region routing. Build/runtime/tenant isolation/privacy/backup gates remain open.
- See [Round116](docs/ROUND116_P2_REQUIREMENTS_083_097_ROUND23_SOURCE_MAPPING_2026-12-10.md). Production remains **NO-GO**.

---

## Round115 — P1 requirements source mapping — 10 December 2026

- Mapped AMMB-027–AMMB-082 to Round23 source/test paths and key file SHA-256 values.
- Combined with Round113, **82/97** requirements now have an initial candidate crosswalk; the remaining **15 P2** requirements still need mapping.
- Major missing product areas: compatibility/likes, chat/chaperone messaging, voice/video, member media lifecycle, partner directory and service catalog. Existing profile, Wali, verification, moderation, notifications, chapter/event, Nikah/Mahr and counseling flows are partial or candidate-only.
- All 82 remain unaccepted pending build/runtime evidence. See [Round115](docs/ROUND115_P1_REQUIREMENTS_027_082_ROUND23_SOURCE_MAPPING_2026-12-10.md). Production remains **NO-GO**.

---

## Round114 — Nikah checklist candidate defect fix — 10 December 2026

- Found and corrected an undefined schema identifier in Round23 `server/models/NikahChecklist.ts` (`NikahChecklistSchema` → `ChecklistSchema`).
- Patch and exact original/corrected hashes are preserved in [Round114](docs/ROUND114_ROUND23_NIKAH_CHECKLIST_SCHEMA_IDENTIFIER_FIX_2026-12-10.md) and `recovery/patches/round23/nikah-checklist-schema-identifier.patch`.
- Corrected isolated candidate: 246/246 offline tests, 71/71 syntax checks, zero remaining undefined-symbol diagnostics.
- Full build still blocked by TS2688; runtime preflight 0/15. Candidate-only; production remains **NO-GO**.

---

## Round113 — P0 candidate source mapping — 10 December 2026

- Mapped original backlog requirements AMMB-001–AMMB-026 to exact Round23 source/test paths and SHA-256 values.
- Identified material gaps: tenant data-region metadata is not dedicated data routing; tenant identity federation has no source; CSRF implementation was not found; audit persistence is best-effort; tenant-wide erasure and migration safeguards are incomplete.
- All 26 remain unaccepted; 71 remaining requirement rows still need row-level mapping. See [Round113](docs/ROUND113_P0_REQUIREMENTS_001_026_ROUND23_SOURCE_MAPPING_2026-12-10.md).
- Round23 remains candidate-only; production remains **NO-GO**.

---

# AMMB Recovery Status — live update 10 December 2026

- PR #46 merged successfully into `main` (merge commit `251f19e3aca524bef12d7df49cf51982fda889d0`). It adds the 97-original-requirement register, 26-workstream/7-phase reconciliation and Round111 archive replay evidence.
- The register uses the exact 97 requirement names and acceptance criteria from the original implementation backlog. All 97 remain UNVERIFIED — NOT ACCEPTED until row-level candidate source/hash and runtime evidence is mapped. Issue [#47](https://github.com/AMMBureau/ammbureau/issues/47) tracks that mapping.
- Round111 freshly verified Round20/Round23 archive lineage and reran Round23 offline tests (246 passed) and syntax checks (71 passed). Round24's 17-file manifest is present, but its source payload is absent; do not replay later patches across that gap. See [Round111](docs/ROUND111_ROUND20_ROUND23_ARCHIVE_REPLAY_AND_ROUND24_SOURCE_GAP_2026-12-10.md).
- Round112 freshly confirms Round23 runtime preflight **0/15**, build failure TS2688 for missing `vite/client`, npm registry `ECONNREFUSED`, no lockfile, and unavailable Docker/Podman/MongoDB/ClamAV tools. See [Round112](docs/ROUND112_ROUND23_RUNTIME_PREFLIGHT_AND_BUILD_BLOCKER_RECHECK_2026-12-10.md).
- GitHub main remains recovery/governance-only: no root application `package.json`, backend `server/` tree, frontend `src/` tree or lockfile. No application source was imported into main.
- Documentation governance Actions run #201 and latest main run #204 succeeded; they validate recovery documentation only, not application build/runtime.
- Source recovery issue [#30](https://github.com/AMMBureau/ammbureau/issues/30) and dependency/build issue [#6](https://github.com/AMMBureau/ammbureau/issues/6) remain open. Production remains **NO-GO**.

---

## Round110 — Round29 branch-copy verification — 6 December 2026

- Fetched both preserved Round29 source files back from PR #43 and independently re-hashed their UTF-8 bytes. Both exact byte sizes and SHA-256 hashes match the Round29 manifest.
- This verifies only the two preserved branch copies. Six of eight Round29 patch files and the exact Round28 parent archive remain unavailable; the fragment is not a complete or executable application patch.
- PR #43 remains draft and must not be merged or cherry-picked as application source. No application source has been integrated into `main`.
- The latest implementation-status and documentation-index entries point to the Round110 verification report. Production remains **NO-GO**.
- Full evidence: [Round110 branch-copy SHA-256 verification](docs/ROUND110_ROUND29_BRANCH_COPY_SHA256_VERIFICATION_2026-12-06.md).

---

# AMMB Recovery Status — current reconciliation 6 December 2026

## Round107 — Round24 evidence and source payload examination — 6 December 2026

- Inspected the 17,446-byte Round24 verification ZIP. It contains the patch manifest, checksums, historical test/runtime/build logs and report, but no changed source files or nested patch ZIP.
- Round24 manifest confirms Round23 parent archive SHA `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`; expected Round24 patch SHA is `9e0c248e136e7910770461d0cc0ead72d92d7a45d8857c59af09342b46662d9f`; it lists 17 changed-file entries.
- Historical Round24 test log reports 256 passed, 0 failed, 0 skipped, but cannot be independently replayed without the missing patch source. Runtime 0/15 and TS2688 build blocker are recorded; empty syntax log is not a syntax pass.
- Round24 remains the earliest missing source patch. Do not infer or synthesize its source from manifests/logs; do not apply later deltas directly to Round23.
- Full evidence: [Round107 Round24 evidence and payload examination](docs/ROUND107_ROUND24_EVIDENCE_AND_SOURCE_PAYLOAD_EXAMINATION_2026-12-06.md).

---


## Round106 — Round20 base to Round23 candidate integrity verification — 6 December 2026

- Recovered exact Round20 base archive SHA-256 `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`; Round23 candidate SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.
- Round23 patch manifest's base hash matches the recovered base archive. File comparison: 233 base files, 231 byte-identical, 2 replacements matching manifest hashes, and the added test file matches its declared hash. No missing base file or undeclared source modification.
- Two supplemental docs in the Round23 archive are not enumerated in the patch manifest; they are recorded as supplemental/unmanifested additions rather than silently included in the declared patch.
- Both ZIPs passed path traversal, duplicate-path and symlink checks; high-confidence embedded-secret pattern scan returned 0 findings.
- Fresh Round23 tests: **246 passed, 0 failed**; syntax: **71 checked, 0 errors**. Runtime preflight 0/15; build blocked by TS2688 missing `vite/client`.
- Full evidence: [Round106 candidate integrity verification](docs/ROUND106_ROUND20_TO_ROUND23_CANDIDATE_INTEGRITY_VERIFICATION_2026-12-06.md).

---


## Round105 — complete Library source-artifact inventory — 6 December 2026

- Exhausted the recursive Library listing: **344 entries**, no remaining cursor.
- Confirmed the earliest missing patch after Round23 is Round24 (expected SHA-256 `9e0c248e136e7910770461d0cc0ead72d92d7a45d8857c59af09342b46662d9f`). Round24–Round30 source patch payloads are absent.
- Round25/26/27/29/30 verification archives are evidence-only; they do not contain complete patch source payloads. Round30 manifest lists ten changed files, but its evidence ZIP contains the manifest/report/logs, not those source files.
- Round39–Round43 full-source and patch ZIP payloads are absent, although checksum and some manifest metadata exist. Round42's 300-test claim remains historical metadata, not independently replayed.
- The only confirmed source-bearing archive groups are Round20, Round23, and Round31–Round38 patches.
- Full evidence: [Round105 complete Library source-artifact inventory](docs/ROUND105_COMPLETE_LIBRARY_SOURCE_ARTIFACT_INVENTORY_2026-12-06.md).

---


## Round104 — incremental source-patch chain integrity audit — 6 December 2026

- Recovered and independently SHA-256 checked Round31–Round38 delta ZIPs (7, 8, 7, 6, 6, 2, 2 and 3 entries respectively).
- Round32's declared base hash matches Round31; Round33's declared base hash matches Round32; Round34–38 parent lineage is described in manifests/patch notes, with Round34's exact parent hash not explicitly stated.
- Round31 requires `AMMB_Round30_Recovery_Candidate_Patch_2026-12-02.zip` with expected SHA-256 `a9df069e7f199c67efbda1f13078e8df3a3127967a57e426e95c9030b5d71210`. That payload and earlier Round24–30 chain artifacts are not present in the inspected Library/handoff inventory.
- Applying Round31–38 directly to Round23 would omit intervening changes; no such unsafe replay was performed.
- Full evidence: [Round104 patch-chain integrity audit](docs/ROUND104_INCREMENTAL_SOURCE_PATCH_CHAIN_INTEGRITY_AUDIT_2026-12-06.md).

---


## Round103 — fresh candidate replay and Git branch audit — 6 December 2026

- Freshly re-extracted and replayed Round23 archive SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`: **246 offline tests passed, 0 failed, 0 skipped**; **71 JS/MJS/CJS syntax files**, 0 errors.
- Fresh Round23 build remains blocked by TS2688 missing `vite/client`; runtime preflight is **0/15**, missing lockfile and project dependencies, and npm registry DNS fails with ECONNREFUSED.
- Audited current GitHub branches: Round47, Round56 and audit-integrity candidate branches are documentation/recovery-only; `main` reports `protected=false`. PR #37 remains draft and is not merge-eligible.
- Inspected the 88.7 MB complete handoff bundle (89 entries, 85 historical source/research archives): it does not contain Round41/42/43 full-source or patch ZIP payloads. Related checksum/manifest metadata is not source payload evidence.
- No application source was imported into `main`; 97-row requirement inventory remains **0/97 production-certified**.
- Full evidence: [Round103 report](docs/ROUND103_FRESH_CANDIDATE_REPLAY_AND_BRANCH_AUDIT_2026-12-06.md).

---


## Round102 — source candidate reproduction and lineage reconciliation — 6 December 2026

- Verified the Round20 archive SHA-256 `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`; fresh tests: **244 passed, 0 failed**; syntax: **70 files, 0 errors**.
- Verified the Round23 patch SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`; its source manifest paths and declared patch hashes matched. Fresh tests: **246 passed, 0 failed**; syntax: **71 files, 0 errors**.
- Re-tested Iteration16 archive SHA-256 `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`; fresh tests: **126 passed, 0 failed**; syntax: **29 files, 0 errors**.
- Round20/Iteration16 comparison: 114 shared paths, 66 byte-divergent shared paths, 119 Round20-only and 49 Iteration16-only. No wholesale overlay is safe.
- Round23 runtime preflight: **0/15 passed, 15 blocked**; build remains blocked by TS2688 missing `vite/client`; no dependency lockfile, MongoDB/API or browser runtime.
- Round42 manifest/checksum metadata reports 300 offline tests, but the named Round42 full-source and patch ZIP payloads were not present in the current Library ZIP inventory for independent replay.
- No application source was imported into `main`. Preserve the candidate lineages; production remains **NO-GO**, 0/97 production-certified.
- Full evidence: [Round102 report](docs/ROUND102_SOURCE_CANDIDATE_REPRODUCTION_AND_LINEAGE_RECONCILIATION_2026-12-06.md).

---

## Current live GitHub state — Round100, 5 December 2026

## Current live GitHub state — Round100, 5 December 2026

- Audited `main` head: `cba15ded911f654dc629901b103cce3c0e70f6c3`, commit message `docs(recovery): record Round99 audited transactions`.
- Recursive tree: **107 entries**; no root `package.json`, `server/` application tree, frontend `src/` tree, or dependency lockfile.
- One open PR: #37, draft documentation/design only, not merge-eligible.
- Six open issues: #1, #3, #4, #6, #30, and #32.
- Latest Actions run #131 passed the recovery-documentation workflow only; it does not build or test an application.
- Branch-protection endpoint returned HTTP 403 to the connected integration; current branch protection and required checks remain unverified. Administrator verification under issue #1 is required.
- Round99 candidate evidence is recorded below. It is isolated candidate evidence, not canonical application source integration.
- Full details and disposition: [Round100 live repository reconciliation](docs/ROUND100_LIVE_REPOSITORY_RECONCILIATION_2026-12-05.md).

---

## Round89 continuation — 5 December 2026

- Isolated Round89 candidate: `AMMB_Round89_Candidate_Patched_2026-12-05.zip`; SHA-256 `dde23cb80521c6aac1048eba1f7634a45f760d8b1fc4f6a89b02f1b80f7dceb0`.
- Implemented MAC demo-cleanup retry recovery: partial deletion resumes; a missing completion audit can be finalized after all tracked rows are gone; tracked demo model/AuthToken counts must be zero before success; already-completed batches are recognized; residual rows trigger cleanup recovery audit.
- Round89 full offline suite: 268 passed, 0 failed, 0 skipped. JavaScript/MJS syntax checks: 75 passed.
- Cleanup recovery is audit-marker based, not a transactional outbox or atomic distributed lock. Live MongoDB failure-injection, process-crash and concurrency tests remain required.
- Build remains blocked by missing `vite/client`; runtime preflight 0/15; project dependencies and lockfile missing; Docker/Podman/MongoDB/ClamAV tools unavailable; npm registry DNS/connectivity unavailable.
- Round89 remains isolated and has not been integrated into `main`. The live repository tree still contains recovery/docs/scripts only, with no root `package.json`, `server/` application tree or frontend `src/` tree.
- The Round89 report was posted to issues [#4](https://github.com/AMMBureau/ammbureau/issues/4) and [#6](https://github.com/AMMBureau/ammbureau/issues/6). Production remains **NO-GO**.

## Round90 continuation — 5 December 2026

- Isolated Round90 candidate archive: `AMMB_Round90_Candidate_Patched_2026-12-05.zip`; SHA-256 `d949a3fcd0f41b5f0467e6959e871368ff9f38535a6adf40455685ab056f7d78`.
- Added tenant-scoped `DemoCleanupLease` model with unique `{ tenantId, batchId }` index, explicitly included in startup `createIndexes()` before `schemaReady`.
- MAC cleanup now atomically claims a per-tenant/per-batch 15-minute lease, renews it every 60 seconds, returns retryable 409 on competing claim, fences later destructive steps after renewal loss, and releases only with its owner token.
- Round90 offline suite: 273 passed, 0 failed, 0 skipped; focused cleanup/recovery/lease suite: 19 passed; JS/MJS syntax checks: zero errors; package.json valid. Patch dry-run against Round89 baseline passed.
- No live MongoDB verification of index creation, atomic contention, lease renewal, crash recovery or multi-replica behavior. Lease is bounded coordination, not a distributed transaction or transactional outbox.
- Build remains blocked by missing `vite/client`; runtime preflight 0/15; dependencies and lockfile missing; Docker/Podman/MongoDB/ClamAV tools unavailable; npm registry DNS/connectivity blocked.
- Round90 remains an isolated candidate; no application source was pushed to `main`. Production remains **NO-GO**.
- Round90 implementation details were posted to issues [#4](https://github.com/AMMBureau/ammbureau/issues/4) and [#32](https://github.com/AMMBureau/ammbureau/issues/32).

## Historical archive recovery snapshot — 2 December 2026

## Summary

The repository was initially recovered with a README notice while application source remained in multiple ZIP snapshots. The refreshed handoff now preserves 85 distinct original project archives and includes a provenance inventory and source-conflict report. The full application source tree is still **not verified as committed to this repository**.

## Verified archive evidence

- Distinct original archives: 85
- ZIP CRC/integrity failures: 0
- File entries across archives (including repeated paths): 10,931
- Distinct normalized paths: 376
- Paths with divergent SHA-256 versions: 143
- Paths appearing in only one archive: 55

These archives are historical source snapshots, not one ready-to-import application tree. Do not overlay them by filename or date. See [Source Archive Reconciliation](docs/SOURCE_ARCHIVE_RECONCILIATION_2026-12-02.md) and [Archive Comparison and Reproduced Tests](docs/ARCHIVE_COMPARISON_AND_REPRODUCED_TESTS.md).

## Test evidence

The separately extracted Round 20 archive passed its offline Node test command: 244 passed, 0 failed, 0 skipped, using Node.js v22.16.0 and npm v10.9.2. This is archive-specific offline contract evidence only. It is not a full integration test, production build, or live service verification.

## What remains unverified or blocked

- Canonical source selection and provenance-tracked reconciliation of divergent files.
- Full application source import to GitHub.
- Reproducible dependency installation, lockfile and frontend/backend builds.
- MongoDB runtime, migrations, API startup and live health checks.
- Live tenant isolation, authorization, CSRF, MFA/step-up and moderation/evidence tests.
- Privacy erasure, retention and backup/processor propagation.
- MAC-controlled synthetic demo-data enable/disable/hide/delete lifecycle.
- Notification delivery/retry, billing/entitlement runtime, browser E2E, accessibility, deployment, monitoring and backup/restore.

## GitHub repository status

- Recovery, audit and reconciliation documentation is committed.
- The repository default branch is `main`.
- No open pull requests were returned by the latest check.
- Full application source import: **NOT DONE / NOT VERIFIED**.
- Production readiness: **NO-GO**.

## Import and release checklist

- [ ] Select an authoritative source baseline and preserve file-level provenance.
- [ ] Resolve all divergent security, tenancy, privacy, moderation, demo-data and dependency files.
- [ ] Build a separate candidate tree; do not overwrite source archives.
- [ ] Reconcile package manifests and lockfiles as a compatible set.
- [ ] Run offline tests against the exact candidate.
- [ ] Run clean dependency install, frontend/backend build and typecheck.
- [ ] Verify disposable MongoDB, API, migrations and live security/tenant boundaries.
- [ ] Verify privacy erasure, evidence quarantine, notification delivery and MAC demo-data lifecycle.
- [ ] Complete browser E2E, accessibility, deployment, monitoring and restore drills.
- [ ] Commit and verify the complete application source tree.
- [ ] Update roadmap/module counts only from the canonical tree and exact tested commit.

Never mark AMMB production-ready until all required gates have passed.


## Round91 continuation — 5 December 2026

- Isolated Round91 candidate archive: `AMMB_Round91_Candidate_Patched_2026-12-05.zip`; SHA-256 `af617627f89d22b6e0bdb30dd80f7f45d840b2bca5147775f27a4980ed4eed57`.
- Round91 patch: `AMMB_Round91_Changes.patch`; SHA-256 `bcf3a0bedd4bd0b29772924f76c1a0685dfe2068a29aab83dfd498805b261abf`; patch dry-run against the Round90 candidate passed.
- Strengthened MAC demo cleanup: each destructive boundary now performs a fresh tenant+batch+owner-token check against an unexpired lease and renews it; heartbeat overlap is prevented. The heartbeat is treated as a liveness aid rather than the authoritative ownership fence.
- Round91 full offline suite: **273 passed, 0 failed, 0 skipped**. JavaScript/MJS syntax checks passed with zero errors.
- Build remains blocked by `TS2688: Cannot find type definition file for 'vite/client'`. Runtime preflight remains **0/15 passed; 15 blocked** because project dependencies and lockfile are absent, Docker/Podman/MongoDB/ClamAV tools are unavailable, and npm registry connectivity is blocked (`ECONNREFUSED`).
- No live MongoDB lease contention, heartbeat-timeout, crash/restart, cross-tenant, HTTP or browser E2E tests were possible. Lease fencing is not a transaction; a process pause during an already-started database operation still requires live failure-injection validation.
- Round91 remains isolated; no application source was pushed or merged to `main`. Production remains **NO-GO**.


## Round92 continuation — 5 December 2026

- Final isolated Round92 candidate archive: `AMMB_Round92_Candidate_Patched_2026-12-05.zip`; SHA-256 `84077d690d570b378d02ce53ae799619c219ae950d0868e2c298303a2c543566`.
- Final Round92 patch: `AMMB_Round92_Changes.patch`; SHA-256 `b730af4d318e26beb68011705caa1d6369d8ae19f3bda2e7697274f7f5b51088`; dry-run against the Round91 archive passed.
- Added `DemoLifecycleLease`, a tenant-unique lease shared by MAC demo seeding and cleanup. Both operations serialize against one tenant-wide lifecycle mutex; cleanup additionally retains its per-batch cleanup lease. Heartbeat and per-operation owner-token fences are applied, and releases are owner-scoped in `finally`.
- Fixed the bootstrap admin TypeScript defect by computing the password hash before the synchronous tenant callback.
- Round92 offline suite: **279 passed, 0 failed, 0 skipped**. JavaScript/MJS syntax checks passed. TypeScript syntax-class diagnostic scan found zero syntax diagnostics; this is not a full typecheck.
- Build remains blocked by `TS2688: Cannot find type definition file for 'vite/client'`. Runtime preflight remains **0/15 passed; 15 blocked** due to missing project dependencies/lockfile, unavailable Docker/Podman/MongoDB/ClamAV tools and npm registry connectivity (`ECONNREFUSED`).
- No live MongoDB concurrency, replica-set, crash/restart, cross-tenant, API or browser E2E tests were possible. Leases are bounded coordination, not transactions. Partial seed rollback remains batch-tagged and recoverable through MAC cleanup.
- Round92 remains isolated; no application source was pushed or merged to `main`. Production remains **NO-GO**.


## Round93 continuation — 5 December 2026

- Isolated Round93 candidate archive: `AMMB_Round93_Candidate_Patched_2026-12-05.zip`; SHA-256 `aa5875211268f9e08b726a7ddab402957b9586501b53de015d3f350cd15db297`.
- Round93 patch: `AMMB_Round93_Changes.patch`; SHA-256 `2a578fc9f2365cbbaf3fae31c73a642bf8184fa2b8f13a957f9f8e3a45b92345`; dry-run against the exact Round92 candidate passed.
- Added post-write tenant lifecycle lease checks after demo account and demo-record creation; added post-delete checks after each cleanup destructive database operation. This complements existing pre-operation fences and helps a request stop promptly if ownership expires during a slow operation.
- Added contract tests for the new post-operation lease checks. Full offline suite: **281 passed, 0 failed, 0 skipped**; focused seed/cleanup lease suite: **12 passed**; JavaScript/MJS syntax checks passed with zero errors.
- Build remains blocked by `TS2688: Cannot find type definition file for 'vite/client'`. Runtime preflight remains blocked by absent project dependencies/lockfile, unavailable MongoDB/container/ClamAV tools and npm registry connectivity.
- These leases remain bounded coordination, not a MongoDB transaction. A process pause or network partition during an already-started database operation still needs live failure-injection testing. No live MongoDB, multi-replica, API or browser E2E tests are claimed.
- Round93 remains isolated; no application source was pushed or merged to `main`. Production remains **NO-GO**.


## Round94 continuation — 5 December 2026

- Isolated Round94 candidate archive: `AMMB_Round94_Candidate_Patched_2026-12-05.zip`; SHA-256 `cff6a7e9575ddb72f86fb19adb0d57e66530aa474826d347f9f314559de0b012`.
- Round94 patch: `AMMB_Round94_Changes.patch`; SHA-256 `3da862066bb1bf10f1ebd1b1b664eda70b392c159b4c86581f4b060b0f612050`; dry-run against the exact Round93 candidate passed.
- Fixed a stale-snapshot race in MAC demo cleanup: the tenant-wide lifecycle lease is now acquired before batch counts and cleanup audit markers are read, so a request does not decide whether a batch is missing/already complete from a pre-lock snapshot. Added a regression contract test.
- Full offline suite: **282 passed, 0 failed, 0 skipped**; focused demo seed/cleanup/recovery suite: **27 passed, 0 failed, 0 skipped**; JS/MJS syntax checks: **79 files, zero errors**; package.json parses.
- Full build remains blocked by `TS2688: Cannot find type definition file for 'vite/client'`; dependencies are not installed. No live MongoDB, API, multi-replica or browser E2E verification is claimed.
- Round94 remains isolated; no application source was pushed or merged to `main`. Production remains **NO-GO**.


## Round95 continuation — 5 December 2026

- Isolated Round95 candidate archive: `AMMB_Round95_Candidate_Patched_2026-12-05.zip`; SHA-256 `f490effe2df2c2f59088c01e475d87c6431c98c919ca5cfc2c05927b2af87cd2`.
- Round95 patch: `AMMB_Round95_Changes.patch`; SHA-256 `6d8bbb9e7a9577b434d710d0e63ced1c5c6f43d9340ce2622b3a8347f81f7557`; dry-run against the exact Round94 candidate passed.
- Added tenant-scoped durable demo seed attempt/rollback records. The seed route persists intent before creating demo records, records rollback intent before compensating writes, attempts each tenant-tagged collection independently, verifies residual counts, and exposes state/errors in the MAC demo inventory.
- Full offline suite: **286 passed, 0 failed, 0 skipped**; focused demo seed/cleanup lease suite: **17 passed, 0 failed, 0 skipped**; JavaScript/MJS syntax checks: zero errors.
- Build remains blocked by `TS2688: Cannot find type definition file for 'vite/client'`. No live MongoDB, multi-replica, API or browser E2E verification is claimed.
- Known gaps: no dedicated MAC retry-rollback action; persisted MAC enable/disable and hide/unhide controls remain incomplete; stale `seeding` marker recovery still requires implementation and live verification.
- Round95 remains isolated; no application source was pushed or merged to `main`. Production remains **NO-GO**.


## Round96 continuation — 5 December 2026

- Isolated Round96 candidate archive: `AMMB_Round96_Candidate_Patched_2026-12-05.zip`; SHA-256 `c378ef013e9a9bad2f09cb3f2b5af5ba07bb60eabb87699e0411426118d95e55`.
- Round96 patch: `AMMB_Round96_Changes.patch`; SHA-256 `94d346e97c7f6c9d9056f33988cdfc393ba7ef99b63d5d15483a226059058a2d`; applies cleanly to the exact Round95 baseline and reproduces the candidate tree exactly.
- Added tenant-persisted MAC demo settings: enable/disable seeding and hide/unhide synthetic data. Settings updates require step-up authentication, strict boolean validation, tenant-scoped authorization and audit intent/completion events.
- Demo seeding now requires the persisted tenant enable switch plus deployment gate. `DEMO_DATA_ENABLED=false` is an unoverrideable kill switch; production additionally requires `DEMO_DATA_ENABLED=true` and the explicit seed confirmation phrase.
- Added server-managed `isDemoDataHidden`; normal tenant query and aggregation reads exclude hidden synthetic rows. MAC inventory/count/cleanup use an explicit hidden-data override. Hide/unhide raw updates are constrained by the current tenant ObjectId and `isDemoData:true`; newly seeded records inherit tenant visibility.
- MAC UI now exposes Enable/Disable and Hide/Unhide actions. Cleanup recognizes durable seed rollback markers as recoverable batches and persists cleanup intent before destructive deletes.
- Full offline suite: **292 passed, 0 failed, 0 skipped**; focused demo/MAC lifecycle suite: **37 passed, 0 failed, 0 skipped**; JS/MJS syntax: **80 files, zero errors**; ZIP integrity and exact patch replay passed.
- Build remains blocked by `TS2688: Cannot find type definition file for 'vite/client'`; dependencies and lockfile are absent. No live MongoDB, API, multi-replica or browser E2E verification is claimed.
- Round96 remains isolated; no application source was pushed or merged to `main`. Production remains **NO-GO**.


## Round97 — 2026-12-05
- Added tenant-wide lifecycle serialization to MAC demo-data settings updates. Settings now acquire the same `DemoLifecycleLease` as seed and cleanup; concurrent operations receive a retryable conflict.
- Lease ownership is renewed and verified before each tenant-scoped visibility collection update and before saving tenant settings; release is fenced by the owner token.
- The persisted visibility setting changes only after the entire idempotent collection sweep succeeds, allowing a retry to finish an interrupted partial sweep without racing seed or cleanup.
- Full offline suite: **293 passed, 0 failed, 0 skipped**; focused MAC controls suite: **7 passed, 0 failed**; JavaScript/MJS syntax checks: **0 errors**; patch replay against the exact Round96 candidate baseline passed.
- Build remains blocked by `TS2688: Cannot find type definition file for 'vite/client'`; dependencies are not installed. No live MongoDB, API, multi-replica or browser E2E verification is claimed.
- Round97 remains a candidate artifact; application source has not been pushed or merged to `main`. Production remains **NO-GO**.
- Candidate SHA-256: `d8a894bc118af4451dd73641d55811c9207ea561b9e57cd097ba5f01c3b596f4`. Patch SHA-256: `2aa434c3c6c5bc2649af7453e0d2ca6e8bdf51d27ffd4e9cb46f0ba033219036`.


## Round98 — 2026-12-05
- Removed the shared audit helper's catch-and-log behavior. Audit persistence failures now propagate to request error handling instead of being silently treated as successful audit writes.
- Retained tenant-required audit persistence and demo-batch scope removal. Added dedicated audit-integrity contract tests and included them in the full offline suite.
- Full offline suite: **296 passed, 0 failed, 0 skipped**; focused audit-integrity suite: **3 passed, 0 failed**; JavaScript/MJS syntax: **80 files, 0 errors**; exact patch replay against Round97 baseline passed.
- Build remains blocked by `TS2688: Cannot find type definition file for 'vite/client'`; no live MongoDB/API/replica/browser E2E verification is claimed.
- Important limitation: many routes still persist domain state before the audit write. Propagating failure avoids silent audit loss but does not provide atomic domain+audit commits. Transactional or durable-intent/reconciliation migration remains required.
- Candidate only; no application source merged. Production remains **NO-GO**.
- Candidate SHA-256: `32a0b3f3e2aab37471716335adfcc5db5c20c968782fb904a2d540a1d36883df`. Patch SHA-256: `014fe74aa54ca529643d57afa3f23c85412a32c5ac72c16ce7769b62a3f001ae`.

## Round99 — 2026-12-05
- Added a fail-closed audited transaction helper. It requires a transaction-capable MongoDB session, runs the domain mutation and audit write in the same transaction, propagates errors, and always ends the session.
- Migrated chapter creation and event creation to the audited transaction helper. The audit writer now accepts an optional MongoDB session.
- Added four audited-transaction contract tests. Focused audit/transaction suite: **7 passed, 0 failed**; full offline suite: **300 passed, 0 failed, 0 skipped**; JavaScript/MJS syntax: **83 files, 0 errors**.
- Exact Round99 patch replay against the exact Round98 candidate produced a byte-identical 320-file tree (excluding Git metadata).
- Build remains blocked by `TS2688: Cannot find type definition file for 'vite/client'`. No live replica-set transaction, MongoDB/API, multi-replica or browser E2E verification is claimed.
- Scope remains partial: other audited mutations still need transaction or durable-intent/reconciliation migration. Notification enqueue failures are still caught by `queueNotice` and require durable outbox/repair treatment.
- Application source is still not integrated into GitHub `main`. The only open PR is #37, a draft documentation-only design candidate, not eligible to merge. Production remains **NO-GO**.
- Candidate SHA-256: `21e68df3c1d082a40ebe7b31a51e7f305b74fa9a9863dfe09f035dd519bf9843`. Patch SHA-256: `3c718f441ad0126b723f06c225e628d9b0ee73307aa3b74bcca611500d424aa6`.


## Round100 — live repository reconciliation — 5 December 2026

- Verified current main head `cba15ded911f654dc629901b103cce3c0e70f6c3`; recursive tree contains 107 entries.
- Confirmed the canonical application source tree remains absent: no root package manifest, server application tree, frontend source tree, or dependency lockfile.
- Current GitHub snapshot: one open draft documentation-only PR (#37) and six open issues (#1, #3, #4, #6, #30, #32).
- Actions run #131 succeeded on the Round99 commit. The only workflow runs `scripts/validate-recovery-status.py`; this validates recovery-documentation invariants only.
- Branch-protection endpoint returned HTTP 403 to the connected integration; branch protection and required checks are not independently verified. Do not mark issue #1 resolved based on this audit.
- Round99's 300 offline tests and 83 syntax checks belong to its isolated candidate. Its audited transaction helper covers chapter and event creation only; broader sensitive mutation coverage, notification outbox reliability, and live transaction tests remain outstanding.
- Production remains **NO-GO**. See [Round100 report](docs/ROUND100_LIVE_REPOSITORY_RECONCILIATION_2026-12-05.md).


## Round101 — recovery governance validator hardening — 6 December 2026

- Removed a duplicated production NO-GO predicate from `scripts/validate-recovery-status.py`.
- Added explicit checks for the Round100 reconciliation report, its NO-GO release statement, and its link from implementation status.
- Preserved the existing 97-row classification and 0/97 production-certified checks.
- Change commit: `f978cf2459155d6d1ec801984d982bc2ac1555a9`; report commit: `2535fd63862cd014b2c5444634e0c2cfa49358f9`.
- GitHub Actions result must be verified against the exact change SHA. This workflow remains documentation-only and does not build/test the app.
- Production remains **NO-GO**. See [Round101 validator hardening](docs/ROUND101_RECOVERY_GOVERNANCE_VALIDATOR_HARDENING_2026-12-06.md).


## Round101 verification correction — 6 December 2026

- The first validator update failed CI because the check expected a different Markdown emphasis form from the actual Round100 release statement. This was a validator defect, not a change to the NO-GO decision.
- Corrected the predicate to match the literal `Production remains NO-GO` wording. Commit: `a4ade57c8cace68c2ed6a1c9a02f64a8df3d64ca`.
- GitHub Actions run #142 completed **successfully** against that exact commit: https://github.com/AMMBureau/ammbureau/actions/runs/47665276670.
- Earlier intermediate runs #137–#141 failed on the same validator mismatch; these failures remain in the audit history and are not counted as passes.
- The workflow still validates recovery documentation only. No application build, test, runtime, or deployment verification is implied. Production remains **NO-GO**.


## Current repository recheck — 10 December 2026

- Canonical `main` head at this recheck: `234b0037f7ce0b7c0618a79ca4149f0202d46847`.
- GitHub Actions run #268 (`48515837404`) completed successfully for that exact commit. Its sole check is **Recovery documentation invariants**; this is not an application build, test, runtime, or deployment pass.
- Open pull requests: #37 is a draft documentation-only audit-integrity/outbox design; #43 is a draft evidence-only preservation of 2 of 8 Round29 files. Neither is merge-ready. No eligible ULMS pull request was present in the open-PR snapshot.
- Round125 active-request uniqueness remains an isolated candidate patch; it has not been integrated into canonical application source or deployed.
- Main branch protection was last observed disabled; the connected integration previously received HTTP 403 when attempting the protection endpoint. Recheck with an organization/repository administrator before source integration.
- Production remains **NO-GO**. Documentation governance success must not be interpreted as application verification.


## Round126 — verification-request concurrency follow-up — 10 December 2026

- Follow-up review of the isolated Round125 candidate found two verification-case race gaps: duplicate-key submission errors were not mapped to HTTP 409, and administrator review used read-modify-save without a conditional active-state predicate.
- Round126 patch adds duplicate-key conflict handling and conditional review transitions restricted to `pending`/`in_review`, with 409 for stale/concurrent state and 404 for missing records.
- Focused uniqueness suite: **11 passed, 0 failed**. Full offline suite: **257 passed, 0 failed, 0 skipped**. JavaScript/MJS syntax: **73 files, zero errors**. Round126 patch replayed after Round125 on the Round23 baseline; the two changed files matched byte-for-byte.
- Patch SHA-256: `e2ff8bcacd1e19544d4aa29b2847a06fe78a69373eaaf8a00531f84a8fdad448`.
- This is an isolated candidate follow-up only. No source integration into canonical `main`, live MongoDB index creation, replica-set concurrency test, API/browser E2E, dependency install, TypeScript/Vite build, or deployment is claimed.
- CSRF Origin/Referer, tenant aggregation restrictions, proxy trust/forwarding, CSP and broader requirement acceptance remain outstanding. Production remains **NO-GO**.


## Round127 — counseling appointment concurrency and authorization — 10 December 2026

- Follow-up audit found a stale read-modify-save race in appointment status updates and administrator override without a dedicated permission.
- Candidate changes make appointment transitions conditional/atomic using the observed status and actor ownership in the update filter; stale concurrent changes return HTTP 409. Admin/master-admin overrides now require the explicit `appointments.manage` permission. Request bodies are strict, and audit/notification work follows only a successful conditional update.
- Focused contract suite: **12 passed, 0 failed**. Full offline suite: **258 passed, 0 failed, 0 skipped**. JavaScript/MJS syntax checks passed. Round127 patch replayed cleanly after Round125+126 and byte-compared against the candidate.
- Patch SHA-256: `1ee20ab0c2cdd436fac95f9b432b4342a12c0ed0b408935f6b469200a65eb604`.
- Report: [Round127 appointment concurrency and authorization remediation](docs/ROUND127_APPOINTMENT_CONCURRENCY_AUTHORIZATION_REMEDIATION_2026-12-10.md). Evidence manifest: [Round127 manifest](recovery/evidence/AMMB_Round127_Appointment_Concurrency_Authorization_Manifest_2026-12-10.json).
- Candidate-only: no application source code has been integrated into canonical `main`; no live MongoDB/API concurrency, dependency install, TypeScript/Vite build, browser E2E, or deployment is claimed. Production remains **NO-GO**.


## Round127 documentation workflow verification — 10 December 2026

- GitHub Actions run **48520106648** completed successfully for the documentation-index commit `dd8fdaf849b836cd92b3317381ed0fee7633233d`.
- This is the repository's recovery-governance/documentation validation workflow only. It does not build or test application source, validate MongoDB/API behavior, or constitute a deployment pass.


## Round127 runtime blocker recheck — 10 December 2026

- Re-ran the candidate runtime preflight: **0/15 passed; 15 blocked**. Project-local dependencies and lockfile are absent; Docker/Podman/MongoDB/ClamAV are unavailable; npm registry DNS returned `ECONNREFUSED`.
- Re-ran the build: blocked immediately at `TS2688: Cannot find type definition file for 'vite/client'`. No dependency install or application build succeeded.
- These environment blockers are recorded in the Round127 report and evidence manifest. Offline contract/syntax results do not substitute for live runtime verification. Production remains **NO-GO**.


## Round128 — cookie-session CSRF Origin/Referer guard — 10 December 2026

- Found that the candidate's explicit mismatched-Origin check still allowed unsafe cookie-authenticated requests when Origin was absent; Referer was not checked.
- Candidate adds a fail-closed middleware: cookie-authenticated POST/PUT/PATCH/DELETE require exact configured Origin or, only when Origin is absent, a valid same-origin HTTP(S) Referer. Explicit cross-origin Origin remains denied for bearer and cookie clients. Bearer-only requests and safe methods retain their intended behavior.
- Full offline suite: **268 passed, 0 failed, 0 skipped**; JavaScript syntax: **75 files passed**; sequential Round125–Round128 replay applied cleanly and five changed files were byte-identical; diff whitespace check passed.
- Round128 patch SHA-256: `0452305156a6faa9a9a5cac7425253d27d51e626b326a3431d47dba8943f4fe4`.
- Report: [Round128 CSRF Origin/Referer remediation](docs/ROUND128_CSRF_ORIGIN_REFERER_REMEDIATION_2026-12-10.md). Manifest: [Round128 evidence manifest](recovery/evidence/AMMB_Round128_CSRF_Origin_Referer_Manifest_2026-12-10.json).
- Candidate-only: no application source code integrated into canonical `main`; runtime preflight remains **0/15**; build remains blocked by missing `vite/client`; no live HTTP/CSRF, MongoDB, browser E2E, or deployment verification. Production remains **NO-GO**.


## Round128 GitHub governance recheck — 10 December 2026

- Recovery-governance workflow run **48526121989** completed successfully for the Round128 documentation-index commit `bbef71a4c1c6415e32a93a74610bcc5692f12f11`. This workflow validates recovery documentation only; it is not an application build or runtime test.
- Direct branch API recheck confirms `main.protected=false`; the repository rulesets API returns an empty list. Issue #1 remains a P0 administrator action and source integration must remain blocked until protection/rules are configured and verified.
- The only open PRs remain #37 and #43, both drafts and not merge-ready. No eligible ULMS PR was present. The latest main commit is documentation-only; canonical application source is still absent from its root tree.


## Round129 — demo-data cleanup completeness and fail-closed audit hardening — 10 December 2026

- Audit found missing derived demo artifacts: moderation cases created from demo reports, appeals, encrypted evidence files, erasure plans/receipts linked to demo data-rights requests, and notifications sent to demo recipients without a batch marker.
- Candidate adds a shared cleanup lifecycle helper that inventories linked records before deletion, deletes encrypted evidence before metadata/parents, blocks on active legal holds, removes auth tokens and recipient notifications, deletes accounts last, and explicitly retains AuditLog and ErasureLegalHold compliance records.
- MAC counts now include linked moderation/evidence/appeal, notification/preference and erasure artifacts. Seed and cleanup write durable audit intent before mutations; strict completion receipts are required before success; failures return explicit retry/reconciliation responses.
- Full offline suite: **276 passed, 0 failed, 0 skipped**; six focused lifecycle tests passed; JavaScript syntax: **77 files passed**; Round125–Round129 sequential replay passed with seven changed files byte-identical; diff check passed.
- Round129 patch SHA-256: `e2d735db1a7d55162078781b05fadbedbb639ad9c194f7f2744ec8cfe9fca7e0`.
- Report: [Round129 demo-data cleanup and audit hardening](docs/ROUND129_DEMO_DATA_CLEANUP_AUDIT_HARDENING_2026-12-10.md). Manifest: [Round129 evidence manifest](recovery/evidence/AMMB_Round129_Demo_Data_Cleanup_Manifest_2026-12-10.json).
- Candidate-only: no source integration into canonical `main`; runtime preflight remains **0/15**, build blocked at missing `vite/client`, and live MongoDB/object-storage/API/browser/crash-retry verification is not claimed. The general audit helper still swallows failures outside this demo lifecycle; issue #32 remains open. MAC hide/show/enable/disable runtime gates remain open. Production remains **NO-GO**.
