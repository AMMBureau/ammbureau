# Round360 — discovery projection own-property privacy hardening — 21 December 2026

## Summary

PR #358 hardens the member-discovery projection against inherited JavaScript properties. A member's profile visibility, consent choices and projected profile data must be explicit own properties of the source object. Prototype-inherited values are not treated as consent and are not emitted as discovery data.

## Source changes

- `server/memberPrivacy.mjs`
  - Require an own `profileVisibility` value equal to `members`.
  - Read legacy consent flags only when each flag is an own property and explicitly `true`.
  - Accept field-level consent only from own properties of the visibility object.
  - Copy `_id`, `displayName` and opted-in discovery fields only from own source properties.
  - Preserve the existing explicit allowlist and regex escaping behavior.
- `scripts/tenant-query-safety-tests.mjs`
  - Add regression coverage for inherited profile visibility, legacy consent, field values and identity values.
  - Preserve positive coverage for valid own-property values.

## Verification evidence

- PR: https://github.com/AMMBureau/ammbureau/pull/358
- Merge commit: `2799f046295d3b744e993574522e1ef2c6278374`
- Exact PR-head Tenant query safety: PASS.
- Exact PR-head AMMB recovery governance: PASS.
- Post-merge main run: https://github.com/AMMBureau/ammbureau/actions/runs/50780960731 — PASS.
  - Recovery documentation invariants: PASS.
  - Round118/Round123 recovery artifact integrity: PASS.
  - Tenant isolation and privacy contract tests: PASS.
  - tenant-query-safety: PASS.

## Scope boundary

This change hardens a pure discovery projection and its automated contract tests. It does not establish a complete authenticated discovery API, live MongoDB query behavior, frontend integration, end-to-end member discovery, or production readiness. The 97 requirements remain UNVERIFIED — NOT ACCEPTED unless individually accepted through their defined evidence gates. Production remains **NO-GO**.

## Parallel work still required

Continue source recovery and Round20/Round23/Iteration16 reconciliation; integrate the complete frontend with authenticated APIs; establish the complete server bootstrap and session/tenant authorization; finish durable messaging, verification, moderation, payment and notification services; operationalise the autonomous agent and MAC/MAD; implement transactional audit/outbox and data-rights execution; and complete reproducible full-project build, browser E2E, accessibility, backup/restore and country launch reviews.
