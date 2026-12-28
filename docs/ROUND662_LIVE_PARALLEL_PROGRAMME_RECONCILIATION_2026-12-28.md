# Round662 — live parallel programme reconciliation — 28 December 2026

## Repository baseline

- Repository: `AMMBureau/ammbureau`
- Baseline `main`: `ad56212477dfe1659c04ddb03cdf3503b2586fef`
- Recursive Git tree audit: 813 tracked file entries at the time of this check.
- Latest verified recovery-governance run: [52291030260](https://github.com/AMMBureau/ammbureau/actions/runs/52291030260), successful on the baseline commit.
- The repository contains selected server policy/model foundations, a frontend workspace, and WordPress/WooCommerce integration foundations. The tree does not establish a complete authenticated server bootstrap/routes/services/workers graph or a fully operational product.

## Parallel workstream reconciliation

| Workstream | Canonical evidence at this baseline | Remaining implementation / acceptance |
|---|---|---|
| WooCommerce | PR #890 merged after disposable WordPress + official WooCommerce runtime checks, plugin activation, capability checks, Plugin Check, PHP matrix and package checks. | Still a local-only plugin. Implement MAC-backed store connection, tenant/store binding, authenticated API client, signed webhooks, durable idempotency, synchronization and privacy lifecycle against reconciled server contracts. |
| WordPress / AMMB Connect | Multisite settings-isolation test merged in PR #889; WordPress runtime checks exist. | Complete directory readiness, compatibility matrix, secure onboarding and real API connectivity. |
| Developer Platform | Registration policy and PKCE S256 policy primitives merged and CI-tested. | OAuth endpoints, client authentication, redirect resolution, one-time authorization-code persistence/consumption, token lifecycle, revocation, scopes, audit and MAC vault integration. |
| Privacy / data rights | Versioned API compatibility guard, persisted-record integrity guard, independent reviewer policy primitive and lifecycle model tests exist. | Issue #420 remains open: no verified authenticated route/service/worker graph. Derive actor/tenant/subject from server context and persisted records; enforce independent review and durable decisions at actual routes. Do not equate legacy `access_export` with access or export, or `account_deletion` with erasure. |
| Audit / transactional outbox | Append-only model protections and reusable outbox lifecycle/worker policies exist; audit payload fields are Mongoose-immutable. | Issue #32 remains open: inspect all reconciled privileged mutation call sites; atomically persist mutation and audit/outbox intent with explicit session propagation; implement durable idempotent delivery and failure-injection tests on replica-set MongoDB. |
| Demo data / MAD | Model disposition inventory and fail-closed eligibility policy merged. | Issues #3 and #4 remain open: no integrated MAC runtime controls or complete cleanup executor. Need complete generated-record/external-object inventory, reversible visibility, default-off generation, tenant/batch scope, durable cleanup receipts, object-first evidence deletion, legal holds and idempotent retry tests. |
| MAC / deployment | Provider-neutral architecture and requirements documented. | Issue #2 remains open: no verified live vault or provider adapters. Recover MAC source before provisioning, secret rotation, environment synchronization or deployment orchestration. |
| Telegram shared agent | Issue #103 records bot identity, least privilege, webhook authentication, replay/deduplication, human moderation and secure provisioning requirements. | No token or webhook secret provisioned, webhook registered or production bot enabled. MAC vault and secure UI-independent provisioning are hard dependencies. |
| Full frontend/backend | Frontend preview and selected security/domain contracts exist; country catalogue work is a preview feature. | Issue #91 and #6 remain blockers: reconcile full source, restore reproducible dependency installation, typecheck/build, authenticated API/browser E2E and live tenant runtime. Preview components do not establish full product operation. |
| Historical recovery | Round118/Round123 integrity evidence passes the current governance workflow; partial recovery reports and draft PRs remain preserved. | Exact Round72–Round76 patch chain and other missing source payloads still require raw bytes, matching manifests/hashes and sequential replay. Library searches surfaced archive inventories/reconciliation records but did not return the exact ZIP payloads needed for independent replay in this check. |
| Repository governance | Latest repository metadata confirms the repository is writable; historical issue #1 records `main` protection disabled. | Recheck and enable a PR-required ruleset, required checks, review/conversation requirements and force-push/deletion restrictions. The connected GitHub integration currently exposes reads but no supported branch-protection write action. Do not claim protection changed. |

## Newly confirmed boundaries

1. **Independent reviewer policy is not workflow authorization.** `server/dataRightsReviewPolicy.mjs` is a pure guard requiring caller-supplied actor/subject/tenant IDs. The actual authenticated caller and persisted subject must be supplied by a future server route/service. Do not expose a client-controlled path to this helper.
2. **Lifecycle model guards are not a data-rights API.** `server/models/DataRightsRequest.ts` currently persists legacy `access_export` and `account_deletion` types and has no verified authenticated route adapter. No schema expansion or automatic migration was performed.
3. **Outbox transition helpers are not a distributed worker.** `server/notificationOutboxWorkerPolicy.mjs` explicitly requires the caller to persist transitions with atomic compare-and-set predicates. It does not provide DB atomicity, delivery or worker exclusivity.
4. **Append-only Mongoose controls are not database-level immutability.** They do not prevent privileged direct collection/database writes. Least-privilege DB roles and transaction/runtime acceptance remain required.
5. **Local WordPress/WooCommerce verification is not commerce synchronization.** No production store connection, credential retrieval, webhook receiver or customer/order data flow was established.

## Safe next execution sequence

- Keep independent policy/test work progressing where it does not depend on missing application source.
- Recover exact application source and historical payloads with provenance, checksums and parent-chain verification before integration.
- Once the complete server is reconciled, inventory every privileged mutation and route before implementing transactional audit/outbox and data-rights workflow wiring.
- Implement MAC vault and adapters before any Telegram, WooCommerce or provider-secret provisioning.
- Restore lockfile/dependency installation and full build before claiming frontend or backend completion.
- Run disposable replica-set MongoDB, private object-storage, multi-tenant API/browser, backup/restore and rollback acceptance before production.

## Release decision

**Production: NO-GO.** No production deployment, destructive cleanup, live data migration, secret provisioning or production integration activation is authorized by the evidence in this checkpoint. The 97-requirement register remains unverified until every requirement maps to reconciled source, tests and runtime evidence.

This document is a current programme reconciliation, not a declaration that the open workstreams are complete.
