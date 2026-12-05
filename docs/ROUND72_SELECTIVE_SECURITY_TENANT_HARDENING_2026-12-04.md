# AMMB Round72 — selective security and tenant-isolation hardening

**Date:** 4 December 2026  
**Base:** exact Round20 recovery archive `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip`  
**Base SHA-256:** `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`  
**Candidate patch SHA-256:** `221466bd095f5f5a105e28c8147894fdba3df76fd92f230a4fe078b55d1851bd`

## 1. Scope and provenance boundary

This is an isolated candidate derived from the exact Round20 archive. It selectively reconstructs the recorded Round61 CSRF, Round63 session-claim, and Round67 tenant/demo metadata hardening changes.

It is **not** a byte-identical reproduction of a missing Round63 or Round67 full-source ZIP: those intermediate ZIP payloads are not present in the preserved 85-archive handoff bundle. The changes were reconstructed from the patch diffs stored in GitHub and applied/reviewed against the extracted Round20 tree. The missing intermediate archive hashes were not verified by this work.

No candidate source was imported into GitHub `main`. No production database, credentials, external evidence volume, real member data, or deployment was touched.

## 2. Changes in the 10-file candidate patch

1. Add cookie-session CSRF Origin/Referer validation for POST, PUT, PATCH and DELETE while leaving bearer-only requests without the ambient session cookie unaffected.
2. Restrict optional session claims to typed MFA-only fields (`mfaSetupOnly`, `mfaVerifiedAt`, `stepUpUntil`) so callers cannot override identity, tenant, role, issuer, audience, expiry or revocation claims.
3. Put session-claim regression tests in a dedicated test module. The previously published Round63 diff appended `test(...)` calls to `server/security.mjs` without importing `test`; literal application would throw `ReferenceError: test is not defined` when the security module loads. This candidate corrects the test placement rather than copying that defect.
4. Stamp demo-data ownership metadata from trusted tenant context on document saves, insertMany and upserts; reject caller changes to existing demo metadata.
5. Reject replacement writes for tenant-owned collections and include `count` and `findOneAndRemove` in tenant-scoped query operations.
6. Reject unsafe/unscoped aggregation stages including `$search`, `$searchMeta`, `$geoNear`, `$vectorSearch`, `$changeStream`, `$collStats`, `$indexStats`, and `$documents`.
7. Recursively inspect update payload objects as well as dotted paths, and fail closed on cyclic payload objects. The original Round67 helper checked dotted keys but did not recurse into object-form values such as `$set: { profile: { tenantId: 'forged' } }`. The candidate blocks nested `tenantId`, `demoBatchId`, and `isDemoData` fields while allowing ordinary nested profile updates and trusted direct `$setOnInsert` fields that the middleware overwrites.
8. Extend regression coverage and include all new security tests in `npm run test:offline`.

## 3. Verification — fresh clean extraction

The exact Round20 ZIP was freshly extracted into a clean workspace. The Round72 patch passed `git apply --check`, applied without conflicts, and was tested from that clean workspace.

| Check | Result |
|---|---:|
| Full offline contract suite | **250 passed, 0 failed, 0 skipped** |
| Focused CSRF/session/tenant/demo regression suite | **21 passed, 0 failed** |
| JavaScript/MJS syntax checks | **72/72 passed** |
| Patch application on fresh Round20 extraction | **PASS** |
| Package JSON parsing | PASS |

The standalone candidate patch is preserved as a downloadable artifact for this work session. Its SHA-256 is recorded above; it is not represented as merged application source.

## 4. Remaining build and runtime blockers

The build was attempted and stops at:

```text
error TS2688: Cannot find type definition file for 'vite/client'.
```

Runtime preflight remains **0/15 passed; 15 blocked**:

- project-local Vite, TypeScript, React, React DOM, Express, Mongoose, Vitest and tsx packages are not installed;
- no supported npm lockfile exists;
- Docker, Podman, MongoDB server/shell and ClamAV are unavailable;
- npm registry DNS/network access fails with `ECONNREFUSED`.

No lockfile was fabricated and no package versions were guessed. No live MongoDB/Mongoose middleware, API, CSRF HTTP, browser E2E, evidence-object storage, privacy erasure, deployment or backup/restore test was possible.

## 5. Next steps

1. Preserve Round20 and Iteration16 archives as immutable inputs and continue resolving the 66 shared-path divergences file by file.
2. Review the complete candidate diff and its callers; retain Round20 MFA, moderation, appeal, evidence, privacy and API safety functionality.
3. Restore npm registry access or provide a verified offline cache; install dependencies and generate a real lockfile.
4. Pass clean frontend/backend typecheck and build.
5. Run disposable MongoDB/API integration tests for tenant/chapter isolation, nested update attacks, aggregation bypasses, CSRF, MFA/step-up, MAC demo-data lifecycle, moderation/evidence and privacy erasure.
6. Only then open a source-integration PR for canonical review. Do not import this patch directly into `main` or deploy it based on offline tests alone.

**Production status: NO-GO.** The candidate has source-contract verification only; it is not a live application or production certification.
