# Round643 — account-abuse context reflection hardening — 28 December 2026

## Summary

PR [#870](https://github.com/AMMBureau/ammbureau/pull/870) merged to `main` as `a15dbf86e2a00b59481d6d8d20a04fa7541a4afd`.

The account-abuse triage policy previously inspected the top-level input record with direct reflection operations. A hostile or revoked Proxy could throw from `getPrototypeOf`, `ownKeys`, or `getOwnPropertyDescriptor`, leaking arbitrary exceptions to callers. A hostile thrown object could also be dangerous to inspect during error normalization.

The policy now snapshots the top-level context using own enumerable data descriptors and private `WeakSet` branding for policy-owned validation errors. It rejects inherited, accessor-backed, unknown-field, hostile and revoked contexts without invoking ordinary property getters or inspecting hostile thrown-object prototypes/properties.

Regression tests cover hostile top-level reflection traps, hostile thrown Proxy objects and revoked proxies. Existing malformed-context and accessor validation messages remain stable.

## Exact-head verification

The exact PR head `019294a882a4e4918ac3113483814dc8b2eacc17` passed:

- Account-abuse risk policy workflow — run 52211360218.
- Frontend dependency installation, type-check/build and contract tests — run 52211360322.
- Recovery governance workflow — run 52211360182, with tenant isolation/privacy contracts, recovery documentation invariants and Round118/Round123 recovery artifact integrity all successful.

## Post-merge verification

All post-merge workflows on `a15dbf86e2a00b59481d6d8d20a04fa7541a4afd` passed:

- Account-abuse risk policy — run 52211447607.
- Frontend build and contract tests — run 52211447667.
- Tenant isolation/privacy contracts, recovery documentation invariants, and Round118/Round123 recovery artifact integrity — run 52211447653.

## Scope and limitations

The account-abuse policy remains a human-review-only triage primitive. It does not automatically block, suspend, verify, penalize or otherwise enforce against accounts. Protected traits remain excluded from the accepted signal set.

This change does not add authenticated moderation routes, risk persistence, case management, reviewer assignment, moderation queues, operational monitoring or live abuse-response workflows.

## Whole-ecosystem release boundary

This policy improvement does not complete AMMB's application or operational ecosystem. Full source recovery/integration, branch protection, authenticated runtime, MAC/MAD vault provisioning, complete Developer Platform runtime, durable WooCommerce delivery, privacy export/erasure execution, Telegram/shared-agent provisioning and production operations remain open.

The 97-requirement register remains **UNVERIFIED — NOT ACCEPTED**. Main branch protection remains disabled and requires repository-administrator action under issue #1. Production remains **NO-GO** pending source lineage, governance, reproducible full-app build, authenticated runtime, tenant isolation, privacy execution, integration, deployment, monitoring, rollback and staging acceptance.
