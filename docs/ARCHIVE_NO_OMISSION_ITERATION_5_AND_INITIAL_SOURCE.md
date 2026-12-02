# Archive Lineage: No-Omission Iteration 5 and Initial GitHub Source Package

**Audit date:** 2 December 2026  
**Scope:** Five additional archives: No-Omission Iteration 5, two earlier no-omission snapshots, the latest no-omission snapshot, and the initial GitHub source package. ZIP integrity, normalized manifest comparisons and Iteration 5 offline tests were reproduced.

## Archive integrity

| Archive | SHA-256 | Files | Uncompressed bytes | Integrity |
|---|---|---:|---:|---|
| No-Omission Iteration 5 | `256d66de4e55e75403f21fa0867ed6777ad95aff76209da77ac33d91a6ce1eb3` | 130 | 1,673,349 | PASS |
| No-Omission base (28 Nov) | `8b0fef5c9ae47cf83df11a8047a346c673f0a6320692f07ccce39d7995128f9f` | 122 | 1,520,586 | PASS |
| Full No-Omission (27 Nov) | `bda60de505c7185ae7a510d49c0bb051e7dee3135c3a703853ff1c745234961d` | 122 | 1,517,658 | PASS |
| Latest No-Omission | `afefadc8106f86a062c9f51cc7fc0dcdb71ee339c024fb593f8c216131b9f511` | 121 | 1,514,343 | PASS |
| Initial GitHub source package | `3ec01089449340436277bb41816655168a265b30bc3a3c6a874d94b2368d5ade` | 113 | 1,478,028 | PASS |

All five ZIPs passed `ZipFile.testzip()`.

## Normalized path/hash comparisons

| Comparison | Shared paths | Changed shared files | First-only | Second-only |
|---|---:|---:|---:|---:|
| Iteration 5 vs Iteration 16 recovery | 130 | 54 | 0 | 33 |
| Iteration 5 vs No-Omission Iteration 3 | 130? | — | — | — |
| No-Omission base vs Iteration 5 | 121 | 45 | 1 | 9 |
| Full No-Omission vs Iteration 5 | 121 | 47 | 1 | 9 |
| Initial GitHub source vs Iteration 16 recovery | 113 | 52 | 0 | 50 |

The Iteration 5 vs Iteration 16 comparison is especially useful: every one of Iteration 5's 130 normalized paths exists in Iteration 16, 54 shared files differ, and Iteration 16 contains 33 additional paths. This establishes path containment, not semantic equivalence or that either snapshot is safe to overwrite with the other.

The two no-omission base archives share 121 paths with Iteration 5, with 45–47 changed files and 9 Iteration-5-only paths. The initial GitHub package shares 113 paths with Iteration 16, but 52 differ and Iteration 16 adds 50 paths. Thus the initial package is not a complete copy of the later recovery.

**Correction to comparison scope:** Iteration 5 vs Iteration 3 was not measured in this pass because the Iteration 3 extraction was not present in this runtime workspace. No comparison value is asserted.

## Independent Iteration 5 offline test reproduction

Command: `npm run test:offline`  
Environment: Node.js v22.16.0, npm 10.9.2.  
Result: **92 passed, 0 failed, 0 skipped** (83 primary offline contract/security checks plus 9 proxy/tenant-aggregation checks).

Coverage includes deny-by-default authorization, role/chapter separation, CSRF, demo-data safeguards and MAC controls, server-side entitlement enforcement, security headers/CSP, tenant aggregation guardrails, privacy export/deletion request review, consent ledger, authentication throttling, session cryptography and source-audit inventory.

This is source/contract evidence only. It does not establish dependency installation, full build, MongoDB-backed runtime, live HTTP tests, browser E2E, deployment or production readiness.

## Integration implications

- No-Omission Iteration 5 is now extracted, integrity-checked and independently tested.
- The initial GitHub package is confirmed to be smaller than and materially different from Iteration 16 recovery.
- Do not import the initial package as though it were the full current application source.
- Preserve unique files and review all 54 changed shared files between Iteration 5 and Iteration 16 before integrating.
- No canonical merged source candidate is established by this archive comparison.
- Production remains **NO-GO** pending source reconciliation, verified GitHub import, reproducible dependency/build, runtime/database/security/privacy/browser/operations release evidence.
