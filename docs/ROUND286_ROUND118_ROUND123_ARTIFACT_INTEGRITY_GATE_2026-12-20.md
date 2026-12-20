# Round286 — Round118/Round123 artifact integrity gate

## Purpose

Preserve a repeatable, dependency-free check inside the existing AMMB recovery-governance workflow for the exact Round118 MAC lifecycle patch representation and the Round123 incremental patch artifact stored on the recovery branches.

## Checks

- Confirms the full Round118 base64 representation's byte count and SHA-256 against its manifest.
- Confirms the five chunked base64 parts in the Round130 evidence branch concatenate byte-for-byte to the full representation in the Round68 intake branch.
- Base64-decodes and gzip-decompresses Round118, then verifies the decoded patch byte count and SHA-256 against the manifest.
- Confirms the Round118 patch's changed-path set exactly matches its manifest.
- Confirms Round123's byte count and Git blob identity and checks its expected tenant-context/query-safety patch targets.

## Explicit limitation

The recovery-governance workflow validates artifact identity only. It does not have the Round23 ZIP as a workflow input and therefore does not apply/replay either patch, run the offline suite, or establish application runtime/production readiness. A separate clean extraction of the exact Round23 archive is still required for sequential Round118 then Round123 replay and byte-for-byte candidate verification.

**Production remains NO-GO.**

## Observed CI evidence

The verifier passed in recovery-governance run [50603434195](https://github.com/AMMBureau/ammbureau/actions/runs/50603434195), job **Round118 and Round123 recovery artifact integrity**. It also passed in the initial dedicated verifier run [50603381654](https://github.com/AMMBureau/ammbureau/actions/runs/50603381654). The recovery-governance run additionally passed tenant isolation/privacy contracts; documentation invariants were still completing when this note was authored.

This confirms artifact integrity only. No Round23 patch replay, application build, MongoDB/API runtime or browser E2E is claimed.


## Post-merge CI evidence

After PR #225 merged at `ee742a8adb8e8b5ef49e114e4b09481a838bcdf3`, recovery-governance push run [50603511155](https://github.com/AMMBureau/ammbureau/actions/runs/50603511155) completed successfully. All three jobs passed: tenant isolation/privacy contracts, recovery documentation invariants, and Round118/Round123 artifact integrity. The artifact job again verified the full/chunked Round118 representation, decoded patch hash/size/path manifest and Round123 Git blob identity.

This remains artifact-integrity evidence only. The Round118→Round123 source patches have not yet been replayed against a clean Round23 extraction; live application/runtime and production readiness are not established.
