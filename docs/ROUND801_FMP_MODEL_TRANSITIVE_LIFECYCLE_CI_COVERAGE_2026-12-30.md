# Round801 — FMP model transitive lifecycle dependency CI coverage (30 December 2026)

## Change

Extended `.github/workflows/fmp-policy-tests.yml` so model-level changes to FMP's shared tenant-isolation and append-only lifecycle dependencies trigger the FMP policy suite.

Added push and pull-request path coverage for:
- `server/tenantContext.ts`
- `server/lifecycleBulkWritePolicy.mjs`
- `server/lifecycleBulkWritePolicy.test.mjs`

Added a focused test step for the shared lifecycle bulk-write denial policy. The FinanceJournal, RoiShadowSnapshot and PartnerSupportPackage models import both the tenant isolation plugin and lifecycle bulk-write guard; the prior FMP workflow did not watch these shared paths or directly execute the lifecycle policy test.

## Verification

- Commit: `972ef98fc7b5b627550179e0522517846562d6bb`.
- FMP policy workflow: [52711509161](https://github.com/AMMBureau/ammbureau/actions/runs/52711509161) — queued at report creation; refresh before claiming success.
- Recovery governance: [52711509168](https://github.com/AMMBureau/ammbureau/actions/runs/52711509168) — queued at report creation; refresh before claiming success.

## Scope and remaining gates

This is CI dependency coverage, not FMP operational completion. The connected-domain policies and synthetic shadow ledger/ROI foundations do not establish live funds acceptance, authenticated partner routes, production accounting settlement, bank/wallet custody or payout execution. MongoDB replica-set concurrency, rollback and route-level authorization acceptance remain outstanding. Live financial movement remains disabled; production remains **NO-GO**.
