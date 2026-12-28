# Round628 — data-rights identity Unicode integrity — 27 December 2026

## Merged increment

- PR #839 merged as `40b52e30bece7dcc19dbfd1214d96299d37cb2b4`.
- Data-rights reviewer-context and persisted lifecycle identity validation now reject Unicode control characters, bidirectional overrides/isolates/marks and Unicode line/paragraph separators.
- Regression tests cover actor, subject, tenant, reviewer and approver identity fields.

## Verification

Exact PR-head checks passed:
- Audit integrity and data-rights policy tests [52202010837](https://github.com/AMMBureau/ammbureau/actions/runs/52202010837).
- Recovery governance [52202010833](https://github.com/AMMBureau/ammbureau/actions/runs/52202010833).
- Frontend build/tests [52202010840](https://github.com/AMMBureau/ammbureau/actions/runs/52202010840).
- Erasure safeguard policy [52202010849](https://github.com/AMMBureau/ammbureau/actions/runs/52202010849).
- Tenant query safety [52202010822](https://github.com/AMMBureau/ammbureau/actions/runs/52202010822).
- Lifecycle model legacy update guards [52202010793](https://github.com/AMMBureau/ammbureau/actions/runs/52202010793).
- Data-rights reviewer policy [52202010863](https://github.com/AMMBureau/ammbureau/actions/runs/52202010863).

All seven corresponding post-merge workflows on merge commit `40b52e30bece7dcc19dbfd1214d96299d37cb2b4` completed successfully (runs 52202096114, 52202096119, 52202096167, 52202096180, 52202096197, 52202096057 and 52202096209).

## Precision follow-up

A follow-up PR #841 narrows the denylist to explicit bidi controls plus control/line separators, preserving legitimate zero-width joiners used in some writing systems. Do not describe that refinement as merged until its exact-head checks pass.

## Scope boundary

This is policy-level validation only. It does not wire independent reviewer enforcement into authenticated server routes/workers, persist durable decision evidence, execute data export/erasure, or couple business mutations with transactional audit/outbox. Production remains **NO-GO**.
