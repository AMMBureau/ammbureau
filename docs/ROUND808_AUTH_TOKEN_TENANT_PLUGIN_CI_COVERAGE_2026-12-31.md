# Round808 — Auth-token tenant plugin CI coverage

Date: 2026-12-31

## Finding

The AuthToken model installs `tenantIsolationPlugin` from `server/tenantContext.ts` before registering its one-time-consumption lifecycle middleware. The dedicated auth-token lifecycle workflow previously watched the AuthToken model, lifecycle policy, tests and workflow file, but did not watch the tenant-context plugin source itself.

A change to the plugin could therefore affect the AuthToken tenant-scoping boundary without triggering this focused lifecycle workflow.

## Change

Both `push` and `pull_request` path filters now include `server/tenantContext.ts`. The existing test command remains:

```sh
node --test server/authTokenLifecyclePolicy.test.mjs
```

This keeps the auth-token model wiring and tenant-scoped atomic consume assertions in the focused check when the plugin implementation changes.

## Scope and limitations

- This is CI trigger coverage, not a change to token runtime behavior.
- The focused suite validates the AuthToken lifecycle policy and source-level middleware ordering. It does not replace full tenant-isolation integration tests or database-backed concurrency tests.
- No authenticated email-verification or password-reset HTTP route is introduced by this change.
- No token values, hashes, credentials or other secrets are included in this documentation.
- Production readiness remains gated on complete authenticated runtime integration, database-backed isolation/concurrency evidence, and the wider security/privacy acceptance programme.
