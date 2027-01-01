## Updated repository baseline — 1 January 2027

A fresh recursive tree inspection of `main` (tree head `8f6fc0937f0722911d2f40affd5f88761ad1951d`, 1,207 paths) and targeted source inspection confirms that the five components are **not all absent**. There are useful FMP foundations, but no verified end-to-end product lifecycle.

### Component-by-component evidence

| Component | Existing repository foundation | Remaining implementation gap |
|---|---|---|
| CP | `server/fmpPackageCatalogue.mjs`, `server/partnerSupportPackagePolicy.mjs`, `server/partnerSupportPackageRecordingService.mjs`, model and tests | Catalogue definitions and tenant-scoped internal package-version recording exist. No complete public/package workflow, approval/publication lifecycle, acceptance capture or real contribution acceptance. |
| ACC | Funding classification/evidence policy foundations in `fmpConnectedDomainPolicy` and related tests | No complete contribution-intake, provider receipt verification, in-kind valuation, attribution, reversal/duplicate handling and reconciliation service/workflow verified. |
| AROC | `fmpAgreementLifecycleService.mjs` and agreement transition policy | Agreement lifecycle foundation exists, but no complete contract-specific entitlement registry/evaluator connected to verified contribution records and jurisdiction decisions. |
| AROCC | `roiShadowCalculator.mjs`, `roiShadowCalculationPolicy.mjs`, XIRR shadow calculators and immutable ROI shadow snapshots | Calculators are explicitly synthetic/shadow-only. No approved live entitlement calculation, payable-instruction creation or production statement flow. |
| ADW | `financePayoutReleaseReadinessPolicy.mjs` | Readiness policy only. It explicitly does not queue, sign or send payments. No verified beneficiary wallet registry, provider adapter, idempotent transfer worker, finality verifier or live payout reconciliation. |

### Shared platform evidence and constraints

- FMP has tenant-scoped append-only recording, agreement lifecycle, journal and shadow ROI foundations, with tests and CI coverage.
- The existing FMP policy workflow tests source/policy contracts; mock tests are not proof of live MongoDB replica-set, provider or end-to-end operation.
- `docs/FMP_ARCHITECTURE_AND_ENGINEERING_STATUS.md` correctly records that live funding acceptance, live ROI entitlements, wallet registration and payouts are not operationally activated.
- The repository contains `frontend/package.json` and a frontend package; prior exact-head CI evidence exists, but this does not establish a complete authenticated FMP user journey.
- No payment provider, wallet custody/signing model, supported network/asset set or jurisdictional legal approval is established by the inspected sources.

### Required delivery sequence (parallel workstreams, shared integration gates)

1. **CP + ACC:** versioned package approval/publication and acceptance; contribution intake, evidence, receipt verification, valuation, attribution, exceptions and reconciliation.
2. **AROC:** agreement-backed entitlement model and evaluator; require executed agreement, approved instrument, jurisdiction decision, valid contribution references and versioned terms.
3. **AROCC:** production-grade exact arithmetic, formula/version registry, immutable calculation trace and payable-instruction service; retain shadow calculators as non-payable test/simulation tools.
4. **ADW:** verified beneficiary/destination registry, approved custody/provider adapter boundary, atomic idempotency, safe uncertain-submit handling, settlement/finality proof, ledger reconciliation and notification.
5. **Shared integration:** authenticated routes/workers, tenant/legal-entity authorization, policy-engine enforcement, audit/outbox, schema/index/migration work, monitoring and recovery.
6. **Acceptance:** unit/property/contract/integration/E2E, cross-tenant negative tests, MongoDB replica-set/concurrency tests, provider sandbox tests, security/accessibility, staging, legal/regulatory/tax/accounting/provider/custody approvals.

### Release invariant

Routine eligible payouts must be automated end-to-end without manual payment-by-payment initiation or re-entry. This does not bypass mandatory compliance or security controls. Any missing, stale, conflicting or unverifiable evidence must automatically hold/reject/escalate. Uncertain provider submission must never trigger a blind retry. A transfer is not paid until authoritative settlement/finality evidence is verified.

**Status:** CP = partial foundation; ACC = incomplete; AROC = partial foundation; AROCC = synthetic-only; ADW = readiness-policy-only. The five-component lifecycle is not operational. Production remains **NO-GO**.