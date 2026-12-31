# Round811 — finance journal append commit-failure regression (31 December 2026)

## Finding

The FMP workflow already runs the append service test suite and watches the service, test, shared tenant transaction and tenant-scope dependencies. The append service tests covered balanced posting, idempotency, reversal rules, authorization, accounting-period gates and invalid inputs, but did not exercise a transaction commit failure after the journal, audit and outbox callbacks had run.

The generic shared transaction helper has a commit-failure regression, but the FMP append service needed its own assertion that it never returns a successful journal result and that the transactional test harness rolls back all three write collections.

## Change

Extended `server/financeJournalAppendService.test.mjs` with a commit-failure mode in its transaction harness. The new regression:
- runs the journal append through the normal service path;
- forces failure at the transaction commit boundary;
- expects the operation to reject;
- verifies journal, audit and notification-outbox collections remain empty after rollback;
- verifies the session aborts and closes.

No production finance code or live ledger was changed.

## Validation boundary

The FMP workflow already executes this test file and covers shared transaction/scope suites. This regression is an in-memory transactional harness, not a MongoDB replica-set or write-concern acceptance test. FMP journal posting remains shadow-only; no live accounting, money movement, payout or partner ROI payment is activated.

## Programme status

Round810 member-profile mutation transaction CI coverage is merged as PR #1080 at `73ecf4fef4c802c27187f8da8365707c5caffcf2`. Round811 is merged as PR #1081 at `7fb8c631cab52ff9b6e9f46d36f1cd2a91d8937f`; all five exact-head checks passed (recovery artifact integrity, tenant isolation/privacy, recovery documentation invariants, FMP policy tests and frontend build).
