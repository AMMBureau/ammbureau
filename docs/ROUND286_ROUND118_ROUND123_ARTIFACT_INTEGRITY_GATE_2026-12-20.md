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

The verifier passed in PR recovery-governance run [50603483391](https://github.com/AMMBureau/ammbureau/actions/runs/50603483391), including job **Round118 and Round123 recovery artifact integrity**. It also passed in the initial dedicated verifier run [50603381654](https://github.com/AMMBureau/ammbureau/actions/runs/50603381654). Post-merge main run [50603511155](https://github.com/AMMBureau/ammbureau/actions/runs/50603511155) then passed all three jobs: Round118/Round123 artifact integrity, tenant isolation/privacy contracts, and recovery documentation invariants.

This confirms artifact identity only. No Round23 patch replay, application build, MongoDB/API runtime or browser E2E is claimed.
