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

## Precision follow-up — merged

- PR #841 merged as `06cd589aab7892255c403022b7f87f58211c6671` after all seven exact-head workflows passed (runs 52202217562, 52202217449, 52202217551, 52202217530, 52202217486, 52202217541 and 52202217572).
- The final denylist rejects Unicode control characters, explicit bidirectional control/override/isolate characters and Unicode line/paragraph separators, while preserving legitimate zero-width joiners used in some writing systems.
- PR #840 separately merged developer-application display-name validation, including a positive zero-width-joiner test; exact-head developer policy, frontend and recovery governance checks passed (runs 52202182212, 52202182216 and 52202182209).

## Scope boundary

This is policy-level validation only. It does not wire independent reviewer enforcement into authenticated server routes/workers, persist durable decision evidence, execute data export/erasure, or couple business mutations with transactional audit/outbox. Production remains **NO-GO**.
