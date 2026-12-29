# Round736 — versioned non-return partner support contracts

**Date:** 29 December 2026  
**Workstream:** FMP / issue #910  
**Status:** Pure policy contract and regression tests; not an offer, acceptance route, ledger, receipt service or payout capability.

## Implementation

Added:
- `server/partnerSupportContractPolicy.mjs`
- `server/partnerSupportContractPolicy.test.mjs`

The new `assertPartnerSupportContract` composes the existing non-return support policy with a strict versioned package contract. It validates:
- Stable package identifier and positive integer version.
- Bounded title and unique, bounded deliverables.
- Explicit restriction text for grants; optional restriction for other categories.
- Canonical UTC millisecond expiry timestamp or no expiry.
- Receipt requirement and a finite reporting-cadence vocabulary.
- Existing prohibition on financial-return promises, member-data access, and influence over safety, moderation, verification or matching.
- Recoverable-grant repayment documentation through the existing policy.

The contract and deliverable list are returned as frozen defensive snapshots. Record and array validation uses own-property descriptors and rejects inherited, unknown, accessor-backed, sparse, oversized and hostile shapes without invoking ordinary property getters.

## Tests

The regression suite covers valid donations, restricted grants and recoverable grants; malformed identifiers/versions/timestamps; unknown reporting cadence; duplicate/invalid deliverables; return promises; prohibited privileges; accessor-backed properties; hostile proxies; and defensive immutability.

## Explicit non-capabilities

This is not persistence, package publication, pricing, partner onboarding, a funds-acceptance endpoint, a receipt generator, tax reporting, a ledger posting, or a payment instruction. It does not create partner entitlements. It does not connect to a bank, wallet, provider or MAC vault. No real funds, wallet addresses, investor terms or return rates are involved. All financial execution remains disabled.

## Acceptance status

- [x] Narrow versioned policy contract implemented.
- [x] Unit regression tests added.
- [ ] Exact PR-head CI pending.
- [ ] Persistence, tenant/role authorization, transactional audit, reporting and runtime workflow remain separate open work.
- [ ] FMP overall remains non-operational; no production financial activity is authorized.
