# Round799 — member privacy and WooCommerce transaction dependency CI coverage — 30 December 2026

## Findings

A follow-up dependency audit identified three additional gaps in focused policy workflows:

1. `server/memberPrivacy.mjs` imports `areAccountsBlockedByRecords` from `server/memberBlockPolicy.mjs`. The member-discovery privacy workflow watched and tested the privacy projection, but did not watch or run the bilateral block gate used by viewer-aware discovery.
2. `server/woocommerceWebhookReceiptService.mjs` imports `normalizeTenantScope` and `commitTenantMutation` in addition to the webhook signature policy. The WooCommerce webhook security workflow did not watch or execute the focused tests for those shared tenant/transaction dependencies.
3. `frontend/src/providerWebhookInboxLifecycle.mjs` imports `snapshotPlainDataRecord` from `frontend/src/plainDataContract.mjs`. The provider webhook inbox workflow watched the dependency source but omitted its own regression test from path filters and test execution.

## Changes

- Commit `ea25b27baf6288383107997fed46eece634ce7cb`: `.github/workflows/member-discovery-privacy.yml` now includes `server/memberBlockPolicy.mjs` and `server/memberBlockPolicy.test.mjs` in push/PR path filters and runs the member-block policy tests.
- Commit `98bf0d44df5e3bf37b05395a9bf6051c0533015b`: `.github/workflows/woocommerce-webhook-security.yml` now includes `server/tenantScope.mjs`, `server/tenantScope.test.mjs`, `server/tenantMutationTransaction.mjs`, and `server/tenantMutationTransaction.test.mjs` in push/PR path filters and executes both focused shared-dependency test suites.
- Commit `e53c5404b68cad245500368bb0a292ef6601fc8d`: `.github/workflows/provider-webhook-inbox-policy.yml` now watches and runs `frontend/src/plainDataContract.test.mjs` as a direct dependency test for the provider inbox lifecycle.

## Verification

- Member discovery privacy policy passed on exact workflow commit: [run 52648298815](https://github.com/AMMBureau/ammbureau/actions/runs/52648298815).
- Recovery governance for the member-discovery workflow commit passed: [run 52648298842](https://github.com/AMMBureau/ammbureau/actions/runs/52648298842).
- WooCommerce webhook security policy passed on exact workflow commit: [run 52648317474](https://github.com/AMMBureau/ammbureau/actions/runs/52648317474).
- Recovery governance for the WooCommerce workflow commit passed: [run 52648317496](https://github.com/AMMBureau/ammbureau/actions/runs/52648317496).
- Recovery governance for the Round799 report commit [52648375209](https://github.com/AMMBureau/ammbureau/actions/runs/52648375209) passed.
- Provider webhook inbox policy and recovery governance for commit `e53c5404b68cad245500368bb0a292ef6601fc8d` were queued at this update: [policy run 52648555234](https://github.com/AMMBureau/ammbureau/actions/runs/52648555234), [governance run 52648555100](https://github.com/AMMBureau/ammbureau/actions/runs/52648555100).

## Scope and release boundary

These are CI dependency-coverage repairs, not new application runtime behavior. They do not establish database query composition, full tenant-bound route acceptance, production WordPress/WooCommerce installation acceptance, or full privacy enforcement. Production remains **NO-GO** pending all source provenance, reproducible install/build, security, API/database, E2E, staging, deployment, monitoring, backup/restore and rollback gates.
