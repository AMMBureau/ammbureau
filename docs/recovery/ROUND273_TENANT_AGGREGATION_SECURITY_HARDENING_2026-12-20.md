# Round273 — tenant aggregation security hardening and CI coverage

**Date:** 20 December 2026  
**Base:** `5c073c818155f8ba9051acb4dae08dd745b88640`  
**Scope:** Additive hardening of the canonical tenant query guard and automated execution of existing tenant/privacy contract tests.

## Finding

The canonical `server/tenantQuerySafety.mjs` already rejected cross-collection joins, write stages, search/geospatial/collectionless stages, and server metadata stages including `$collStats` and `$indexStats`. However, it did not reject four server-global introspection stages that cannot be made tenant-safe by prepending a tenant `$match`:

- `$currentOp`
- `$planCacheStats`
- `$listLocalSessions`
- `$listSessions`

The Round38 preserved candidate independently documented these stages as prohibited. The Round38 scanner implementation itself was not copied because canonical main has stronger fail-closed behavior for malformed pipelines, recursive cycle detection, and shared acyclic references.

## Changes in this PR

1. Added the four missing global-introspection stages to the existing canonical denylist without removing or weakening any existing guard.
2. Added regression tests for each stage at top level, inside `$facet`, and nested through multiple facet levels.
3. Extended the recovery-governance workflow with a dedicated Node 22 security-contract job that runs:
   - tenant query safety and discovery privacy tests;
   - tenant-owned model plugin registration coverage;
   - active-request unique-index migration preflight contracts.
4. Retained the existing recovery documentation invariant job.

## Provenance and source-lineage boundary

Round38 ZIP was independently materialized and hashed (3,630 bytes; SHA-256 `604b4929c87d02ddd28ade5ce9ea2427ae439f41398ddf959e84a9e8595758ce`). Its exact source/test paths were inspected. Only the four-stage denylist delta and matching test intent were adapted. The Round38 scanner was not overlaid.

This is a narrowly scoped security correction, not a wholesale Round20/Iteration16 source reconciliation. It does not integrate the missing application bootstrap or establish full backend runtime readiness.

## Verification required

The PR CI must pass both recovery documentation invariants and all three security-contract suites before merge. This PR does not run a live MongoDB, browser E2E, authenticated multi-tenant API, migration, or deployment.

## Remaining recovery and release blockers

- Round20/Iteration16 still have 66 divergent shared paths requiring function-level reconciliation.
- Round274 clarifies the Round68 inventory: an older 121-file archive named `AMMBureau_latest_no_omission_audit_remediation.zip` exists (SHA-256 `afefadc8106f86a062c9f51cc7fc0dcdb71ee339c024fb593f8c216131b9f511`), but it does not match the distinct 322-file target archive SHA-256 `6c8f5c590530de712af8a65976239d2bee12c3a19946a701eb2e8a0961774ad4`; the exact target remains missing.
- Exact Round129/130/131 and Round161/162/163 source payload archives/patches are not present in the inspected Library listing; reports and partial evidence do not replace payload bytes.
- Complete integrated API bootstrap, root/server dependency graph, transactional audit/outbox, erasure executor, MAC/MAD, and autonomous agent lifecycle remain unverified/incomplete.
- GitHub `main` branch protection remains disabled. The connected integration can read protection state but exposes no write action for changing it; repository administrator settings are required.

**Release decision: PRODUCTION NO-GO.** No database migration or production deployment is authorized by this change.