# Round651 — versioned data-rights compatibility guard — 28 December 2026

## Finding

The canonical frontend request contract distinguishes `access`, `export`, `rectification` and `erasure`. The current Mongoose model stores only `access_export` and `account_deletion`. Persisted statuses also differ from the frontend lifecycle. No authenticated API route/adapter currently reconciles these contracts.

## Change in this branch

- Add a versioned API compatibility policy (contract v1).
- Keep legacy `access_export` explicitly ambiguous; never guess whether it means access or export.
- Keep legacy `account_deletion` unclassified for execution until its semantics are formally reconciled with erasure, legal holds and backup propagation.
- Mark all legacy statuses as unmapped and non-actionable until a versioned migration defines semantics.
- Reject persistence of the four modern API request types until the schema migration supports them distinctly.
- Classify legacy records as read-only/manual-review-required.
- Add regression tests and include them in tenant/privacy CI.

## Safety boundary

No data migration, enum expansion, authenticated route, status transition, export executor, erasure executor or live database operation is included. This is intentionally a fail-closed compatibility boundary, not a claim that data-rights workflows are operational.

## Required follow-on

1. Recover and reconcile the authentic API/service/worker lineage.
2. Approve a versioned DTO and migration with explicit legacy-record treatment.
3. Preserve separate access and export intent; quarantine ambiguous records.
4. Implement tenant-scoped authenticated routes and independent reviewer/approver enforcement.
5. Couple state changes with durable audit/outbox intent.
6. Verify migration, concurrency, retries, legal holds and backup propagation against disposable MongoDB and authenticated E2E.

Production remains **NO-GO** until these gates pass.
