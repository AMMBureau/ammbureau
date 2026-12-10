# Round111 — Round20/Round23 Archive Replay and Round24 Source-Gap Verification

**Audit date:** 10 December 2026  
**Scope:** independently inspect preserved Round20 and Round23 source ZIPs, verify archive and patch manifests, replay the Round23 offline suite, check JavaScript syntax, and re-confirm the next missing patch boundary.  
**Disposition:** isolated candidate verification only. No application source was imported into canonical `main`.

## 1. Archive integrity and lineage

| Artifact | Bytes | SHA-256 | ZIP entries | CRC check |
|---|---:|---|---:|---|
| `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip` | 1,317,096 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 244 | Pass |
| `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip` | 1,342,554 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | 250 | Pass |
| `AMMB_Round24_Verification_Evidence_2026-12-02.zip` | 17,446 | `bcbe4f6177300f150ee36cc5b7a880288050e39de9174f50ac73f7824e270f80` | 8 | Pass |
| `AMMB_Round25_Verification_Evidence_2026-12-02.zip` | 18,086 | `0460042e5697f90ed2e98f6829eb5804100658fadc1972e9344c8b4c98a5480d` | 9 | Pass |

The Round23 patch manifest declares Round20 as its base and records the exact Round20 archive SHA-256 above. This parent-hash relationship matches the independently hashed Round20 ZIP.

## 2. Round23 file-level reconciliation

- Round20 extracted source files: **233**.
- Round23 extracted source files: **239**.
- Shared normalized paths: **233**.
- Byte-identical shared files: **231**.
- Changed shared files: **2** — `.env.example` and `package.json`.
- Round23-only files: **6** — the erasure environment test, two dated documentation reports, candidate notice, source manifest and patch manifest.
- All 233 Round20 source paths are present in Round23; their recorded base hashes match the preserved base contents.
- The three entries in `ROUND23_PATCH_MANIFEST.json` were independently checked against the Round23 bytes, sizes and SHA-256 values:
  - `.env.example`: 2,282 bytes; `056964bd1b3681ceb28d65342ab7f618d9c17d6248e371e3438a35e306d83887`
  - `package.json`: 5,639 bytes; `c4f2e5cfe6db76febd08e7997fcd0f68a4c850efe7785e254eb151c8bcbdd500`
  - `scripts/erasure-env-config-tests.mjs`: 1,003 bytes; `5cf77d67d8373171d7893e3706cee2e72fddd873a65f878d5d77a1f64fba7872`

The source manifest contains 234 entries; the two Round23 modifications differ from the preserved base hashes exactly as expected and are separately represented by the patch manifest. The three supplemental documentation/notice files are outside the three-entry source patch manifest and must remain identified as supplemental artifacts.

## 3. Fresh isolated verification

Executed from the extracted Round23 candidate with Node.js v22.16.0 and npm 10.9.2:

| Check | Result |
|---|---:|
| `npm run test:offline` | **246 passed, 0 failed, 0 skipped** |
| `node --check` across JS/MJS/CJS files | **71 passed, 0 failed** |
| ZIP integrity checks | All inspected archives passed |
| High-confidence key/token/private-key scan | No credential-format hit; four generic secret-pattern matches were test-fixture strings |

These are offline source/contract checks against this exact extracted candidate. They do not establish MongoDB/API runtime, browser E2E, tenant-boundary behavior against a live database, production build, or release approval.

## 4. Dependency/build result

A clean dependency-install attempt was made in a disposable copy of the Round23 candidate using:

`npm install --ignore-scripts --no-audit --no-fund --fetch-retries=0 --fetch-timeout=10000`

The install attempt timed out in the execution environment. No `node_modules` directory or lockfile was produced. No lockfile was fabricated. The production build therefore remains unverified/blocked.

## 5. Round24 and Round25 payload boundary

The Round24 verification ZIP contains only eight evidence files: checksum list, patch manifest, offline test log, runtime preflight log, syntax log, build log and remediation report. Its manifest declares **17 changed source files** and names the Round23 archive SHA-256 as its base. The archive contains **no changed-source payload**.

The Round25 verification ZIP likewise contains only evidence/manifest/report files. Its manifest declares eight changed files and names a Round24 recovery-candidate archive SHA-256, but the corresponding Round24 patch archive/source payload is not present in the inspected Library ZIP inventory.

A fresh exhaustive Library ZIP listing found the Round20 and Round23 candidate archives and Round24/Round25 verification evidence, but no Round24 recovery patch archive. A GitHub branch search found no Round24 recovery branch. This confirms the documented chain break; it does not prove the bytes could not exist in another unindexed external location.

**Do not apply Round25 or later patches directly to Round23.** The missing Round24 payload is a parent-chain integrity blocker. Recover the exact Round24 archive (and then verify each subsequent parent) or create a newly named candidate from Round23 with newly generated patch hashes and tests. Do not claim the latter is a replay of historical rounds.

## 6. Release and integration decision

- Round23 is a reproducible, isolated source candidate with fresh offline verification.
- Round20/Iteration16 and later candidate branches remain separate lineages; this report does not choose a final canonical product baseline.
- No candidate source was committed to `main`.
- No live database, production credentials, production data, or deployment was changed.
- Production remains **NO-GO** until complete source provenance, dependency lockfile/install, frontend/backend builds, disposable MongoDB/API tests, tenant/chapter negative tests, privacy and moderation runtime checks, browser E2E, deployment security and restore evidence pass.

## Change log

- Round111: fresh archive SHA/CRC checks, Round20-to-Round23 file-level comparison, Round23 patch-manifest verification, 246 offline test replay, 71 syntax checks, dependency-install timeout and Round24/25 source-payload gap confirmation.
