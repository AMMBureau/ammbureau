

## Round141 — Round20 source-candidate recovery and independent reproduction — 10 December 2026

- Recovered the complete Library preservation bundle `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip` (88,704,592 bytes). Its 89-entry ZIP passed CRC validation; SHA-256: `86a89c83fd876396d5eadb708fc816469b84731081b740684976225f20d29171`. The bundle preserves 85 distinct original project ZIP archives according to its archive manifest, plus the Round20 and Iteration16 source artifacts.
- Extracted the original nested Round20 source archive from the handoff bundle. Its SHA-256 is `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`, matching the Round20 candidate notice/source manifest; the nested archive passes ZIP CRC validation (244 entries).
- Independently verified the standalone Round20 recovery candidate ZIP: SHA-256 `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`; ZIP CRC passes. Its embedded source manifest has 234 file records, and **234/234** candidate files match declared byte counts and SHA-256. Comparison to the original nested Round20 archive found **233/233 original source files byte-identical**; the only extra candidate file is `RECOVERY_CANDIDATE_NOTICE.md`.
- Extracted the candidate into an isolated workspace. Source roots contain `src/` 11 files and `server/` 69 files; `client/`, `api/`, `apps/` and `packages/` are absent. No `.env` or supported dependency lockfile is present. This is an MVP candidate tree, not proof that all planned modules are complete.
- Fresh independent verification: `npm run test:offline` **244 passed, 0 failed, 0 skipped**; Node syntax checks **70 checked, 0 failed**. These are isolated candidate tests, not canonical-main tests.
- Runtime preflight: **0/15 passed; 15 blocked** (dependencies and lockfile absent; Docker/Podman/MongoDB tools/ClamAV unavailable; npm registry DNS `ECONNREFUSED`). Build is **BLOCKED** at TypeScript `TS2688` because `vite/client` types are unavailable. No live MongoDB/API, browser E2E, production deployment or restore verification is claimed.
- The preserved Iteration16 recovery archive has SHA-256 `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`; it remains a distinct snapshot and must be reconciled, not overlaid blindly. Prior archive reconciliation records 143 divergent normalized file paths across the 85 historical source archives.
- Added detailed evidence at [docs/recovery/ROUND141_ROUND20_SOURCE_CANDIDATE_REPRODUCTION.md](docs/recovery/ROUND141_ROUND20_SOURCE_CANDIDATE_REPRODUCTION.md). No application source was imported into `main`; no PR was merged. The canonical main source-root absence recorded in Round139/140 remains unchanged. Production remains **NO-GO**.
- Next safe sequence: compare Round20, Iteration16 and the preserved archive snapshots file-by-file with security-sensitive lineage review; recover exact missing patch parents/payloads or create a newly named candidate with new hashes; restore dependencies/build; then run disposable database/API/security/privacy/MAC/browser/deployment acceptance before source integration.


## Round141 addendum — independently recomputed Round20/Iteration16 divergence — 10 December 2026

- Re-extracted the preserved Iteration16 archive from the 85-archive handoff bundle; independently verified SHA-256 `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`, 176 ZIP entries and CRC pass.
- Independently compared its 163 normalized files with the 233 original Round20 source files: 114 common paths, 48 byte-identical, 66 divergent, 49 Iteration16-only and 119 Round20-only. Divergent security/behavior-sensitive paths include `package.json`, `server/index.ts`, authorization, account/member models, notification services, security helpers, tenant context, validation, `src/App.tsx` and API client.
- This independently confirms that neither candidate can be overlaid onto the other by timestamp or copy order. A file-by-file review and explicit security decision are required before creating a canonical successor. See [Round141 reproduction and comparison](docs/recovery/ROUND141_ROUND20_SOURCE_CANDIDATE_REPRODUCTION.md).


## Round142 — Round20/Iteration16 security regression audit — 10 December 2026

- Compared security-sensitive Round20 and Iteration16 files directly. Confirmed Round20 bootstrap logic elevates an existing account to platform-admin/master-admin by email without verifying the configured bootstrap password; Iteration16 verifies active state and password hash before elevation. Treat this as **P0** until corrected.
- Confirmed Iteration16's cookie-session CSRF guard for mutating requests is absent in Round20; Round20 generic Origin middleware does not reject a missing Origin. Treat as **P1**.
- Confirmed proxy trust changed from opt-in `TRUST_PROXY=1` to hard-coded one hop, and Nginx changed from overwriting `X-Forwarded-For` with `$remote_addr` to appending `$proxy_add_x_forwarded_for`. Current Compose binds API to loopback, a mitigating constraint; still reconcile and test supported deployment topologies.
- Confirmed frontend CSP weakened from `style-src 'self'` and restricted image sources to `style-src 'unsafe-inline'` and `img-src ... https:`; Round20 also removed API-side CSP. Restore the strictest compatible policy with tests.
- Confirmed Round20 removed Iteration16's known-placeholder JWT-secret rejection; length-only validation can admit sufficiently long placeholders.
- Copied Iteration16 CSRF, proxy-hardening and bootstrap security contract tests into an isolated Round20 workspace and ran them there: **1 passed, 13 failed**. These are static contract failures, not live exploit demonstrations. No dependencies/API/DB were started.
- Round20's test command also omits several Iteration16 test files covering CSRF, source audit, proxy hardening, tenant aggregation and public/member discovery privacy. Preserve the later Round20 feature work while restoring these protections/tests; do not wholesale revert either snapshot.
- Detailed findings and remediation order: [Round142 security regression audit](docs/recovery/ROUND142_ROUND20_ITERATION16_SECURITY_REGRESSION_AUDIT.md). No application source was imported into `main`; production remains **NO-GO**.


## Round142 addendum — isolated candidate security remediation and tests — 10 December 2026

- Patched a separate Round20 working copy, not canonical `main`: restored bootstrap password verification and inactive-account refusal before privilege elevation; cookie-session CSRF checks; opt-in one-hop proxy trust; Nginx XFF overwrite; placeholder-secret rejection; strict API/frontend CSP; private API service; safe tenant-isolation smoke preflight; registration setup compensation and verification-token invalidation on email delivery failure. Restored corresponding contract tests and reconciled older assertions to the stronger private API/explicit proxy model.
- Focused security contract tests: **16 passed, 0 failed**. Combined offline suite: **260 passed, 0 failed, 0 skipped**. Node syntax checks: **74 passed, 0 failed**.
- Runtime preflight remains **0/15 passed; 15 blocked**: dependencies and lockfile absent, Docker/Podman/MongoDB/ClamAV unavailable, npm registry DNS `ECONNREFUSED`. No TypeScript/Vite build, live API/DB, E2E, deployment or restore proof is claimed.
- Created fresh 239-file source manifest and 240-entry ZIP candidate. Archive SHA-256: `ca109ab665ad6fab616eec27a6bd537024d6f717eca9c422455b0f6b11768a6e`; ZIP CRC validation passed. Detailed scope: [Round142 security regression audit and remediation](docs/recovery/ROUND142_ROUND20_ITERATION16_SECURITY_REGRESSION_AUDIT.md).
- Candidate archive is a separate recovery artifact, not integrated into GitHub `main`; remaining full source lineage reconciliation is still outstanding. Production remains **NO-GO**.


## Round142 path/hash reconciliation inventory addendum — 10 December 2026

- Added full `ROUND20_ITERATION16_FILE_RECONCILIATION.csv` to the isolated candidate archive. It records path, snapshot status, byte sizes and SHA-256 across 396 unique paths: 233 Round20, 163 Iteration16, 114 shared (48 identical, 66 divergent), 119 Round20-only and 49 Iteration16-only.
- Rebuilt the candidate manifest and archive after adding the CSV. Final archive has 241 ZIP entries; 240/240 manifest file records independently match bytes and SHA-256; ZIP CRC passes. Final archive SHA-256: `8f36b599bd87eebc378c0190af13c1e8c21c64ecfc8f6a66a4fc72466984b50b`.
- The full path/hash inventory does not replace semantic review of the 66 divergent files. No candidate source has been integrated into `main`.


## Round143 — tenant ownership and demo-data integrity remediation — 10 December 2026

- Continued semantic review of the 66 divergent Round20/Iteration16 shared paths in the isolated recovery candidate.
- Found a further tenant-integrity regression: ordinary tenant writes could preserve or introduce caller-supplied `demoBatchId` / `isDemoData` markers; dotted and nested protected metadata paths were not comprehensively rejected. This could misclassify genuine records as synthetic and expose them to MAC batch cleanup.
- Remediated the isolated candidate: trusted tenant middleware now overwrites or clears demo markers on new document saves and `insertMany`; existing document saves cannot alter demo metadata; query updates reject protected metadata in dotted/nested paths and replacement documents; upsert `$setOnInsert` metadata is validated before trusted stamping.
- Added regression coverage. Full offline suite: **262 passed, 0 failed, 0 skipped**. JavaScript module syntax checks: **74 passed, 0 failed**.
- Packaged a separately verified Round143 candidate archive: `AMMB_Round143_Tenant_Demo_Metadata_Integrity_Candidate.zip`; 242 ZIP entries, 241 file-manifest records, all 241/241 size and SHA-256 checks passed, ZIP CRC passed. Archive SHA-256: `eb24e40998b875ebf9abe827b7556e781b35d55ade6be9000fb787f4688bb961`.
- This is offline/source-level evidence only. Dependency install, lockfile, TypeScript/Vite build, Docker/MongoDB/API runtime, live tenant-isolation tests, malware scanning, browser E2E, backup/restore and deployment verification remain outstanding. The 66-file semantic review is not complete.
- No application source has been integrated into `main`. **Production remains NO-GO.**
- Detailed report: `docs/recovery/ROUND143_TENANT_DEMO_METADATA_INTEGRITY.md`.


## Round144 — concurrency-safe uniqueness for active workflows — 10 December 2026

- Continued semantic review found Round20 had dropped Iteration16 database uniqueness protections for active account-deletion requests, active verification requests and active Wali relationships. Read-before-create checks alone permit duplicate records under concurrent requests.
- Isolated candidate remediation: partial unique indexes now enforce one active deletion request per tenant/account, one pending or in-review verification case per tenant/account/type, and one invited or connected Wali relationship per tenant/member. Closed/revoked records remain historical.
- Duplicate-key races are mapped to HTTP 409 responses. Deletion-request active state is synchronized on creation, cancellation and administrative status transitions.
- Startup now performs tenant-scoped duplicate preflight before index creation. It fails closed and requires manual reconciliation if legacy duplicates exist; it does not delete or merge records. After a clean preflight it backfills the derived active flag on open legacy deletion requests.
- Focused tests: **4 passed**. Full offline suite: **266 passed, 0 failed, 0 skipped**. JavaScript syntax checks completed with no reported errors.
- Packaged Round144 isolated candidate: `AMMB_Round144_Concurrency_Uniqueness_Candidate.zip`; 244 ZIP entries, 243 manifest file records, all 243/243 byte-count and SHA-256 checks passed, ZIP CRC passed. Archive SHA-256: `917a0d85bee0e84997988e05fdbe23cf1bdf248cd3c88f34845e8db29aa4ed34`.
- MongoDB runtime is unavailable, so real index creation, duplicate migration behavior and concurrent HTTP race tests remain unverified. Dependency installation, full build, browser E2E and deployment gates remain outstanding. The 66-file semantic review is still incomplete.
- No application source has been integrated into canonical `main`. **Production remains NO-GO.**
- Detailed report: `docs/recovery/ROUND144_CONCURRENCY_UNIQUENESS.md`.
