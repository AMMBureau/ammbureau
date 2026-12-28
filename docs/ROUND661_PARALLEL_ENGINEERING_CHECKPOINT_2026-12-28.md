# Round661 — parallel engineering checkpoint — 28 December 2026

## Completed in this checkpoint

PR #890, "test: verify AMMB WooCommerce in real WordPress runtime", was squash-merged to `main` as commit `c9193398685ac67b4e6d6527dd18fb2aa4ffca87`.

The exact PR head was `0d048424e23b904ccbccf475277b7137d6266434`. Its complete PR-head workflows passed:
- WooCommerce workflow: disposable WordPress startup, official WooCommerce install and activation, AMMB plugin activation, real runtime smoke test, official Plugin Check, cleanup, package trust-boundary/deterministic package verification, PHP 7.4/8.3/8.5.
- Recovery governance: documentation invariants, tenant isolation/privacy contract suite, Round118/Round123 artifact integrity.

The runtime smoke test verifies plugin bootstrap, WooCommerce management capability, admin submenu registration, denial for a lower-privilege user, truthful local-only status, absence of credential/network markers, and no credential/customer/order options created by loading the page.

## Strict implementation boundary

This merge validates installation and local admin behavior only. It does NOT implement or prove:
- OAuth authorization, client authentication, token lifecycle or MAC vault retrieval;
- tenant/store mapping, AMMB API connectivity, REST webhook receiver, signature validation, durable idempotency, retries or event reconciliation;
- order/refund/customer synchronization, consent, data-rights or privacy lifecycle;
- production store onboarding or operational deployment.

The WooCommerce extension remains a local-only alpha. AMMB production remains NO-GO.

## Parallel work lanes — current disposition

| Work lane | Verified current state | Next safe work / gate |
|---|---|---|
| WooCommerce | Runtime installation/admin behavior CI-tested and merged | Build authenticated store connection, MAC-backed credentials, tenant mapping, webhooks and synchronization only after backend/MAC source reconciliation. |
| Developer Platform | Registration policy and PKCE S256 policy primitives merged and CI-tested | Reconcile and implement OAuth endpoints, client authentication, redirect resolution, one-time code persistence/consumption, token lifecycle, revocation and vault integration. |
| Audit integrity / outbox (#32) | Immutable audit schema and reusable policies exist; issue remains open | Recover complete mutation routes/services; inventory all privileged writes; transactionally couple mutations and durable audit/outbox; add replica-set failure-injection tests. Do not invent transaction boundaries from incomplete source. |
| Data rights / independent review (#420) | Input and persisted-record integrity guards exist; issue remains open | Recover authenticated route/service/worker graph; enforce independent reviewer/processor identity from server context; test legal holds, tenant isolation, durable decisions and execution. |
| Demo data / MAD (#3) | Model inventory and fail-closed eligibility policy exist; cleanup executor and live controls are absent | Reconcile MAC/MAD source; implement separately gated generation, visibility, batch cleanup and durable receipts; two-tenant DB/API/browser acceptance. No destructive cleanup until then. |
| MAC / deployment | Requirements and provider-neutral design recorded; vault and adapters not runtime-available | Recover canonical MAC source and implement audited write-only provisioning, vault-backed secret rotation, environment sync and provider adapters. Never place secret values in Git or logs. |
| Telegram shared agent (#103) | Requirements and secret names documented; no secrets provisioned, webhook registered or bot activation verified | Blocked on MAC vault and secure provisioning; then webhook authentication, replay/deduplication, least privilege, human moderation gate and staging tests. |
| Recovery lineage (#30, #149, #43, #59, #60) | Several reports or partial artifacts exist; exact source payload/parent chains remain incomplete | Preserve drafts; retrieve exact bytes, verify hashes, replay sequentially on verified parents. Do not reconstruct from report text or merge incomplete candidates. |
| Full app build and runtime | Preview workspace and selected backend policies pass targeted CI; full authenticated app/runtime graph is not established | Complete source reconciliation, reproducible dependency installation, typecheck/build, authenticated API/browser E2E and live disposable MongoDB/object-storage acceptance. |
| Repository governance (#1) | `main` branch protection has been observed disabled; available connector does not expose a supported write action | Repository administrator must enable required PR reviews/status checks, conversation resolution and force-push/deletion restrictions. Do not claim enabled. |

## Guardrails retained

- Preserve provenance and isolate uncertain source candidates; do not overlay unverified historical patches on `main`.
- Treat passing targeted CI as evidence only for the exact tested scope, not as full-product readiness.
- Keep secrets out of source, issues, logs, chat and generated reports. Record secret names and handling procedures only.
- Do not perform destructive demo cleanup, live database migrations, production secret rotation or deployment without the required verified runtime, backup, authorization and rollback controls.
- Keep production NO-GO until full authenticated build, tenant isolation, transactional audit/outbox, data-rights execution, privacy/safety E2E, live database/object-store checks, backup/restore and rollback gates pass.

## Next execution priorities

1. Reconcile canonical application source and dependency/build pipeline without losing Iteration16 tenant protections or Round20/Round23 MFA and moderation behavior.
2. Continue source-independent hardening and tests across Developer Platform, WordPress/WooCommerce, tenant/privacy contracts, audit/outbox policies and demo-data eligibility.
3. Recover exact historical payloads and verify parent hashes before promoting any recovery candidate.
4. Implement backend-dependent modules only against the authentic reconciled routes/services/models and with integration tests that exercise real transactions and authorization.
5. Keep each work lane's status explicit: implemented, partial, blocked, or runtime-verified. No issue is complete solely because its design or CI policy exists.

This checkpoint records the verified merge and the current parallel programme boundaries; it does not mark the remaining lanes complete.
