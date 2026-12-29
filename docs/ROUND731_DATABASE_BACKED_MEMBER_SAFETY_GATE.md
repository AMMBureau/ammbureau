# Round731 — database-backed bilateral member safety gate

## Change

Adds `server/memberSafetyAccessGate.mjs` and focused tests. The helper performs a tenant-scoped database query for both directions of a member block before a protected member interaction. It selects only tenant and block identity fields, uses lean records, delegates fail-closed record validation to the existing bilateral policy, and normalizes database/query errors to a deny-by-default result.

## Required integration contract

Authenticated server consumers must pass identities derived from trusted session and persisted resource context, never request-body tenant or account IDs. Invoke the gate before discovery projections, introduction creation/read, message send/read, private-media authorization, search exposure and notification fanout. Each consumer still needs an explicit integration and end-to-end test; this helper does not mount routes or automatically wire every consumer.

## Boundaries

- A matching block, malformed query evidence or database failure denies access.
- The query is constrained by tenant and checks both directed block orientations.
- No notification, audit, moderation report or external side effect is emitted by this read gate.
- No backend route framework or composition root is assumed.
- Production enforcement remains incomplete until every consumer is wired and verified in two-tenant integration tests.

## Verification

The unit tests cover bilateral query construction, both block directions, malformed/cross-tenant records, database failure and accessor rejection. CI results must be appended after the PR checks complete.


## Merge and CI evidence

- PR #996 merged to `main` at `f1498d23984b4c5e22500e310b2516ff53442af1`.
- All four PR-head checks passed: tenant isolation/privacy contracts, Round118/Round123 recovery artifact integrity, recovery documentation invariants, and frontend build.
- All four post-merge checks passed on the merge commit.
- Consumer wiring across discovery, introductions, messaging, media, search and notification fanout remains required; the helper alone does not establish end-to-end enforcement.
