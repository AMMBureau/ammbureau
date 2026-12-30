# Round806 — member safety-block transaction CI coverage

**Date:** 30 December 2026  
**Status:** CI dependency coverage correction.

## Finding

The member safety-block service imports and invokes the shared `commitTenantMutation` helper. Its dedicated workflow, `.github/workflows/member-block-policy-security.yml`, previously triggered only for the standalone `memberBlockPolicy` policy and ran only that policy's test file. The repository already contains `memberSafetyBlockService.test.mjs`, but the dedicated workflow did not run it or the shared transaction-helper tests.

## Change

The workflow now:
- triggers for changes to the member safety-block service and its service tests;
- includes tenant-scope and shared tenant-transaction helper source/tests in its path filters; and
- runs the bilateral block policy, transactional block service, tenant-scope and shared transaction regression suites together.

## Verification boundary

The service tests use an in-memory dependency harness. The shared transaction tests are contract tests, not a live MongoDB replica-set test. This workflow correction does not establish that production routes are mounted, authentication is wired, or runtime tenant isolation has passed deployment acceptance.

No live member data, notifications, or database mutations were performed. Production remains **NO-GO**.
