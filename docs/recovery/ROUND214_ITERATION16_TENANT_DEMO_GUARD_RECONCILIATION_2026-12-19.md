# Round214 — Iteration16 tenant and demo-metadata guard reconciliation (19 Dec 2026)

## Result

A focused, isolated reconciliation patch was prepared against the preserved Round23 archive. It ports the stronger Iteration16 tenant/demo ownership controls while retaining the Round23 tenant query-safety middleware and broad application baseline.

**Disposition:** candidate patch archived for controlled replay; not integrated into canonical application source or production.

## Exact parent and provenance

- Parent archive: `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip`
- Parent archive SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`
- The patch was applied to a fresh extraction of this exact archive, not to the unrelated canonical preview workspace.
- Repository patch artifact: `recovery/patches/ROUND214_ITERATION16_TENANT_DEMO_GUARD_RECONCILIATION.patch`
- Git blob ID of the archived patch artifact: `5b4542df8afc5ba6dc173878d404b2bfad76680d`

## Reconciled behavior

1. **Aggregation isolation:** preserve Round23 recursive rejection of cross-collection/write stages and add the Iteration16 unscoped stages: `$search`, `$searchMeta`, `$geoNear`, `$vectorSearch`, `$changeStream`, `$collStats`, `$indexStats` and `$documents`. A malformed/non-array pipeline fails closed.
2. **Protected metadata:** treat `tenantId`, `demoBatchId` and `isDemoData` as server-owned. Reject dotted paths that touch these fields, and reject renames into or out of protected paths.
3. **Replacement writes:** explicitly disable `replaceOne` and `findOneAndReplace`; no replacement-write use case was found in the inspected candidate application. This avoids replacing a tenant-owned record while erasing its ownership or demo metadata.
4. **Query coverage:** retain tenant-scoped reads/writes and add `findOneAndRemove` and `count` hooks to the query middleware list.
5. **Document saves:** reject attempts to modify tenant/demo metadata on existing documents. On creation, overwrite caller-supplied demo markers using trusted tenant context.
6. **Bulk inserts and upserts:** always stamp `tenantId`, `demoBatchId` and `isDemoData` from trusted context, including clearing caller-supplied demo markers for non-demo sessions. Preserve cross-tenant upsert rejection.
7. **Regression contracts:** update the candidate's existing offline tests to assert the stricter behavior and ensure the aggregate suite still includes the new checks.

## Changed candidate paths

- `server/tenantContext.ts`
- `server/tenantQuerySafety.mjs`
- `scripts/tenant-query-safety-tests.mjs`
- `scripts/tenant-boundary-contract-tests.mjs`
- `scripts/demo-data-safety-tests.mjs`
- `scripts/offline-contract-tests.mjs`

## Verification

- A locally generated patch from the same source changes passed `git apply --check` against a fresh extraction of the exact Round23 archive; the repository-stored patch artifact is preserved separately by its Git blob ID and still needs an independent byte-for-byte replay check before sequential promotion.
- Full candidate offline suite on the locally patched fresh extraction: **246 passed, 0 failed, 0 skipped**.
- The suite includes TypeScript/TSX parser checks using the locally available TypeScript parser and source-level tenant, security, privacy, moderation, demo lifecycle and API contract checks.
- No dependencies were installed and no lockfile was fabricated.

## Acceptance boundary and remaining work

This is offline contract verification, not live Mongoose middleware execution. The patch still requires:
- clean dependency installation and complete TypeScript/server/frontend production builds;
- disposable MongoDB replica-set tests for tenant boundary behavior, upsert stamping, replacement rejection, concurrent writes and failure handling;
- authenticated API and browser E2E tests;
- review against all later security patches and the 97 authoritative requirements;
- replay against the selected reconciled source tree before canonical integration.

The npm registry DNS failure (`EAI_AGAIN`) remains a build/install blocker. The GitHub `main` branch is still unprotected due the outstanding administrator-permission gate. Do not apply database migrations or promote this candidate to production on the basis of offline tests.

**Production remains NO-GO.** No production database, provider account, Telegram secret or deployment was changed.
