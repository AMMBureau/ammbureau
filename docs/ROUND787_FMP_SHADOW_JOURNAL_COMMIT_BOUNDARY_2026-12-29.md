# Round787 — FMP shadow journal commit-boundary regression

**Date:** 29 December 2026  
**Status:** Test hardening; shadow-only accounting.

## Change

The shadow journal recording service already performs journal insertion and audit evidence within the tenant transaction. This round adds an explicit transaction-commit failure test, beyond the existing mutation and audit assertions.

The regression verifies that when the transaction callback completes but commit fails, the service rejects instead of returning a successful persisted-journal result. The harness also verifies abort handling and session cleanup.

## Limits

This is an in-memory service contract test, not replica-set durability or concurrent idempotency acceptance. The journal remains shadow-only: no live accounting posting, settlement, payment, wallet debit, or payout is enabled.
