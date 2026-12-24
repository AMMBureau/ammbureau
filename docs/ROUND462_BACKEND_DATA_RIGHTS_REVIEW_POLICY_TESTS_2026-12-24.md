# Round462 — backend data-rights reviewer policy regression coverage

**Date:** 24 December 2026  
**Base:** `762565c155cbf59756376a79f6ba8d328fd39cfc` (Round461 merged)  
**Scope:** add direct automated tests for the existing backend independent-reviewer identity guard and ensure backend test files trigger the repository's existing frontend build/test workflow.

## Change

- Added `server/dataRightsReviewPolicy.test.mjs`.
- Tests cover valid same-tenant independent reviewer, frozen result, self-review rejection, cross-tenant rejection, missing/unknown fields, inherited/class/array records, accessor-backed fields without getter execution, and malformed identifiers.
- Updated `.github/workflows/frontend-build.yml` path filters to include `server/**`. The existing `npm test --prefix frontend` command already includes `../server/*.test.mjs`; previously, server-only changes did not trigger that workflow. This aligns trigger scope with actual test scope.

## Security boundary

The policy remains a pure identity guard. It does not authenticate the actor, load persisted requests, enforce reviewer roles, prevent concurrent self-review races, persist an audit event, or implement an HTTP route/transaction. The caller must pass trusted authenticated identity and persisted request subject/tenant context. The tests do not claim those runtime controls exist.

## Acceptance

- Exact PR-head frontend type-check/build and full contract suite must pass.
- Recovery governance must pass.
- Do not merge until exact-head checks complete and the PR remains based on current main.
- Production remains NO-GO; no requirement is marked production-certified by this change.
