# Rounds 699–700 — FMP connected-domain and agreement lifecycle guards

Date: 29 December 2026

## Round 699 — connected-domain record snapshot hardening

- Merged PR: https://github.com/AMMBureau/ammbureau/pull/961
- Merge commit: `aa94d84440cd91d66c7948bba6ded3cdecc4a165`
- Source: `server/fmpConnectedDomainPolicy.mjs`
- Tests: `server/fmpConnectedDomainPolicy.test.mjs`

The FMP partner, agreement, funding, revenue-attribution and governance validators now normalize hostile proxy reflection failures to stable domain validation errors. Descriptor-based snapshots continue to reject accessor-backed fields without executing getters. Regression coverage includes throwing proxy traps and revoked proxies.

Exact PR-head CI passed for FMP policy tests, tenant/privacy contracts, frontend build, recovery documentation invariants and recovery artifact integrity. Post-merge checks were queued at the time this record was written; their completion must be verified separately.

## Round 700 — agreement lifecycle transition guard

- Draft PR: https://github.com/AMMBureau/ammbureau/pull/962
- Source: `server/fmpAgreementTransitionPolicy.mjs`
- Tests: `server/fmpAgreementTransitionPolicy.test.mjs`

The new pure policy defines allowed agreement state transitions, protects terminal states, checks optimistic version equality, and requires governance decision, counterparty signature, state evidence or reason references at specified lifecycle edges. It rejects accessor-backed and hostile proxy records.

The returned snapshot explicitly reports `applied: false`, `persistenceRequired: true` and `auditRequired: true`. It does not persist, sign, activate or terminate an agreement.

## Operational and compliance boundary

Neither round implements a production agreement service, transactional compare-and-set, identity/authorization, durable audit coupling, evidence storage, payment, payout or legal approval. Those remain service/runtime acceptance requirements. Agreement terms and financing instruments must receive jurisdiction-specific legal, tax, accounting, financial-promotion and Sharia review as applicable before real-world use.

## Status discipline

- Round 699: merged code; post-merge CI still requires independent confirmation.
- Round 700: draft PR; exact-head and post-merge checks must pass before promotion.
- FMP real-money acceptance and payouts: not enabled by these changes.


## Round 702 — dated synthetic XIRR reporting

- Draft PR: replacement based on current main
- Source: `server/xirrShadowCalculationPolicy.mjs`
- Tests: `server/xirrShadowCalculationPolicy.test.mjs`

The candidate calculates deterministic annualised XIRR for dated synthetic cash flows with bounded root solving, strict date/order and amount validation, and hostile-input rejection. The FMP workflow executes this test on push and pull requests.

The result is explicitly `synthetic_shadow_only`; it is not an investment recommendation, legally approved ROI, accounting accrual, forecast, entitlement or payment instruction. No real-money payout is enabled. CI and merge status must be recorded only after checks finish.
