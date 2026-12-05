# Round86 — Round20 / Iteration16 source-lineage reconciliation

**Date:** 2026-12-05  
**Base:** main at `ba67183446ad858cc0bef270c66e2c1822c614e1`  
**Status:** Read-only archive analysis; no application source selected or integrated.  
**Release:** Production NO-GO.

## Evidence examined

The consolidated Library handoff ZIP `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip` was inspected directly. Its 89-entry structure contains nested Round20 and Iteration16 ZIP archives. Both nested archives passed ZIP CRC validation.

| Artifact | Bytes | SHA-256 | ZIP entries | Files |
|---|---:|---|---:|---:|
| Round20 nested in consolidated handoff | 1,317,096 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 244 | 233 |
| Iteration16 nested in consolidated handoff | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 176 | 163 |

## Fresh normalized path comparison

The Round20 prefix `AMMBureau_app/` and Iteration16 prefix `AMMBureau_iteration16_recovery_2026-11-29/AMMBureau_iteration16_workspace/` were removed before comparing relative paths. Only regular files were counted; matching paths were compared byte-for-byte.

| Measure | Result |
|---|---:|
| Round20 files | 233 |
| Iteration16 files | 163 |
| Shared relative paths | 114 |
| Byte-identical shared paths | 48 |
| Divergent shared paths | 66 |
| Round20-only paths | 119 |
| Iteration16-only paths | 49 |

The arithmetic reconciles: 48 + 66 = 114; 48 + 66 + 119 = 233; 48 + 66 + 49 = 163.

## Important checksum discrepancy

An earlier audit record (Round65 lineage) reported a Round20 ZIP SHA-256 of `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e` and size 1,311,792 bytes. The nested Round20 artifact in the consolidated handoff instead hashes to `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` and is 1,317,096 bytes.

These are not the same byte artifact. The consolidated handoff manifest agrees with the nested artifact's 2df4… hash and size. This report does not assume either artifact supersedes the other. Before source selection, retrieve the separately recorded 3639… artifact, verify its provenance and integrity, and run the same normalized comparison against it.

The Iteration16 nested archive checksum `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` matches the prior recorded checksum.

## Divergent source files requiring function-level review

The 66 divergent paths include high-risk application files:

- `server/index.ts`
- `server/authorization.ts`
- `server/security.mjs`
- `server/tenantContext.ts`
- `server/models/Account.ts`
- `src/App.tsx`
- `src/lib/api.ts`
- `package.json`
- `compose.yml`
- `nginx.conf`

No whole-file winner is selected. Each path must be reviewed by function, invariant and test coverage. Preserve stronger security behavior only after checking its dependencies and adversarial tests; do not overlay either archive wholesale.

## Safety and remaining work

- No source files were written to `main` or to an application integration branch.
- No database, credentials, demo data, customer data or deployment was touched.
- Exact Round72–Round76 patch payloads remain a separate unresolved recovery question; this archive comparison does not claim to recover them.
- Repository protection remains a prerequisite for application-source integration.
- Dependency installation and full TypeScript/Vite builds remain blocked by the previously recorded missing packages, missing lockfile and registry/cache failure.
- Next: retrieve the separately checksummed 3639… Round20 archive, repeat this comparison, then produce a file-by-file decision register with provenance, security invariant, tests and selected implementation for every divergent path.

**Conclusion:** the earlier Round66 path-count arithmetic is reproduced against the Round20 artifact embedded in the consolidated handoff. A material Round20 artifact checksum/size discrepancy remains open and must be reconciled before integration.
