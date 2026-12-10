# Round143 — tenant ownership and demo-data integrity remediation

**Date:** 10 December 2026  
**Candidate:** isolated Round20-derived source candidate; not integrated into `main`.  
**Disposition:** offline/source-level remediation passes; runtime verification remains blocked.

## New regression found

The Round142 semantic review found that the Round20 tenant-isolation plugin did not consistently treat demo-cleanup metadata as server-owned:

- New documents and `insertMany` rows created outside a demo batch could retain caller-supplied `demoBatchId` / `isDemoData` values.
- Query updates did not consistently reject changes to `demoBatchId` and `isDemoData`.
- The update scanner did not reject dotted or recursively nested protected paths such as `tenantId.child`, `profile.demoBatchId`, or nested `isDemoData`.
- Existing document saves could modify demo cleanup markers without a trusted MAC/demo execution context.
- Upsert `$setOnInsert` values needed explicit recursive validation before tenant middleware stamped trusted ownership metadata.

These gaps could let an ordinary tenant write cause genuine records to be classified as synthetic and later removed by MAC batch cleanup.

## Remediation applied to isolated candidate

- `tenantQuerySafety.mjs` recursively detects protected tenant and demo metadata in dotted paths and nested documents, rejects `$rename`, and fails closed on update pipelines.
- Replacement documents are scanned for protected metadata as well as operator updates.
- Tenant-scoped new document saves and `insertMany` always overwrite demo metadata from trusted AsyncLocalStorage scope; ordinary writes clear demo markers.
- Existing document saves reject modifications to demo metadata.
- Upsert `$setOnInsert` paths are validated before middleware stamps tenant ID and trusted demo-batch markers.
- Added regression tests for dotted, nested, replacement, and operator-update paths; updated static contracts to assert trusted metadata stamping and MAC cleanup safety.

## Verification

- Full offline suite: **262 passed, 0 failed, 0 skipped**.
- JavaScript module syntax checks: **74 checked, 0 failed**.
- Focused tenant query safety tests: **7 passed**.
- These checks do not establish live MongoDB middleware behavior, API runtime, cross-tenant exploit resistance, browser E2E, or production readiness.

## Remaining blockers and boundaries

- Dependency installation / lockfile and full TypeScript/Vite build remain blocked by unavailable package registry and missing dependencies.
- Docker/Podman, MongoDB, `mongod`, `mongosh`, and ClamAV are unavailable in this execution environment.
- No live API, MongoDB, tenant-isolation, malware-scanning, backup/restore, or browser E2E verification has been completed.
- The 66 divergent Round20/Iteration16 shared paths remain subject to full semantic review; this finding does not close that review.
- No application source has been committed to canonical GitHub `main`. This archive remains a separate recovery candidate.

**Release decision: NO-GO for production.**
