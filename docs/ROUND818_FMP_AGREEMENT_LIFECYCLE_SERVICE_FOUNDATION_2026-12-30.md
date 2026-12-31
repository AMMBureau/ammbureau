# Round818 — FMP agreement lifecycle service foundation

**Date:** 30 December 2026  
**Module:** FMP-AGREEMENTS  
**Status:** injected service foundation with focused CI tests; not mounted in the authenticated application runtime.

## Implemented

- `server/fmpAgreementLifecycleService.mjs` composes the existing pure `fmpAgreementTransitionPolicy` with `commitTenantMutation`.
- The service performs tenant-scoped agreement reads and optimistic compare-and-set updates filtered by tenant, agreement, partner, prior state and expected version.
- Actor authorization is required before record loading. Governance decisions, counterparty-signature references and evidence references are verified through injected dependencies.
- Activation requires a separate injected eligibility gate. The service records state transitions and an append-only audit event in the shared transaction; it does not sign agreements, accept funds, post finance journals or initiate payouts.
- Regression tests cover initial review, governance verification, signature verification, evidence/activation gating, authorization denial, compare-and-set conflicts, commit-failure rollback and accessor-backed input rejection.
- The FMP policy workflow now runs the service tests and watches both service and test paths.

## Evidence boundary

The service deliberately uses injected models and authorization/evidence verifiers. No Mongoose agreement schema/model, authenticated HTTP route, application composition-root registration, durable evidence store, external signature provider, legal approval or jurisdictional acceptance is added here. The service is not operational until those dependencies are implemented, security-reviewed and mounted behind authenticated tenant-scoped routes.

All service tests use an in-memory transaction harness. They do not prove MongoDB replica-set transaction/write-concern behavior, cross-process compare-and-set, concurrent request races, audit durability or production runtime. The FMP ledger and ROI remain shadow-only; no real money movement or payout is enabled. Production remains **NO-GO**.