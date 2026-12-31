# Rounds 699–700 — FMP connected-domain and agreement lifecycle guards

Date: 29 December 2026

## Round 699 — connected-domain record snapshot hardening

- Merged PR: https://github.com/AMMBureau/ammbureau/pull/961
- Merge commit: `aa94d84440cd91d66c7948bba6ded3cdecc4a165`
- Source: `server/fmpConnectedDomainPolicy.mjs`
- Tests: `server/fmpConnectedDomainPolicy.test.mjs`

The FMP partner, agreement, funding, revenue-attribution and governance validators now normalize hostile proxy reflection failures to stable domain validation errors. Descriptor-based snapshots continue to reject accessor-backed fields without executing getters. Regression coverage includes throwing proxy traps and revoked proxies.

Exact PR-head CI passed for FMP policy tests, tenant/privacy contracts, frontend build, recovery documentation invariants and recovery artifact integrity. Post-merge checks subsequently completed successfully on merge commit `aa94d84440cd91d66c7948bba6ded3cdecc4a165`; all five checks passed.

## Round 700 — agreement lifecycle transition guard

- Merged PR: https://github.com/AMMBureau/ammbureau/pull/962
- Merge commit: `d4cc51266529afb40d5276df33039a10b4f0ec00`
- Source: `server/fmpAgreementTransitionPolicy.mjs`
- Tests: `server/fmpAgreementTransitionPolicy.test.mjs`

The new pure policy defines allowed agreement state transitions, protects terminal states, checks optimistic version equality, and requires governance decision, counterparty signature, state evidence or reason references at specified lifecycle edges. It rejects accessor-backed and hostile proxy records.

The returned snapshot explicitly reports `applied: false`, `persistenceRequired: true` and `auditRequired: true`. It does not persist, sign, activate or terminate an agreement.

## Operational and compliance boundary

Rounds699–702 are pure policy changes. Round818 subsequently adds an injected, tenant-transaction-backed lifecycle service with versioned compare-and-set and durable audit coupling. The service remains unmounted and depends on injected model/authorization/evidence-verification dependencies; no Mongoose schema, authenticated HTTP route, durable evidence store, external signature execution, payment, payout or legal approval is established. Agreement terms and financing instruments must receive jurisdiction-specific legal, tax, accounting, financial-promotion and Sharia review as applicable before real-world use.

## Status discipline

- Round 699 / PR #961: merged; all five exact-head checks passed.
- Round 700 / PR #962: merged; all five exact-head checks passed.
- Round 702 / PR #963: merged; all five exact-head checks passed.
- FMP real-money acceptance and payouts: not enabled by these changes.


## Round 702 — dated synthetic XIRR reporting

- Merged PR: https://github.com/AMMBureau/ammbureau/pull/963
- Merge commit: `aa3c2ded8d6bb29238f2f5649f85951b052d9eb0`
- Source: `server/xirrShadowCalculationPolicy.mjs`
- Tests: `server/xirrShadowCalculationPolicy.test.mjs`

The candidate calculates deterministic annualised XIRR for dated synthetic cash flows with bounded root solving, strict date/order and amount validation, and hostile-input rejection. The FMP workflow executes this test on push and pull requests.

The result is explicitly `synthetic_shadow_only`; it is not an investment recommendation, legally approved ROI, accounting accrual, forecast, entitlement or payment instruction. No real-money payout is enabled. PR #963 is merged and all five exact-head checks passed. The result remains synthetic-shadow-only and is not an investment recommendation, approved ROI, accounting accrual, entitlement or payment instruction.
