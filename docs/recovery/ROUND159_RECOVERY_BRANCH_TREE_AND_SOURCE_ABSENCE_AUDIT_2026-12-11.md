# Round159 — recovery branch tree audit and canonical source absence

**Date:** 11 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Disposition:** read-only branch/tree audit; no branch merged.

## Branches inspected

The GitHub branch refs and recursive Git trees were fetched for nine recovery/candidate branches. All tree responses were complete (not truncated).

| Branch | Head SHA | Total tracked files | Files under `server/`, `src/`, `scripts/` |
|---|---|---:|---:|
| `recovery/round20-source-candidate` | `d60ee2a0ea5d5058231419995c8c418e0f26f759` | 147 | 1 |
| `recovery/round47-iteration16-candidate-validation` | `fd417fefd90bf8aad094453fb403062906aecdf8` | 67 | 1 |
| `recovery/round56-round20-reproduction` | `2afeec6df09923ac8bc9959abce7e7a1756bf457` | 69 | 1 |
| `recovery/round67-tenant-demo-metadata-hardening` | `efb80c2dc431747f0375261f12c302913dd075e6` | 82 | 1 |
| `recovery/round120-source-lineage-reconciliation` | `7660e11593ffd54340fe42e44cded6adea8e5ec4` | 133 | 1 |
| `recovery/round122-round23-validation` | `be6c4c18582df3638f68e5354813a337eb560aef` | 135 | 1 |
| `recovery/round131-audit-lineage-reconciliation` | `7df42ce474ff082c48da6919c713db7266aa3fcd` | 146 | 1 |
| `candidate/audit-integrity-transactional-outbox` | `89aaafcd7abe8f8be6c51727ecc9fff3f89e77d2` | 99 | 1 |
| `fix/round110-status-validator` | `5424e34980a5b9653e09caf27d8985c40fec9ca0` | 112 | 1 |

In all nine branches, the only file under those application/source roots is `scripts/validate-recovery-status.py`. The trees are predominantly recovery reports, manifests, status registers and governance documentation. The branch names therefore do not imply that application source is present.

## Canonical repository conclusion

The inspected GitHub recovery branches do not hold the missing Round20 application tree, the Iteration16 application tree, or a cumulative Round23+ application source candidate. They cannot be used to recover the missing Round24–Round30 payloads by cherry-picking or branch merge.

This is consistent with prior checks:
- PR #43 contains only two of eight declared Round29 source files, under evidence-only paths.
- PRs #37, #59 and #60 are documentation/audit evidence, not application implementation.
- The missing Round24–Round30 ZIPs and Round39–Round42 full-source ZIPs remain unrecovered in the Library inventory.
- Main is currently a recovery/governance documentation branch, not a verified application source branch.

## What this changes

The recovery process must treat GitHub branch names and recovery documentation as audit evidence, not source availability. The source payload must be recovered from original archives or a separate authenticated source origin. No branch should be promoted into `main` merely because its name includes “source-candidate”.

## Next safe actions

1. Recover exact original source archive payloads and verify their SHA-256 values against sidecars.
2. Identify any separate original source origin/remote or backup location holding Round20/Iteration16/Round24–Round42 application files.
3. Build a complete file/path/hash lineage register before any source replay.
4. Restore dependencies and a reproducible lockfile only after selecting the verified source tree.
5. Protect `main`, then integrate only after clean build and disposable runtime acceptance.

**Production remains NO-GO.** This branch audit found no application source to merge, and no source was merged.