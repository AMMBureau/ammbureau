# Round646 — data-rights API contract and persistence gap — 28 December 2026

## Audit basis

Reviewed the current `main` versions of:

- `frontend/src/dataRightsLifecycle.mjs` and its tests.
- `server/dataRightsLifecyclePolicy.mjs` and its tests.
- `server/dataRightsReviewPolicy.mjs` and its tests.
- `server/models/DataRightsRequest.ts`.
- The complete recursive repository tree (813 files; not truncated).

This is a repository-source audit, not a live runtime or deployment test.

## Confirmed contract mismatch

The frontend transition helper accepts request types:

- `access`
- `export`
- `rectification`
- `erasure`

The Mongoose `DataRightsRequest` model currently persists only:

- `access_export`
- `account_deletion`

These representations are not one-to-one. In particular, mapping legacy `access_export` to either `access` or `export` would lose intent. Rectification has no corresponding persisted type in the current enum.

The frontend transition helper uses states including `requested`, `identity-review`, `approved`, `denied`, `processing`, `failed`, `completed`, and `cancelled`. The Mongoose model currently defines `pending`, `in_review`, `approved`, `rejected`, `completed`, and `cancelled`. Several transitions therefore cannot be persisted without a deliberate adapter/schema/lifecycle change.

The frontend contract also uses `id`, `tenantId`, and `subjectId`, while the Mongoose model uses `accountId` and relies on the tenant plugin. No verified authenticated data-rights API route/adapter connecting these contracts was found in the repository tree during this audit.

## Required remediation before operational claims

1. Define a versioned API DTO with explicit request-type and status semantics.
2. Preserve distinct access and export intent; do not infer one from legacy `access_export`.
3. Define an explicit compatibility/migration strategy for legacy records, including ambiguous records that must be held for review.
4. Reconcile all frontend lifecycle states with persisted states and server lifecycle validation, including bounded processing attempts and failure/retry semantics.
5. Derive tenant and subject identities from authenticated server context and persisted records, never client-supplied authority fields.
6. Implement authenticated, tenant-scoped routes for submission, review, independent approval, cancellation, processing, retry and completion.
7. Couple state transitions to durable audit/outbox writes using atomic persistence predicates and idempotency keys.
8. Add route-level contract tests, legacy-record migration tests, MongoDB integration tests and crash/retry/concurrency tests.

## Safety boundary

No automatic data migration or enum expansion was performed in this audit. No lossy type/status mapping was introduced. This report does not claim that authenticated routes, export/erasure executors, legal-hold integration, backup propagation, or transactional audit are implemented.

PR #874's model error-normalization hardening remains valid but does not close this integration gap.

## Whole-ecosystem status

This is one parallel workstream among the full AMMB programme. Full source recovery/integration, branch protection, authenticated application runtime, MAC/MAD provisioning, Developer Platform runtime, durable WooCommerce delivery, Telegram/shared-agent provisioning and production operations remain open.

The 97-requirement register remains **UNVERIFIED — NOT ACCEPTED**. Main branch protection remains disabled and requires administrator action under issue #1. Production remains **NO-GO**.
