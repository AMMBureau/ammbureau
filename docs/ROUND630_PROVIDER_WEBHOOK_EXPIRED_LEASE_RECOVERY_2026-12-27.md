# Round630 — provider webhook expired-lease recovery — 27 December 2026

## Merged increment

- PR #843 merged as `c8ecbb4d91e1c7faa5c44d32609caeea0d7feb2e`.
- A `processing` webhook can now be claimed again only after its current worker lease has expired.
- Reclaiming increments the existing non-negative safe-integer attempt counter and remains subject to the configured positive safe-integer maximum.
- A processing record whose lease expired on its final allowed attempt can be explicitly moved to `dead_letter`; this prevents a crashed final-attempt worker from stranding the record indefinitely.
- Active lease ownership and expiry checks for completion, retry and ordinary dead-letter transitions remain enforced.

## Exact-head verification

All seven exact-head checks for commit `830b76b646e07a34c60e5f1b2b3f8e2f5645d57c` passed:

- Provider webhook inbox policy: runs 52202721765 and 52202710787.
- Frontend build: run 52202721745.
- Frontend navigation unit tests: run 52202721803.
- Tenant isolation and privacy contracts: run 52202721833.
- Recovery documentation invariants: run 52202721833.
- Round118/Round123 recovery artifact integrity: run 52202721833.

## Scope and remaining work

This remains a pure lifecycle state machine. It does **not** implement durable lease compare-and-set, atomic claims, persistence, authenticated worker identity, durable dead-letter storage, transactionally coupled domain mutation/outbox, or live provider processing. Those server/runtime requirements remain open. Post-merge workflow runs were queued when this report was prepared and are not represented as passed here.

Production remains **NO-GO**.
