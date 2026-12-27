# Round623 — AMG campaign input integrity hardening

**Date:** 27 December 2026  
**Repository:** AMMBureau/ammbureau  
**Merged PR:** [#828](https://github.com/AMMBureau/ammbureau/pull/828)  
**Merge commit:** `22d01a43680321d8508e2df115b98d98b7fbff61`  
**PR head:** `3deaa4bbe7f298a2f116a40445c92d274ac1ca02`

## Change delivered

PR #828 made a narrow, source-backed correction to the manual AMG campaign draft policy:

1. Currency is now type-checked as a string before regular-expression validation. This prevents a caller-supplied object from invoking attacker-controlled coercion hooks during validation.
2. Regression coverage verifies a hostile `toString` hook is never invoked and the policy returns `invalid_currency`.
3. Campaign array validation is covered against throwing Proxy `getPrototypeOf` and `getOwnPropertyDescriptor` traps.
4. The policy continues to fail closed with stable result codes.

## Exact-head verification

The following PR-head workflows completed successfully for `3deaa4bbe7f298a2f116a40445c92d274ac1ca02`:

- AMG marketing policy contracts — run `52160896275`.
- Frontend build and tests — run `52160896290`.
- Recovery governance — run `52160896349`, including recovery documentation invariants, recovery artifact integrity and tenant isolation/privacy contract tests.

The PR was merged after these exact-head checks passed. Post-merge frontend workflow `52160959429` was observed in progress at the time this report was prepared; it must be rechecked before claiming post-merge verification.

## Explicit non-goals and remaining AMG gates

This increment does not add campaign persistence, authenticated actor/tenant authorization, approval or separation-of-duties workflows, audit/outbox transactions, creative asset custody, UTM attribution, provider adapters, budget reservation, publication or spending. The policy remains a pure manual-draft validation boundary.

The remaining AMG work must be integrated with canonical identity, tenant, consent, audit and MAC contracts. Provider write capabilities remain disabled. No member-level, sensitive or matchmaking-derived targeting is permitted.

## Programme and release status

This is one completed security increment within the parallel engineering programme. It does not complete AMG or any other AMMB module. The full application source recovery, authenticated server runtime, live database/API integration and production acceptance gates remain separate. Production remains **NO-GO**.
