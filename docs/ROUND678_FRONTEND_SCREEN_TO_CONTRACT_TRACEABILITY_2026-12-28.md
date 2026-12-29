# Round678 — frontend screen-to-contract traceability

Date: 2026-12-28
Baseline: `main` at `20bd20aeedbb0478dd37b478dd53c6e919fc4141`.

## Purpose

This register turns the current preview navigation and adjacent ecosystem requirements into a testable screen-to-contract backlog. It deliberately distinguishes client lifecycle contracts from server policy/model foundations and from authenticated, persisted runtime integration.

The machine-readable source is `frontend/src/integrationTraceability.json`. Its companion contract test checks that every current navigation label is represented, every named source artifact exists, and no entry is mislabeled as live.

## Findings

- The current preview navigation contains 17 areas. All 17 are mapped in the register.
- The frontend has reusable lifecycle contracts for profile, discovery, introductions, Wali consent, verification, safety, chapters, events, notifications, tenant administration and other domains. These are not proof that the visible screens call authenticated server routes.
- Server-side models and policy modules exist for several domains, but the inspected server tree does not establish a complete authenticated API bootstrap, route registration graph, service graph or operational worker graph.
- Adjacent first-class surfaces are separately tracked: the autonomous AI agent workspace, Developer Platform, WooCommerce/WordPress and billing/entitlements.
- The global release gates remain: authenticated session, server-derived tenant/role/chapter scope, object-level authorization, consent enforcement, persisted workflows, worker/provider operations and browser E2E.

## Integration-state meanings

| State | Meaning |
|---|---|
| `preview_only` | The visible shell is not connected to a verified domain lifecycle contract. |
| `client_lifecycle_contract_only` | Frontend lifecycle/policy code exists, but the visible screen is not proven to be wired to an authenticated persisted API. |
| `policy_and_model_foundations_only` | Server model/policy foundations exist; the corresponding operational UI/API lifecycle is not established. |
| `policy_foundations_only` | Selected server policy modules exist; complete product lifecycle is not established. |

No state in this inventory means production-ready.

## Integration sequence

1. Recover and reconcile the full application/server source graph from exact archives; do not synthesize missing endpoints or overwrite canonical source with unverified snapshots.
2. Build an explicit route-to-screen-to-model-to-permission map for each domain and prove server-side tenant, chapter, ownership, consent and step-up checks.
3. Integrate one end-to-end vertical slice at a time: profile/privacy, discovery/introductions, Wali consent, verification/safety, chapters/events, notifications, moderation, MAC/MAD and agent workspace.
4. Implement durable audit/outbox and data-rights/erasure operations with disposable replica-set failure tests.
5. Complete Developer Platform and WooCommerce credential, sandbox, webhook and operational lifecycles.
6. Add browser E2E, accessibility, localization/RTL, negative tenant tests and recovery/rollback evidence.
7. Keep production NO-GO until every global gate and the staging acceptance suite pass.

## Safety

The register is an evidence map, not an API contract. It does not authorize client-side role checks, fake success states, live migrations, secret writes or production deployment. All credentials remain outside Git.
