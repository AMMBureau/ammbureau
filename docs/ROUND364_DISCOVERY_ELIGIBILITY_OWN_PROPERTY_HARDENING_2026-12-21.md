# Round364 — discovery eligibility own-property hardening — 21 December 2026

## Delivery

PR [#364](https://github.com/AMMBureau/ammbureau/pull/364) merged to `main` at `d7c4625e017259c18fbc12a2cf745a433f10dd45`.

Changed:
- `frontend/src/discoveryEligibilityPolicy.mjs`
- `frontend/src/discoveryEligibilityPolicy.test.mjs`
- `.github/workflows/tenant-query-safety.yml`

The discovery eligibility contract now requires viewer, candidate and context inputs to be plain records. Participant identity/status/visibility and mandatory consent, age, country and block facts must be own data properties. Accessor-backed decision inputs are rejected without invoking getters. Inherited values cannot grant optional cross-tenant, chapter or accepted-introduction eligibility. Regression coverage tests inherited participant/context fields, accessors, class instances and malformed contexts.

The tenant-query-safety workflow now executes the discovery eligibility tests on relevant pull requests and main pushes.

## Verification

Final exact PR head: `c196a2ac9b426e01249595edb1eb0c7780009fea`.
- Tenant query safety: PASS — https://github.com/AMMBureau/ammbureau/actions/runs/50785279208
- Frontend navigation tests: PASS — https://github.com/AMMBureau/ammbureau/actions/runs/50785279061
- Frontend build and tests: PASS — https://github.com/AMMBureau/ammbureau/actions/runs/50785279173
- Recovery governance: PASS — https://github.com/AMMBureau/ammbureau/actions/runs/50785279200

An initial exact-head test run exposed a regression assertion expecting a custom-prototype context to reach a later eligibility branch. The test was corrected to assert the intended fail-closed result (`INVALID_CONTEXT`); all four workflows then passed on the final PR head.

Post-merge main workflows were triggered for commit `d7c4625e017259c18fbc12a2cf745a433f10dd45`:
- Recovery governance: https://github.com/AMMBureau/ammbureau/actions/runs/50785382549
- Frontend build and tests: https://github.com/AMMBureau/ammbureau/actions/runs/50785382575
- Tenant query safety: https://github.com/AMMBureau/ammbureau/actions/runs/50785382554

Their completion must be checked before treating post-merge verification as passed.

## Scope and safety boundary

This is a pure policy contract, not an authenticated discovery endpoint. The helper cannot establish that its caller or inputs are trustworthy. A production server must derive all facts from authenticated server-side records and enforce tenant scope, member consent, age eligibility, blocks, safety holds and authorization on every request. This does not establish live database-backed discovery, search relevance, pagination or browser journey acceptance.

The wider ecosystem research and market/assurance baseline remain documented in [Round357](./ROUND357_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_AND_IMPLEMENTATION_AUDIT_2026-12-21.md) and [Round359](./ROUND359_DISCOVERY_CONSENT_HARDENING_AND_GLOBAL_ASSURANCE_2026-12-21.md). This report adds a focused discovery-policy security update, not a replacement for the whole-ecosystem register.

All 97 requirements remain UNVERIFIED — NOT ACCEPTED. Production remains **NO-GO**.
