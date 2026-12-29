# Round747 — synthetic-only XIRR cash-flow report

**Date:** 29 December 2026  
**Workstream:** Finance, Monetization & Partnerships; issue #910  
**Status:** Deterministic XIRR shadow calculator added; persistence, partner statements and legal/accounting approval remain outstanding.

## Scope

Adds `server/xirrShadowCalculator.mjs`, a pure calculation policy for dated synthetic cash flows:
- Requires an explicit synthetic-only scenario and formula version `fmp-xirr-v1`.
- Uses signed integer minor-unit cash flows and canonical calendar dates.
- Uses Actual/365 Fixed day-count convention.
- Requires exactly one cash-flow sign transition to avoid ambiguous multiple-root scenarios.
- Uses a bounded log-growth bisection solver and compensated summation.
- Emits a deterministic annualized rate in parts per million and a percentage display value.
- Rejects malformed dates, same-day-only flows, missing positive/negative flows, multiple sign changes, hostile object shapes, sparse arrays and unsupported rates.

Recovery-governance CI runs the new suite.

## Financial and operational boundary

The calculator is synthetic-only. It does not create partner entitlements, an investment offer, realised return, accrual, ledger entry, tax calculation, statement, accounting opinion or payout. It does not imply that a distributable pool exists. Actual instruments still require jurisdiction-specific legal, tax, accounting, AML/KYC, sanctions and Sharia review where represented as compliant, plus independent approval. No live financial execution is enabled.

## Remaining FMP work

Persisted dated cash-flow snapshots, contract/version linkage, calculation provenance, multi-partner reports, IRR/XIRR scenario comparison, statements, correction/reversal lifecycle, authenticated partner portal and reconciliation remain outstanding. Production remains NO-GO.
