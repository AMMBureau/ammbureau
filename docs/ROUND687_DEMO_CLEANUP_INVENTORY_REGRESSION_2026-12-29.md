# Round687 — demo cleanup inventory regression coverage

Date: 29 December 2026  
Canonical repository: `AMMBureau/ammbureau`

## Change merged

PR #944: [Round687 demo cleanup inventory guards](https://github.com/AMMBureau/ammbureau/pull/944)  
Merge commit: `3c0836f21e7d0956d3b71a40211393d772caed71`

Added `server/demoDataCleanupInventoryPolicy.test.mjs` with regression coverage for:

- Exact one-to-one correspondence between every current `server/models/*.ts` schema and the declarative cleanup inventory, including duplicate detection.
- Explicit supported lifecycle classification and non-empty rationale for each model.
- Exact demo provenance, tenant and batch binding, including mismatch denial.
- Non-destructive handling for governance-retained records, token revocation, outbox cancellation and tenant boundary records.
- Routing moderation evidence through the distinct `delete-evidence-before-metadata` action.
- Fail-closed handling of accessor properties, hostile proxies and unregistered models.

## Validation and correction

The first exact-head run exposed an incorrect test expectation: the policy intentionally permits the dedicated `delete-evidence-before-metadata` action, rather than rejecting evidence targets as generic non-destructive records. The test was corrected to assert that the distinct ordered action is returned. No production policy was weakened.

On corrected exact head `f22dc3ad096737cc14983867e38efdd48504ced6`, all checks passed:
- Frontend build and contract tests.
- Tenant isolation and privacy contracts.
- Round118/Round123 recovery artifact integrity.
- Recovery documentation invariants.

PR #944 was merged only after exact-head checks passed and GitHub reported it mergeable.

## Limits and remaining acceptance

This is regression coverage, not a cleanup executor. It does not implement or prove:
- Token revocation or pending notification cancellation.
- Ordered external encrypted evidence-object deletion and metadata cleanup.
- Complete generation provenance across every derived/external artifact.
- Durable fail-closed cleanup receipts or transactional audit/outbox coupling.
- Crash-safe idempotent retry and all-tenant orphan/missing-object reconciliation.
- Live disposable multi-tenant MongoDB, private object-store or browser E2E acceptance.

Issues #3 and #4 remain open. MAC/MAD runtime generation controls, reversible visibility, batch cleanup, retention/hold handling and the emergency kill switch remain unverified in an authenticated integrated runtime. Production remains **NO-GO**.
