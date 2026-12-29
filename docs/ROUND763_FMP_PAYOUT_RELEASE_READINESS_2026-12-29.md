# Round763 — FMP controlled payout release readiness policy

**Date:** 29 December 2026  
**Status:** Read-only release-gate policy and tests added. It does not initiate, queue, sign or send payments.

## Readiness controls

The policy requires explicit evidence for wallet ownership and destination allow-listing, active partner agreement, beneficiary due diligence, sanctions screening, jurisdictional permission, tax treatment, reconciled available funds, revenue attribution, approved ROI, period-close controls, dispute clearance, idempotency reservation and writable audit chain. It also requires two distinct approvers.

The policy rejects unknown fields and accessor properties and validates approver arrays without invoking getters. Its result reports blockers only and confirms that no payment or wallet mutation occurred.

## Runtime obligations

The service must retrieve and authenticate current evidence from authoritative sources, enforce jurisdiction-specific legal/accounting review, reserve payout idempotency atomically, verify wallet ownership and destination changes, apply dual-control approvals, create immutable receipts, and reconcile provider callbacks and ledger entries. A separate explicit release command and controlled provider adapter are required. This policy does not authorize live payouts or wallet transfers.
