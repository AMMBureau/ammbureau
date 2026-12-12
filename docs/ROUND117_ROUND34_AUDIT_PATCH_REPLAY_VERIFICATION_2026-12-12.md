# Round117 — Round34 audit remediation patch replay verification (2026-12-12)

## Result
A fresh extraction of the exact Round20 recovery archive was used to replay the locally retained Round34 transactional-audit patch. The audit writer and transaction helper changes applied and their focused tests passed. The patch is not a clean full replay: one `package.json` script-list hunk failed because the archived Round20 manifest differs from the patch's expected predecessor. This is recorded as a partial replay, not a patch acceptance.

## Immutable inputs
- Round20 archive: `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip`
- Round20 archive SHA-256: `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`
- Round34 patch: `AMMB_ROUND34_TRANSACTIONAL_AUDIT_FOUNDATION.patch`
- Round34 patch SHA-256: `815af645c988d5983e45106b76bd47fbc73d5cd92d43db2c56dbd533eb28a842`
- Round33 predecessor patch SHA-256: `6bfe3a00ce7b7f8398641741bdc81b2f477c52ac3f19c1e1c9a4d670a4edb9ac`

## Replay procedure and result
1. Extracted the Round20 ZIP into a clean temporary workspace.
2. Ran a non-mutating dry-run of Round34 with path strip level `-p2`: source files were located; the package script hunk failed at its expected context.
3. Applied Round34 in batch mode to the disposable extraction. The following files applied: `compose.yml`, `docs/AUDIT_INTEGRITY.md`, `docs/DEPLOYMENT.md`, `scripts/audit-write-fail-closed-tests.mjs`, `scripts/audited-transaction-tests.mjs`, `scripts/production-compose-safety-tests.mjs`, `server/auditWrite.d.mts`, `server/auditWrite.mjs`, `server/auditedTransaction.d.mts`, `server/auditedTransaction.mjs`, and `server/index.ts`.
4. The `package.json` hunk did not apply; Git-style reject file records the expected predecessor script list. No attempt was made to force or hand-edit this hunk.

## Verification on the disposable Round20 replay
- Focused audit/transaction/Compose tests: **13 passed, 0 failed**.
  - Fail-closed writer persists and propagates storage errors.
  - API audit helper has no catch-and-continue fallback.
  - Business mutation and audit insert use the same MongoDB session.
  - Audit failure aborts transaction and closes session.
  - Mutation failure prevents audit write and closes session.
  - Replica-set Compose contract is asserted.
- Existing Round20 `npm run test:offline`: **245 passed, 0 failed, 0 skipped**.
- These suites ran against the disposable Round20 extraction with Round34's source hunks applied, except the package script-list hunk. The focused new suites were invoked explicitly, so their omission from the failed package script hunk did not prevent this test run.
- SHA-256 of applied helper files:
  - `server/auditWrite.mjs`: `b1d24f246872e16820a72809e86a521a2c63ee5d5a2d1d4fd27cb9860d41b02e`
  - `server/auditedTransaction.mjs`: `97ec685ceae834c3d719fe7852fbe2832fbe670a193f0cb07e4ed3a848bfa7cf`
  - `server/auditWrite.d.mts`: `68964fab482c25a13d5df38da8d7528b5f39fe66afa357012d938af53723f86d`
  - `server/auditedTransaction.d.mts`: `5b99a24dd1e32e32becd56b4b5449fb459041eab15a643dd31757f896e9b9756`

## Security interpretation and limitations
- This establishes useful candidate behavior: the shared writer propagates persistence errors, and the helper can atomically couple a supplied MongoDB mutation with its audit insert when all writes use the supplied session.
- It does **not** prove that every privileged route uses the transaction helper. The patch report itself limits the transactional wiring to the tenant settings mutation path; other privileged routes still require inventory and conversion or a durable outbox.
- This replay is Round20-derived. It does not reconcile the Round23/Iteration16 divergent files or prove compatibility with the current Round23 candidate.
- No live MongoDB replica set, HTTP server, browser, dependency-backed build, or production deployment was available/verified.
- No source change from this replay was transferred to GitHub application code. It remains an isolated verification artifact.

## Required next action
Recover the exact Round33 and Round34 patch sequence and replay it against its intended parent lineage, including the Round33 package changes, then compare each changed path with the current Round23 and Iteration16 sources. Port the fail-closed writer and transaction helper only through a new, reviewed source candidate, enumerate every critical mutation route, and add failure-injection plus disposable replica-set tests. Keep issue #32 open and production NO-GO until global critical audit atomicity is demonstrated.
