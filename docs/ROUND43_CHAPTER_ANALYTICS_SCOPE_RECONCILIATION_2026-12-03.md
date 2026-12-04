# Round 43 — chapter analytics scope reconciliation

**Date:** 3 December 2026  
**Base:** Round42 isolated full source candidate  
**Disposition:** Candidate-only; production **NO-GO**

## Finding and correction

The chapter analytics endpoint derived its member-count filter through the chapter-assigned Account IDs, while the chapter dashboard and Member model use the member's own `chapterId` projection. That split could cause MAD analytics to undercount chapter members if the account/member chapter projections were temporarily inconsistent or a member record was not included in the derived account set.

The analytics endpoint now scopes `Member.countDocuments()` directly by `Member.chapterId` for chapter administrators, matching the dashboard and the Member data model. The Account-derived ID set remains in use for related records whose ownership is account-based (such as introductions and reports). Missing chapter assignment continues to fail closed with HTTP 403.

## Regression coverage

Added `scripts/chapter-analytics-scope-contract-tests.mjs` with two contracts:

1. Chapter analytics member counts use `Member.chapterId` and the Member schema declares that field.
2. Both chapter analytics and dashboard overview reject a chapter administrator with no chapter assignment.

The test file is included in `npm run test:offline`.

## Verification

- Full offline suite: **302 passed, 0 failed, 0 skipped**.
- New chapter analytics scope contracts: **2 passed**.
- JavaScript syntax checks: passed for the checked `.mjs` modules; the full offline parser/contract suite also completed successfully.
- Runtime preflight: **0/15 passed; 15 blocked** (project dependencies and lockfile absent; Docker/Podman/MongoDB/ClamAV unavailable; npm registry DNS returned `ECONNREFUSED`).
- Build: blocked before compilation by `TS2688: Cannot find type definition file for 'vite/client'`.

## Release and integration boundaries

- This is an isolated recovery candidate. No application source was merged into canonical GitHub `main`.
- No live MongoDB/Atlas request, migration, Vercel API call, environment mutation, deployment, or browser E2E test was performed.
- The 97-row implementation backlog classifications are unchanged. This correction improves an existing partially implemented analytics capability; it does not certify that module as runtime-complete.
- Production remains **NO-GO** until dependency installation/lockfile, clean build, live API/database, tenant/chapter negative tests, browser E2E, operational backup/restore, and deployment gates pass.
