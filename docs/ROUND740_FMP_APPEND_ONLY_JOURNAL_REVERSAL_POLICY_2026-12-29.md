# Round740 — append-only FMP journal reversal policy

**Date:** 29 December 2026  
**Workstream:** Finance, Monetization & Partnerships; issue #910  
**Status:** Pure policy implementation and automated regression coverage. No persistence or accounting execution.

## Change

Added `server/financeJournalReversalPolicy.mjs` and its Node regression suite. The `buildJournalReversal` function accepts an immutable source-journal snapshot, a distinct reversal journal ID, a bounded explanatory reason and a canonical UTC effective timestamp.

It validates the source with the existing balanced-journal policy and constructs a new journal with:
- The same currency.
- The same accounts, fund classes and integer minor-unit amounts.
- Every debit changed to a credit and every credit changed to a debit.
- The source journal ID retained as the reversal reference in the immutable result envelope.
- A distinct journal ID for the reversal.

The resulting journal is validated again through the existing fund-segregated balance policy. Restricted and unrestricted funds cannot be netted against each other. The original journal is never mutated; the same input produces the same output. Malformed, hostile, accessor-backed and unbalanced inputs are rejected.

## CI

The recovery-governance workflow now runs `server/financeJournalReversalPolicy.test.mjs` alongside the existing support-package, support-contract and balanced-journal policy suites.

## Required service-layer controls not delivered here

This is a pure deterministic reversal policy, not a persistent accounting system. Before it can be used operationally, a service must:
- Persist the original and reversal in a database transaction.
- Enforce a unique idempotency key and unique reversal-of constraint.
- Prevent edits/deletes to posted journals and serialize concurrent reversal requests.
- Atomically append immutable audit/outbox records with tenant, actor, authorization, request and correlation metadata.
- Enforce tenant/fund/account permissions and closed-period controls.
- Reconcile bank/payment-provider statements and support reviewed period close.
- Provide correction approval, reporting, retention, backup and restore evidence.

No database schema, authenticated route, wallet, payout, partner obligation or real-money movement is introduced. This increment does not authorize posting or prove funds are payable. FMP remains non-operational and financial execution remains NO-GO.
