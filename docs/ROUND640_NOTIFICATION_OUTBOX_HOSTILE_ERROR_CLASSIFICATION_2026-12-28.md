# Round640 — notification outbox hostile-error classification — 28 December 2026

## Summary

PR [#864](https://github.com/AMMBureau/ammbureau/pull/864) merged to `main` as `f5f91ba45638beb6851c75c2a453e807ac81bc15`.

The notification outbox lifecycle policy previously classified caught errors by evaluating `error instanceof Error` and reading `error.message`. A hostile Proxy object thrown by an input reflection trap could itself throw during those classification operations. The catch block could then leak the secondary exception instead of returning the intended fail-closed validation result.

The policy now brands its own validation errors in a private `WeakSet`. Catch blocks use only `WeakSet.has(error)` to decide whether to preserve a policy-generated error or normalize an untrusted thrown value. This does not inspect attacker-controlled prototypes or properties.

Regression tests use a Proxy-thrown error whose `getPrototypeOf` and `get` traps throw, and verify normalization in both persisted lifecycle validation and nested query-update validation. Existing policy-generated error codes remain unchanged.

## Verification

The exact PR head `9674d0a618ee7d3fbc2a13c43bfa3ab5d0eb057f` passed all eight unique required workflow groups:

- Notification outbox lifecycle policy
- Notification outbox worker
- Tenant query safety
- Frontend build and contract tests
- Lifecycle model legacy-update guards
- Tenant isolation and privacy contract tests
- Recovery documentation invariants
- Round118/Round123 recovery artifact integrity

All eight post-merge workflow groups also passed on `f5f91ba45638beb6851c75c2a453e807ac81bc15`.

## Scope and limitations

This is error-boundary hardening for pure policy functions only. It does not implement a durable transactional notification outbox, atomic worker leasing, persistent retries, provider delivery, authenticated routes, delivery monitoring or live multi-tenant runtime acceptance.

The notification worker and its policy CI passing does not prove that the end-to-end notification system is operational.

## Whole-ecosystem release boundary

The main application remains an isolated frontend preview workspace plus selected server policy/model foundations. The root package/server bootstrap, complete authenticated route/service/worker graph, MAC/MAD vault-backed provisioning, live database/API/browser acceptance, and full deployment operations remain incomplete or unaccepted.

All 97 requirements remain **UNVERIFIED — NOT ACCEPTED**. Main branch protection remains disabled and requires administrator action under issue #1. Production remains **NO-GO** until source lineage, branch governance, reproducible full application build, authentication, tenant isolation, privacy execution, integration, deployment, monitoring, rollback and staging acceptance are evidenced.

This report records only the verified policy change and must not be interpreted as completion of the notification module or the broader ecosystem.
