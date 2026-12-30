# Round800 — audit model transitive dependency CI coverage (30 December 2026)

## Change

Extended `.github/workflows/audit-data-rights-policy.yml` so changes to the AuditLog/NotificationOutbox model integration are exercised together with their shared dependencies.

Added push and pull-request path coverage for:
- `server/auditOutboxModelGuards.test.mjs`
- `server/lifecycleBulkWritePolicy.mjs` and its test
- `server/tenantContext.ts`

Added focused test steps for the AuditLog/NotificationOutbox model integration guards and the shared lifecycle bulk-write denial policy. This closes a workflow trigger/test omission: `AuditLog.ts` imports both the tenant-context plugin and lifecycle bulk-write policy, while the prior audit/data-rights workflow did not watch those shared dependency paths or run their direct lifecycle policy test. The model integration test also exercises the AuditLog and NotificationOutbox schema guards together.

## Verification

- Commit: `43089c31e67de73161ea1b4a2106d199c0f88793`.
- Audit integrity and data-rights policy workflow: [52649126168](https://github.com/AMMBureau/ammbureau/actions/runs/52649126168) — passed.
- Recovery governance workflow: [52649125972](https://github.com/AMMBureau/ammbureau/actions/runs/52649125972) — queued at report creation; refresh before treating governance as complete.

## Scope and remaining gates

This is CI dependency coverage, not implementation of global transactional audit adoption. The historical Round213 inventory describes a recovered candidate source, not canonical application routes. The complete reconciled server bootstrap and privileged mutation handlers are still absent from the canonical integration boundary. No live MongoDB replica-set transaction, universal route-level audit atomicity, failure-injection runtime acceptance, or production deployment is claimed.

Issue [#32](https://github.com/AMMBureau/ammbureau/issues/32) remains open. Production remains **NO-GO**.
