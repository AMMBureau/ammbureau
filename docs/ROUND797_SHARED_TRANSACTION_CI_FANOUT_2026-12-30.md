# Round797 — shared tenant-transaction CI fan-out across dependent domains — 30 December 2026

**Workstreams:** MAD, FMP, cross-border transfer assessment, Developer Platform, audit/data rights  
**Status:** Five dependent workflows now include the shared tenant transaction helper and its focused test; domain workflow runs are in progress/queued at report creation.

## Finding

After adding the shared tenant mutation transaction suite to the audit/data-rights workflow in Round796, a broader dependency review found four other policy workflows that exercise services using the same transaction boundary but did not watch the helper or execute its direct test suite.

The helper is security-critical: it runs tenant-scoped domain mutation, append-only audit persistence, notification outbox inserts and optional webhook outbox inserts inside one MongoDB transaction. Its tests cover audit failure, notification/webhook outbox failure, secret-bearing metadata rejection, actor-type boundaries and transaction/session closure.

## Changes

Added `server/tenantMutationTransaction.mjs` and `server/tenantMutationTransaction.test.mjs` to both push and pull-request path filters, and added a dedicated test step, in:
- `.github/workflows/mad-cleanup-policy.yml`
- `.github/workflows/fmp-policy-tests.yml`
- `.github/workflows/cross-border-transfer-policy.yml`
- `.github/workflows/developer-application-policy.yml`

Round796 already added the same coverage to `.github/workflows/audit-data-rights-policy.yml`.

No application runtime code changed.

## Exact commits and CI

- MAD workflow: `76593a088d5310aefa9e7538e78459f878318fd8`; [policy run 52645491415](https://github.com/AMMBureau/ammbureau/actions/runs/52645491415) queued at report creation; [recovery governance 52645491476](https://github.com/AMMBureau/ammbureau/actions/runs/52645491476) queued at report creation.
- FMP workflow: `5d03ba49c992a0a639c78f302638fdfeebca589f`; [policy run 52645474575](https://github.com/AMMBureau/ammbureau/actions/runs/52645474575) queued at report creation; [recovery governance 52645474388](https://github.com/AMMBureau/ammbureau/actions/runs/52645474388) in progress at report creation.
- Cross-border workflow: `dede3fd78e5e98c10d37d1f02f4265d7a3edf5a9`; [policy run 52645480905](https://github.com/AMMBureau/ammbureau/actions/runs/52645480905) in progress at report creation; [recovery governance 52645480963](https://github.com/AMMBureau/ammbureau/actions/runs/52645480963) queued at report creation.
- Developer Platform workflow: `79cd2dce760faa529550c1b976bbdadd0fcad4dd`; [policy run 52645486235](https://github.com/AMMBureau/ammbureau/actions/runs/52645486235) in progress at report creation; [recovery governance 52645486193](https://github.com/AMMBureau/ammbureau/actions/runs/52645486193) queued at report creation.
- Audit/data-rights workflow: `4add3e6de57f3b0c921556b93b4815663dd19707`; [policy run 52645288052](https://github.com/AMMBureau/ammbureau/actions/runs/52645288052) passed; [recovery governance 52645287864](https://github.com/AMMBureau/ammbureau/actions/runs/52645287864) passed.

## Operational boundaries

This is cross-domain CI dependency coverage, not proof that each domain is production-operational. MAC vault provisioning, live provider adapters, real partner funds/payouts, cross-border universal egress enforcement, OAuth production composition and MongoDB replica-set concurrency remain separate acceptance gates. No external secret was read, no provider action was executed, and no live money or user data was changed. Production remains **NO-GO**.
