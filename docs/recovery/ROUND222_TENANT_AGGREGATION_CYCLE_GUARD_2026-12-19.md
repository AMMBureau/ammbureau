# Round222 — tenant aggregation cycle rejection

Date: 2026-12-19

## Change merged

PR [#151](https://github.com/AMMBureau/ammbureau/pull/151) was squash-merged into `main`.

- Merge commit: `810a4a5f7780a0777bb9b3d7d8ff27f2907e4278`
- Changed source: `server/tenantQuerySafety.mjs`
- Changed regression coverage: `scripts/tenant-query-safety-tests.mjs`

The aggregation scanner previously treated a repeated object reference as already inspected and returned `false`. A cyclic object graph could therefore be classified as safe even though it is malformed aggregation input.

The scanner now tracks the active recursion path. Encountering an object already on that active path is rejected. Objects shared across separate acyclic branches remain valid because they are removed from the active set after each traversal.

## Verification

The PR-head GitHub Actions checks both passed:

- Tenant query safety: `node --test scripts/tenant-query-safety-tests.mjs scripts/tenant-model-registration-tests.mjs` — success.
- Recovery documentation invariants — success.

Regression coverage now asserts:
- Cyclic aggregation input is rejected.
- Shared but acyclic nested references remain accepted.
- Existing nested prohibited-stage checks remain enforced.

## Scope and limitations

This is a focused hardening of the tenant aggregation contract. The CI result is dependency-free source-level verification. It does not establish live Mongoose middleware execution, MongoDB replica-set behavior, a complete application build, or authenticated runtime acceptance.

The complete recovered product frontend/backend remains unintegrated into canonical `main`; dependency installation/build, end-to-end runtime, MAC provider/vault/release lifecycle and autonomous-agent lifecycle remain outstanding. Production remains **NO-GO** until the full release gate passes.
