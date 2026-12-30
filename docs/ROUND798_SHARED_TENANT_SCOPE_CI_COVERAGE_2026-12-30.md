# Round798 — shared tenant-scope dependency CI coverage — 30 December 2026

## Finding

The shared `server/tenantMutationTransaction.mjs` helper directly imports `server/tenantScope.mjs` and calls `normalizeTenantScope`. Rounds796–797 added the transaction helper and its tests to five dependent policy workflows, but those workflows still did not watch the helper's direct tenant-scope dependency or execute its focused tests. A change to tenant normalization could therefore alter transaction behavior without triggering all dependent policy suites.

## Changes

Updated all five workflows to add both `server/tenantScope.mjs` and `server/tenantScope.test.mjs` to push and pull-request path filters, and to execute `node --test server/tenantScope.test.mjs` alongside the shared transaction tests:

- Audit integrity and data rights: `a8ee768dd49ed15d3c4994ec7e88eeb1755b8ba5`
- MAD cleanup: `abca58ba5d49467f8684761f48024c69ba81b70c`
- FMP: `6b741d3aebe46e71c122ce61bdb3b2a3a5f01eb8`
- Cross-border transfer: `65da9a3e3bca7b235fa7268f4c0b53be19083283`
- Developer Platform: `7671b6c50b6df36ca5c7a7ba07c7811d0c7d498d`

## Verification

All five focused domain policy workflows passed on their exact commits:

- [Audit/data-rights policy](https://github.com/AMMBureau/ammbureau/actions/runs/52646539080)
- [MAD cleanup policy](https://github.com/AMMBureau/ammbureau/actions/runs/52646544534)
- [FMP policy](https://github.com/AMMBureau/ammbureau/actions/runs/52646552017)
- [Cross-border transfer policy](https://github.com/AMMBureau/ammbureau/actions/runs/52646558173)
- [Developer Platform policy](https://github.com/AMMBureau/ammbureau/actions/runs/52646564777)

All five corresponding recovery governance checks subsequently passed on the exact workflow commits: audit/data-rights [52646539221](https://github.com/AMMBureau/ammbureau/actions/runs/52646539221), MAD [52646544553](https://github.com/AMMBureau/ammbureau/actions/runs/52646544553), FMP [52646551779](https://github.com/AMMBureau/ammbureau/actions/runs/52646551779), cross-border transfer [52646558099](https://github.com/AMMBureau/ammbureau/actions/runs/52646558099), and Developer Platform [52646564792](https://github.com/AMMBureau/ammbureau/actions/runs/52646564792). Recovery governance for the initial report commit [52646649535](https://github.com/AMMBureau/ammbureau/actions/runs/52646649535) and index commit [52646687968](https://github.com/AMMBureau/ammbureau/actions/runs/52646687968) also passed. The latest RECOVERY_STATUS commit governance run [52646695991](https://github.com/AMMBureau/ammbureau/actions/runs/52646695991) was still in progress at this update.

## Scope and release boundary

This is CI dependency coverage only. It does not establish complete transactional call-site adoption, production MongoDB replica-set behavior, full domain runtime integration, or production readiness. No destructive MAD cleanup, live FMP payout, provider deployment, or external side effect was enabled. Production remains **NO-GO** pending source provenance, reproducible install/build, security, API/database, E2E, staging, deployment, monitoring, backup/restore and rollback acceptance.
