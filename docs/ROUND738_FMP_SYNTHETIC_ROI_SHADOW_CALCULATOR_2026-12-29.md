# Round738 — deterministic synthetic FMP ROI shadow calculator

**Date:** 29 December 2026  
**Workstream:** FMP issue #910  
**Status:** Pure deterministic calculation contract and regression suite. Synthetic-only; no persistence or money movement.

## Files

- `server/roiShadowCalculator.mjs`
- `server/roiShadowCalculator.test.mjs`

## Calculation contract

The exported `calculateSyntheticRoiShadow` accepts a strict, versioned scenario:
- Scenario ID, formula version (`fmp-shadow-v1`), ISO calculation date and ISO 4217-style currency code.
- Explicit `syntheticOnly: true` marker.
- Gross revenue, refunds, eligible costs, fees, withholding, reserves and a separately supplied distributable-pool ceiling, all in integer minor units.
- Versioned partner contracts with one of three explicit calculation methods: `revenue_share`, `profit_share` or `principal_repayment`.

All arithmetic uses BigInt internally. Revenue-share base is gross revenue less refunds, fees and withholding. Profit base further deducts eligible costs and reserves. The available shadow pool is the lower of the supplied distributable-pool ceiling and the non-negative profit base. Individual targets are bounded by each partner's remaining cap and the available pool.

If aggregate targets exceed the available pool, allocations are prorated using integer division. Remaining minor units are distributed by descending fractional remainder, with partner ID as the deterministic tie-breaker. The result records target, allocation, cap/proration indicator, total allocated and unallocated pool. Partner results are sorted by stable partner ID and frozen.

The calculator rejects unknown fields, malformed dates, duplicate partner IDs, unsupported formula/method versions, unsafe/fractional/negative amounts, invalid terms, non-synthetic scenarios, accessor-backed objects, sparse arrays and hostile proxies.

## Regression coverage

The test suite covers:
- Profit-share, revenue-share and principal-repayment calculation paths.
- Fees, refunds, costs, withholding, reserves and pool ceilings.
- Individual caps and aggregate over-subscription.
- Deterministic largest-remainder allocation and stable tie-breaking.
- Large safe integer minor-unit calculations without floating-point arithmetic.
- Unsupported formula versions, invalid dates, malformed records and duplicate IDs.
- Non-synthetic input rejection and hostile/accessor-backed inputs.
- Immutable defensive result snapshots.

The suite is added to the recovery-governance security-contract CI job alongside the partner-support and balanced-journal policy suites.

## Explicit exclusions and limitations

This is a synthetic shadow calculation, not an investment recommendation, legal/accounting determination, realised return, payable obligation, partner statement, accrual posting or payout instruction. A supplied distributable-pool ceiling is an input boundary, not proof that funds are legally distributable.

Not implemented in this increment: dated contribution/distribution cash-flow ledger, ROI/IRR/XIRR reporting, tax/accounting policy engine, persistent calculation snapshots, tenant-authorized API, transactional audit, correction/reversal service, multi-currency FX, partner portal, payout adapters or provider integrations. These remain separate FMP work items.

No real partner data, funds, wallet addresses, payment credentials or live provider actions are used. Financial execution remains disabled and FMP remains non-operational pending all acceptance gates.
