# Round86 — Round20 / Iteration16 source-lineage reconciliation

**Date:** 2026-12-05  
**Base:** main at `61cd52ebb00d6256e61363e328ec6d209326871e`  
**Status:** Read-only archive analysis; no application source selected or integrated. The 66-file divergence register is merged in PR #40.  
**Release:** Production NO-GO.

## Evidence examined

Two distinct Round20-named archives were verified; they must not be conflated:

1. The separately preserved **Round20 Source Recovery Candidate** at Library path `/AMMB Autonomous Handoff 2026-12-02/AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip` was materialized and independently hashed. It is 1,311,792 bytes, SHA-256 `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`, has 235 ZIP entries, and passed ZIP CRC validation. Its sidecar `.sha256` file matches this checksum.
2. The consolidated Library handoff ZIP `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip` contains a different archive named `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip`. That archive is 1,317,096 bytes, SHA-256 `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`, has 244 ZIP entries, and also passed CRC validation. Its checksum matches the consolidated handoff manifest.
3. The Iteration16 recovery archive embedded in the consolidated handoff is 1,700,529 bytes, SHA-256 `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`, has 176 ZIP entries, and passed CRC validation.

The earlier Round65 checksum was not a corrupted or mismatched Round20 artifact: it identifies the separately preserved Source Recovery Candidate, while 2df4… identifies the distinct full-project audit-remediation Round20 archive.

## Fresh normalized path comparison

The Round20 prefix `AMMBureau_app/` and Iteration16 prefix `AMMBureau_iteration16_recovery_2026-11-29/AMMBureau_iteration16_workspace/` were removed before comparing relative paths. Only regular files were counted; matching paths were compared byte-for-byte.

| Measure | Result |
|---|---:|
| Round20 Source Recovery Candidate files | 235 |
| Iteration16 files | 163 |
| Shared relative paths | 114 |
| Byte-identical shared paths | 48 |
| Divergent shared paths | 66 |
| Round20-only paths | 121 |
| Iteration16-only paths | 49 |

The arithmetic reconciles: 48 + 66 = 114; 48 + 66 + 121 = 235; 48 + 66 + 49 = 163.

## Archive identity clarification

The 3639… artifact was found in the Library and its exact SHA-256 and byte size were independently confirmed. The apparent checksum discrepancy is resolved: the 3639… archive is the separately preserved Round20 Source Recovery Candidate; the 2df4… archive is a distinct full-project audit-remediation archive. They are different named deliverables, not conflicting checksums for the same ZIP.

The correct source comparison in this report uses the separately preserved Round20 Source Recovery Candidate (235 files), not the similarly named full-project audit-remediation ZIP (233 files after extraction). The Iteration16 archive checksum `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` matches the prior record.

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
- The 66-path decision register is now recorded in `docs/ROUND86_66_FILE_DIVERGENCE_DECISION_REGISTER_2026-12-05.md` (merged PR #40). Next: review each critical application/configuration path with its imported modules, call sites and adversarial tests; record selected file hashes only after evidence supports a decision.

**Conclusion:** the exact separately recorded Round20 Source Recovery Candidate was recovered and verified. Against Iteration16 it yields 235 / 163 files, 114 shared paths, 48 identical, 66 divergent, 121 Round20-only and 49 Iteration16-only. The earlier 233 / 119 count applies to the distinct full-project audit-remediation Round20 archive. Archive identity is clarified; all 66 divergent paths still require provenance- and test-based review before integration.
