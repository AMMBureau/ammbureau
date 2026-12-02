# Archive Lineage: Full-Project Audit Rounds 17–19 and No-Omission Iterations 2–3

**Audit date:** 2 December 2026  
**Scope:** Three full-project audit/remediation ZIPs and two no-omission ZIPs, including archive integrity, normalized manifests, consecutive comparisons and an independent Round 19 offline suite.

## Archive integrity and manifests

| Snapshot | ZIP SHA-256 | Files | Uncompressed bytes | Integrity |
|---|---|---:|---:|---|
| Full audit Round 17 | `4ec80b49a357fb96f13746b3b12b8639c75080e13b9ddf397b2bd85aa7162999` | 215 | 2,020,681 | PASS |
| Full audit Round 18 | `832c14fd40d6f165c67162f1d6c4cf2b5b9541656559bcd497db5a74d6513b8f` | 220 | 2,034,709 | PASS |
| Full audit Round 19 | `739dc16782fac9a1252d71e597bcad5289973d6454b6f45e3424a7517f65bc21` | 224 | 2,042,090 | PASS |
| No-omission Iteration 2 | `5767a35edbfacf22823e286155260b277585f85cf081e1f75af53066575fc169` | 122 | 1,527,605 | PASS |
| No-omission Iteration 3 | `b6e485c5aafbabf97d11104a76ea56d8116f908abf6b9bc445cbfd4cb6342ce8` | 122 | 1,529,338 | PASS |

All five ZIPs passed `ZipFile.testzip()`.

## Consecutive manifest comparisons

| Transition | Shared paths | Changed shared files | Added | Removed |
|---|---:|---:|---:|---:|
| Round 17 → 18 | 215 | 6 | 5 | 0 |
| Round 18 → 19 | 220 | 8 | 4 | 0 |
| No-omission Iteration 2 → 3 | 122 | 4 | 0 | 0 |

These comparisons show path continuity within each of the two lineages, with targeted modifications and additions. They do not establish that Round 19 or No-omission Iteration 3 is the canonical source for other archive families.

## Independent Round 19 offline test reproduction

Command: `npm run test:offline`  
Environment: Node.js v22.16.0, npm 10.9.2.  
Result: **229 passed, 0 failed, 0 skipped**.

The suite includes additional coverage for account role/chapter change session revocation, block-list atomic limits, discovery pagination boundaries, moderation appeal claims/submission/decision, enforcement compensation, suspension expiry, tenant query isolation, privacy export, erasure governance and other previously established security/source contracts.

This is an offline source/contract run. It does not prove dependency installation, full build, live database/API behavior, live HTTP security, browser E2E, Docker runtime or production readiness.

## Integration implications

- Rounds 17–19 are now extracted and compared.
- No-omission Iterations 2–3 are now extracted and compared. Their path sets are identical, with four changed files in Iteration 3.
- The no-omission archive family remains separate from the numbered full-project audit rounds and the Iterations 6–16 family. Do not collapse these histories based on names alone.
- Preserve all original archives and their provenance. A future integration candidate must reconcile unique files and semantic conflicts across all archive families.
- Production remains **NO-GO** until a single candidate is fully reconciled, imported to GitHub, dependency installation and build are reproducible, and runtime/database/security/privacy/browser/operations gates pass.
