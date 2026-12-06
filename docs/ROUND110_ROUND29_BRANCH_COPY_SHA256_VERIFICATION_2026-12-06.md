# Round110 — Round29 Branch-Copy SHA-256 Verification

**Date:** 6 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Branch:** `recovery/round108-round29-partial-source-evidence`  
**PR:** [#43](https://github.com/AMMBureau/ammbureau/pull/43)

## Result

The two source files preserved in PR #43 were fetched back from GitHub and independently SHA-256 hashed from their UTF-8 content. Both branch copies match the exact Round29 manifest hashes and byte sizes.

| Preserved branch path | Bytes | SHA-256 | Result |
|---|---:|---|---|
| `recovery/partial-source/round29/server/evidenceStorageAudit.mjs` | 2,100 | `b3fb272cc9006e3680119fba155825b19858bebfdfd653afbf7083d961de0aac` | MATCH |
| `recovery/partial-source/round29/scripts/evidence-storage-reconciliation-tests.mjs` | 3,416 | `624059f76de1b548374e076e954f7a939803c84de01b9d8a7a520804a5bc436e` | MATCH |

The branch README was updated in commit `3a226c511b54e79c1e6d8d13543249694ae547fe` to preserve the independently verified result.

## Interpretation

This closes the prior uncertainty about whether the GitHub branch copies retained the exact source bytes. It does **not** close the Round29 recovery gap:
- The complete Round29 patch contains eight changed files; only two are recovered.
- Six manifest-listed files remain unavailable.
- The exact Round28 parent archive remains missing.
- The recovered reconciliation test imports `server/evidenceStorage.mjs`, which is not present in this fragment.
- The partial files remain stored under `recovery/partial-source/round29/`, not executable application paths.

PR #43 must remain draft and must not be merged or cherry-picked as an application remediation. The exact two-file evidence snapshot is now byte-verified in GitHub.

## Other repository gates

Round109's live audit remains current for the other release blockers: `main` is documentation/recovery-only; branch protection is not enabled; PRs #37 and #43 remain drafts; the application dependency/build/runtime gates remain unverified; and production remains NO-GO. This report does not claim to fix those independent blockers.

## Next steps

1. Recover the exact Round24–Round30 patch payloads and Round28 parent from original archives or checksum-matching backups.
2. Preserve and hash each artifact, then replay strictly in parent order.
3. Keep partial evidence branches non-mergeable until a complete candidate can be independently reproduced.
4. Once canonical source is selected and integrated, run the audit-failure, cleanup-failure, tenant-isolation, build and runtime acceptance suites against that exact commit.
