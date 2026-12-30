# Round793 — transactional synthetic ROI snapshot recording — 30 December 2026

**Canonical repository:** `AMMBureau/ammbureau`  
**Workstream:** Finance, Monetization & Partnerships (FMP), in parallel with frontend, recovery governance, Developer Platform, MAC, privacy, MAD and WooCommerce work.  
**Status:** Source and policy CI verified; authenticated route and live database acceptance remain open.

## Change delivered

Added `server/roiShadowSnapshotRecordingService.mjs` and its tests.

The service:
- Reuses the existing versioned `fmp-shadow-v1` synthetic-only calculation engine.
- Requires a tenant scope and actor ID supplied by the authenticated caller.
- Computes SHA-256 hashes of the exact scenario input and calculation result.
- Uses tenant + scenario + formula version to find the latest snapshot and input hash to detect exact replay.
- Returns the prior version for identical input; creates the next immutable snapshot version when scenario input changes.
- Persists the `RoiShadowSnapshot` record and append-only audit event through `commitTenantMutation` in the same tenant transaction.
- Creates no payable entitlement, live accounting posting, wallet record or payout instruction.

The workflow `.github/workflows/fmp-policy-tests.yml` now includes the service and test file in push/PR path filters and runs the test suite.

## Verification

On exact source head `1b8456d381d3cd8bf08405f3547b08428c27d21d`:
- FMP policy tests: **84 passed, 0 failed** — [run 52642499695](https://github.com/AMMBureau/ammbureau/actions/runs/52642499695).
- Frontend type-check/build and contract tests: **passed** — [run 52642499858](https://github.com/AMMBureau/ammbureau/actions/runs/52642499858).
- Recovery governance: **all three jobs passed** — [run 52642499517](https://github.com/AMMBureau/ammbureau/actions/runs/52642499517).

The first CI pass exposed a test-harness defect: the fake session was reused after its first close. The harness now creates a fresh session for each invocation and asserts transaction rollback on audit failure. The corrected exact-head runs above pass.

The FMP architecture record was updated in commit `3cde863c69ab8fc12793eb460fbaf0e3e4e0635c`.

## Remaining acceptance gates

1. Connect the service to an authenticated FMP route with server-derived tenant and actor context, role/scope authorization, and rate/abuse controls.
2. Verify model registration and the unique tenant/scenario/formula/version index in the application composition root and migration/preflight.
3. Run MongoDB replica-set tests for concurrent writers, unique-index conflict/retry, transaction abort and audit persistence.
4. Add approved agreement/contract version linkage and source-data authorization before calculation inputs are accepted.
5. Build partner statement/reporting workflows with access control and immutable provenance.
6. Keep ROI entitlement posting, contribution/investment acceptance, wallet onboarding and payouts disabled until legal, tax, regulatory, accounting, jurisdictional and operational approval gates pass.

**Operational classification:** FMP ROI snapshot persistence is a source-level transactional foundation with policy CI coverage. It is not a complete operational FMP module. No live funds or payments are enabled. Production remains **NO-GO**.
