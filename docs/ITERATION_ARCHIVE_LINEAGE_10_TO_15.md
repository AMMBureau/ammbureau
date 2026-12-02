# AMMB Remediation Iteration 10–15 Archive Lineage

**Audit date:** 2 December 2026  
**Scope:** Six numbered autonomous remediation archives, Iteration 10 through Iteration 15.

## 1. ZIP integrity and manifests

Each archive was extracted and passed the ZIP CRC integrity check.

| Archive | Files | Uncompressed bytes | SHA-256 |
|---|---:|---:|---|
| Iteration 10 | 147 | 1,935,185 | `561ad725524a71b46c1154927c3e4bb37b0890125abc0224106aa5749f31eb88` |
| Iteration 11 | 149 | 1,988,093 | `c1fb17a9fbce4ca434d72ea95167480ec0ef9cfe83a096a1e1b05f4dbbc799f6` |
| Iteration 12 | 151 | 2,045,060 | `8b653c319053b3f9d05c0f08eb147891565a20fc72d76d558beb7cd25e84b30e` |
| Iteration 13 | 155 | 2,095,499 | `f2d4f0852ab752fdf7d28f10b703e418560f3d5b1da70324613d668645f5921a` |
| Iteration 14 | 157 | 2,142,361 | `d397c6331d1879463a616416f85ce8c1ae9429aa27d0dcfd81121194618bb340` |
| Iteration 15 | 161 | 2,192,402 | `a59e13648e63c84104967740a83e7e43d6e984aab903442720fc3c31f87adc1a` |

## 2. Consecutive archive comparisons

Relative paths were normalised by removing the single workspace root, then SHA-256 compared.

| Transition | Shared | Changed shared | Added | Removed |
|---|---:|---:|---:|---:|
| 10 → 11 | 147 | 40 | 2 | 0 |
| 11 → 12 | 148 | 45 | 3 | 1 |
| 12 → 13 | 151 | 45 | 4 | 0 |
| 13 → 14 | 155 | 44 | 2 | 0 |
| 14 → 15 | 157 | 44 | 4 | 0 |

This is a continuing source lineage with many edits at every iteration. It is not safe to merge by merely copying the latest archive over an earlier one without understanding changed implementations and tests.

## 3. Naming anomaly

The archive named `AMMBureau_autonomous_remediation_iteration15_2026-11-28.zip` contains a top-level folder named `AMMBureau_iteration14_workspace`.

The archive itself is valid, and its contents compare as a 161-file evolution of Iteration 14 (157 shared paths, 44 changed, 4 added, none removed). However, the root-folder label does not match the archive's Iteration 15 filename. Preserve this discrepancy in provenance records; do not rename the evidence or infer the internal version solely from the outer filename.

## 4. Independently reproduced Iteration 15 offline suite

The Iteration 15 archive was extracted and its `npm run test:offline` command executed with Node.js v22.16.0 and npm v10.9.2.

Results from the four Node test-runner groups:
- Main offline contract group: 102 passed, 0 failed, 0 skipped.
- Proxy hardening and tenant aggregation group: 9 passed, 0 failed, 0 skipped.
- Bootstrap/registration security group: 6 passed, 0 failed, 0 skipped.
- Member discovery privacy group: 9 passed, 0 failed, 0 skipped.

**Total: 126 passed, 0 failed, 0 skipped.**

This is independent reproduction of the Iteration 15 offline source/contract suite. It is not a build, runtime, MongoDB integration or browser test. The archive contains no dependency lockfile, and no npm dependency installation was attempted.

## 5. Relationship to Iteration 16 and Round 20

- Iteration 16 contains all 147 Iteration 10 paths, changes 47 shared files and adds 16 paths. It is consistent with a later evolution of that lineage.
- Iteration 15 has 161 files; Iteration 16 has 163. A full semantic diff between Iteration 15 and Iteration 16 still needs to be included in the archive-wide audit.
- Round 20 has 233 files but diverges materially from Iteration 16 (114 shared, 66 changed, 119 Round 20-only and 49 Iteration 16-only).
- Round 20's independently reproduced offline suite is 244/244, compared with Iteration 15/16's 126/126. The larger test count does not by itself prove that every later Iteration 16 source change was merged into Round 20 or vice versa.

## 6. Required next work

- [ ] Compare Iteration 15 and Iteration 16 semantically, including all shared code and test files.
- [ ] Trace which Round 17–20 changes are absent from Iteration 16.
- [ ] Identify whether the 119 Round 20-only files are unique features, historical reports, or generated artifacts.
- [ ] Reconcile the 49 Iteration 16-only files and determine which are required for the final source.
- [ ] Build a candidate integration tree with provenance per file and conflict decisions.
- [ ] Run the combined offline suite and dependency-based checks on that candidate.
- [ ] Do not replace or delete any source archive during reconciliation.

**Decision:** the Iteration 10–16 lineage and the Round 17–20 lineage require a controlled integration review before canonical import. Production remains NO-GO until source, build and runtime gates are verified.
