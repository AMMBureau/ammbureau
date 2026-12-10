# Round125 — Active-request uniqueness and race-condition remediation candidate

**Date:** 10 December 2026  
**Parent candidate:** Round23  
**Parent archive SHA-256:** `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`  
**Patch SHA-256:** `22edc10121f87d4a874c99366d5813124df81bf33ea1ec686cf094539eb619e2`  
**Patch bytes:** 74,130  
**Disposition:** CANDIDATE PATCH; OFFLINE TEST PASS; DATABASE/BUILD RUNTIME NOT VERIFIED.  
**Production:** NO-GO.

## Implemented candidate changes

1. Add an `active` marker and partial unique index for open account-deletion requests per tenant/account.
2. Add partial unique indexes for active verification cases per tenant/account/type and active Wali relationships per tenant/member.
3. Run read-only duplicate preflights across all three collections before any backfill. Any duplicate group blocks startup and prevents marker writes/index creation.
4. Require explicit `ALLOW_ACTIVE_DELETION_REQUEST_BACKFILL=true` before updating legacy active/inactive markers. No records are deleted or merged.
5. Make deletion-request creation catch duplicate-key races; cancellation and review use conditional updates.
6. Make Wali invitation creation catch duplicate-key races; acceptance and revocation use compare-and-set updates.
7. Add the runtime-module TypeScript declaration and ten offline contract tests.

The current Wali index permits one active Wali relationship per member. Multiple guardians require a separately designed approval/access model before relaxing that constraint.

## Validation

| Check | Result |
|---|---:|
| Focused new tests | 10 passed |
| Full offline suite | 256 passed, 0 failed, 0 skipped |
| JavaScript syntax | 72 passed |
| `git diff --check` | Passed |
| Clean patch replay on fresh Round23 extraction | Passed |
| Clean replay offline suite | 256 passed, 0 failed, 0 skipped |
| Production build | Blocked: TS2688 missing `vite/client` |
| Runtime preflight | 0/15 passed; 15 blocked |
| MongoDB runtime | Not run; no disposable MongoDB available |

MongoDB 7 supports `$in` in `partialFilterExpression`; see the [MongoDB 7.0 createIndexes reference](https://www.mongodb.com/docs/v7.0/reference/method/db.collection.createindexes/). This confirms operator compatibility only, not live index creation.

## Required acceptance before source integration

1. Run read-only duplicate inventory against a disposable copy of the target database and inspect every duplicate group.
2. Verify tenant IDs and account ownership before the explicit marker backfill.
3. Run the backfill only after approved review; verify matched/modified counts and rerun preflight.
4. Create the three indexes on MongoDB 7 and prove concurrent duplicate creates return conflict without duplicate rows.
5. Verify rejected verification cases and revoked Wali relationships remain historical and resubmission works.
6. Confirm the one-active-Wali rule against the multi-guardian roadmap requirement.
7. Complete clean dependency installation, TypeScript/Vite build, API tests, tenant-boundary tests and browser E2E.
8. Reconcile remaining Round20/Iteration16 source drift and establish branch protection before canonical integration.

## Limitations

Offline tests use fake collection adapters and static route assertions. They do not prove live MongoDB index creation, concurrent database behavior or migration safety. No production database was connected or modified. No lockfile was generated. No application source was integrated into `main`, and no deployment was performed. All 97 requirements remain `UNVERIFIED — NOT ACCEPTED`.

**Conclusion:** Round125 is a provenance-bound, cleanly replayable candidate patch with 256 offline tests passing. It is not production-ready. Production remains **NO-GO**.
