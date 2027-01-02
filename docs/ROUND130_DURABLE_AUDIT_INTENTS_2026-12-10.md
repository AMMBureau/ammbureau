# Round130 — durable audit intents for selected privileged mutations

Date: 10 December 2026

## Finding
The recovered application candidate still has a shared `audit()` helper that catches `AuditLog.create()` failures and only emits a warning. A static inventory found 58 `await audit(...)` call sites in `server/index.ts`.

## Candidate remediation
Round130 adds a tenant-scoped `AuditIntent` model and persistence helper. A pending intent is persisted before the selected mutation; if creation fails, the mutation is not attempted. After mutation, a conditional transition marks the intent completed. If completion fails, the route fails and the pending intent remains for reconciliation.

Initial integration covers:
1. Tenant settings updates.
2. Privileged MFA enrollment confirmation.
3. Privileged MFA disablement.

A step-up and `audit.read`-protected tenant-admin endpoint exposes pending intents: `GET /api/admin/audit-intents/pending`. Results are tenant-scoped and capped at 100. The model indexes are explicitly initialized during startup.

Only non-secret metadata is recorded. OTPs, recovery codes, MFA secrets, passwords and session tokens are excluded.

## Verification
- Offline suite: **284 passed, 0 failed, 0 skipped**.
- Focused audit-intent tests: **8 passed**.
- JavaScript/MJS syntax and `git diff --check`: passed.
- Sequential replay of Round129 then Round130: clean; replay tree byte-identical to the candidate.
- Build blocked by `TS2688: Cannot find type definition file for 'vite/client'`.
- Runtime preflight **0/15**: dependencies/lockfile and runtime tools unavailable; npm registry DNS unreachable.

## Limitations
This is partial, candidate-only remediation:
- The other audit call sites have not been migrated.
- The legacy shared `audit()` helper still swallows failures; global audit integrity is not fixed.
- Mutation and intent completion are not in one MongoDB transaction. A pending intent is a reconciliation signal, not proof of whether the business mutation committed.
- The pending-intent endpoint is inspection only; no automatic reconciliation executor exists.
- No live MongoDB, replica-set, API, browser, multi-tenant or crash-injection verification was possible.

Production remains **NO-GO**. Do not integrate into canonical application source or deploy until lineage, branch protection, full audit migration, transaction/outbox semantics and live acceptance tests are satisfied.
