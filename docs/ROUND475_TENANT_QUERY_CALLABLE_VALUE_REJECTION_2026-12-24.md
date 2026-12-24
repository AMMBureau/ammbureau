# Round475 — tenant query callable/custom value rejection

**Date:** 24 December 2026  
**Implementation PR:** [#487](https://github.com/AMMBureau/ammbureau/pull/487)  
**Merge commit:** `ac1d48c84239404035b4c626121dbcbcdfac9345`

## Delivery

PR #487 hardens `server/tenantQuerySafety.mjs`:
- Function values are rejected by both tenant filter and aggregation scanners.
- Arbitrary custom class instances inside aggregation expressions are rejected.
- Date and recognized BSON scalar values remain accepted as scalar values.
- Regression tests cover functions and custom class instances in filters and aggregation expressions.

All five exact-head checks passed:
- Tenant isolation and privacy contract tests.
- Round118 and Round123 recovery artifact integrity.
- Recovery documentation invariants.
- Frontend build.
- Tenant query safety.

## Boundary

These are pure input-scanner controls. They do not prove every database operation is tenant-scoped, nor replace live adversarial MongoDB tests, authenticated tenant context derivation or production acceptance.

## Global research and delivery framework

The canonical 18-domain research map and 16-track delivery framework remain in [Round468](./ROUND468_LIVE_WHOLE_ECOSYSTEM_RESEARCH_IMPLEMENTATION_2026-12-24.md). Current continuation records: [Round472](./ROUND472_LIVE_WHOLE_ECOSYSTEM_CONTINUATION_2026-12-24.md), [Round473](./ROUND473_BACKEND_DATA_RIGHTS_REVIEWER_IDENTITY_HARDENING_2026-12-24.md), and [Round474](./ROUND474_TENANT_QUERY_HIDDEN_PROPERTY_REJECTION_2026-12-24.md).

## Outstanding critical blockers

- Main branch protection remains disabled; repository administrator action is required.
- Round20/Iteration16/Round23 reconciliation and historical archive recovery remain incomplete.
- Reproducible dependency installation and full application build are not established by the focused frontend CI workflow.
- Authenticated API/service/worker integration and live MongoDB adversarial tenant-isolation acceptance remain unverified.
- Cross-border policy foundations are not universal egress enforcement.
- MAC vault/provider orchestration, MAD lifecycle, Telegram secret provisioning and durable agent runtime remain incomplete.
- All 97 production requirements remain **UNVERIFIED — NOT ACCEPTED**.
- Production remains **NO-GO**.

Continue safe, independently verifiable implementation and documentation work in parallel. Do not bypass CI, merge unverified recovery artifacts, expose secret values or promote helper/model/preview foundations as operational features.
