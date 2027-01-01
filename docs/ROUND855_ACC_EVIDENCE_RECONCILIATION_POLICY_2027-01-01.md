# Round855 — ACC evidence, reconciliation and reversal policy foundation

**Date:** 1 January 2027  
**Branch:** `feat/acc-evidence-reconciliation-policy`  
**Workstream:** FMP / Autonomous Contribution Calculator (ACC), issue #1157  
**Scope:** source-level policy foundation; no live payment or contribution acceptance.

## Implementation

Added `server/fmpContributionIntakePolicy.mjs` and its Node test suite.

The policy defines three separate, immutable decision envelopes:

1. **Intake snapshot:** tenant/partner/agreement/package/version linkage, contribution classification, ISO currency, positive integer minor-unit amount, source reference, canonical receipt timestamp, bounded unique evidence references and explicit restrictions.
2. **Reconciliation decision:** only a received-but-unreconciled item may be reconciled; exact currency and amount equality are required, with statement evidence and a reconciler distinct from the original recorder.
3. **Reversal proposal:** requires an already reconciled original, independent actor, reason and evidence; the proposed reversal cannot exceed the original amount and does not mutate the original record.

Grant restrictions are mandatory. In-kind intake requires evidence references for the valuation record. Hostile proxies, accessor-backed objects, unexpected keys, invalid identifiers, invalid currencies and non-integer minor-unit values fail closed.

## Safety and scope

This is a pure policy foundation, not a persistence service, authenticated route, provider/bank integration, receipt issuer, accounting posting or payment workflow. Evidence references are identifiers only; the policy does not independently inspect or authenticate the referenced evidence. Reconciliation policy output is not proof of a bank/provider settlement event.

All outputs explicitly keep live funds acceptance, receipt issuance, entitlement creation, ledger posting and payout instructions disabled. No real funds are accepted or moved. ACC must still be integrated with authenticated tenant-scoped persistence, evidence retention, duplicate/idempotency controls, provider reconciliation, audit/outbox transactions, role separation and runtime tests.

## Verification

The new policy test suite is wired into `.github/workflows/fmp-policy-tests.yml` for push and pull-request changes. Exact-head CI is required before merge. This report must be added to the documentation catalogue and followed by a fresh whole-corpus integrity scan.

## Remaining programme

Continue CP persistence/publication integration, ACC persistence and provider evidence verification, AROC agreement-backed eligibility, AROCC exact entitlement arithmetic and immutable payable instructions, ADW provider submission/finality/reconciliation, and the parallel frontend, backend responsiveness, privacy, MAC/MAD, Developer Platform, WordPress/WooCommerce, jurisdiction and source-recovery workstreams. Production remains **NO-GO**.
