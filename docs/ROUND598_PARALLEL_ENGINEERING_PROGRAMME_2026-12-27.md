# Round598 — whole-ecosystem parallel engineering programme

**Date:** 27 December 2026  
**Canonical repository:** `AMMBureau/ammbureau`  
**Main baseline at programme start:** `36b150d64c56d95518caabfd9dcc41cd629c50e7`  
**Release decision:** **NO-GO**  
**Purpose:** Keep the complete AMMB ecosystem moving as parallel, independently testable delivery tracks. This report is a status/control record, not a claim that every track is implemented or operational.

## 1. Verified repository increments

| Pull request | Result | Scope and evidence boundary |
|---|---|---|
| #665 | Merged as `df3ccc6ff061ab7ce38bd8d7cb3a06ce725e795c` | Independent Round20/Round23/Iteration16 archive integrity and path reconciliation. Evidence only; no source overlay. |
| #670 | Merged as `9496f128f3e617751268e314afb6d10edf16002b` | Blocks legacy Mongoose AuditLog `update` mutation. Exact-head frontend build/tests, recovery governance and tenant-safety checks passed. This is model-level protection, not global durable audit. |
| #671 | Merged as `962f09fa46c6bb8f7dfe31e7685ae6fbe89111c7` | Defines the first-class Developer Platform and WooCommerce product scope, shared controls and acceptance criteria. Scope documentation, not operational services. |
| #672 | Merged as `36b150d64c56d95518caabfd9dcc41cd629c50e7` | Adds a pure tenant-bound developer application registration policy and tests: allowlisted scopes/grants, PKCE, redirect validation, MAC-vault requirement for confidential credentials, and production hold. Exact-head frontend build/tests and governance checks passed. No OAuth server, persistence or issued credentials. |
| #667 | Previously merged as `a1ada92399983147636081fb89b0a3eec5cbc170` | AMMB Connect WordPress shortcode/block input hardening. The plugin remains a public CTA connector, not member authentication or WooCommerce. |
| #673 | Merged as `10be3e425dfffed07454c199385e9d193d762dfa` | WooCommerce native webhook signature verification, trusted tenant/store binding, topic allowlist and dedupe-key derivation. All four exact-head checks passed (frontend build/tests, recovery documentation, tenant/privacy contracts and recovery artifact integrity). Not an installable extension or durable webhook receiver. |
| #675 | Merged as `2c808072300e50dbfee9573af19ac15dd85072f2` | Canonical tenant scope identity validation aligned with the Tenant model's slug schema; regression tests cover malformed and oversized identifiers. Exact-head checks passed. |
| #676 | Merged as `4573a7fd322fc7372a208b72b7faa1df0c1f9574` | Cross-border transfer consent policy validates assessment-status and instrument enums, bounded revocation actor identifiers, and fail-closed handling of hostile reflection. All four exact-head checks passed. Not a consent API or live transfer enforcement. |
| #677 | Merged as `7677d0ee15b0d11a7cc628ba69fc3c8d6b1009b6` | MAC deployment planning now bounds and validates provider, plan, tenant, release, idempotency and production change-window identifiers. All five exact-head checks passed. Not a vault, provider adapter runtime or deployment executor. |
| #678 | Merged as `c02b61dcbe4e38b7ca70ab846f02d0607fe532f4` | Notification outbox lifecycle validation now enforces the persisted lease-token and error-code bounds and canonical whitespace. All five exact-head checks passed. Not a durable worker, delivery integration or retry system. |
| #681 | Merged as `4cfa0b84aafca991d5b52731f45f0806bfba8831` | Legal-hold lifecycle validation now snapshots own data descriptors, normalizes hostile Proxy reflection traps and rejects control characters in release evidence. All four exact-head checks passed. Not an erasure executor or legal-hold adjudication workflow. |
| #683 | Merged as `2e836db2884f8fa6cc1982fd0c2c641076582216` | Erasure preview lifecycle validation rejects unknown or symbol-keyed execution evidence fields and unknown nested approval fields. All four exact-head checks passed. Plan remains preview-only; no erasure executor. |

## 2. Parallel delivery lanes

The original 16 lanes remain active. Two first-class product lanes are added, making 18 coordinated tracks:

1. **Historical source recovery and provenance** — locate missing archive payloads, verify hashes/manifests, replay patches only against exact parents, and reconcile every divergent source path.
2. **Reproducible dependencies and integrated build** — establish a canonical root dependency graph, lockfiles, deterministic clean install, typechecks and complete client/server build.
3. **Authentication and account security** — authenticated server routes, registration, verification, MFA, passkeys, recovery, session lifecycle, abuse controls and account appeals.
4. **Tenant isolation and authorization** — derive tenant identity from authenticated server context; enforce object/action/field authorization in routes, services, queues, workers and exports.
5. **Profiles, discovery and matching** — connect the full frontend to persistent APIs; global country catalogue, eligibility, preferences, fairness, blocks and safe discovery.
6. **Introductions and Wali/family** — invitation lifecycle, explicit consent, delegated access, revocation, expiry and audit evidence.
7. **Verification, moderation and safeguarding** — case workflows, evidence handling, reports, escalation, moderation decisions, appeals and staff access boundaries.
8. **Messaging, media and realtime** — private messaging, attachments, scanning, retention, access controls, notification delivery and abuse reporting.
9. **Chapters, events and services** — tenant-scoped chapters, membership, events, attendance, matchmakers, counselors and service directory.
10. **Billing, subscriptions and entitlements** — provider-neutral billing, payment status, refunds, invoices, reconciliation, subscription state and entitlement enforcement.
11. **Privacy and data rights** — consent capture, access/export, correction, erasure, legal holds, retention, backup propagation and jurisdiction-specific handling.
12. **Audit, outbox and observability** — durable fail-closed audit intent, transactional outbox, tamper evidence, idempotency, monitoring, incident response and restore tests.
13. **MAC deployment control plane** — provider-independent deployment registry, write-only vault, secret rotation/revocation, environment sync, provider adapters and release/rollback orchestration.
14. **MAD demo-data lifecycle** — explicit enable/disable, hide, isolate, inventory and complete cleanup of every generated record; fail closed on audit or cleanup errors.
15. **Autonomous agent and Telegram** — tenant-isolated retrieval, least-privilege tools, approval policies, action audit, community Q&A, moderation and secure bot provisioning.
16. **Global research, accessibility and resilience** — jurisdiction and market research, privacy/AI governance, localization, WCAG, performance, threat modelling, disaster recovery and operational readiness.
17. **Developer Platform** — developer/org/project registration, authenticated application lifecycle, API gateway and versioning, OpenAPI, scopes, OAuth/OIDC, SDKs, sandbox, webhook subscriptions/delivery, app review, usage analytics, support and deprecation lifecycle.
18. **WooCommerce integration** — installable extension, store registration, scoped connection, supported WooCommerce API/event catalogue, signed webhooks, durable idempotency, order/refund/entitlement mappings, diagnostics, compatibility, uninstall and privacy lifecycle.

## 3. Shared architecture and sequencing

The Developer Platform is the external integration plane. WooCommerce is one supported first-party connector, not a separate identity or authorization system.

Both must reuse canonical AMMB services:
- authenticated principal and tenant resolution;
- application and store registration, object-level authorization and least privilege;
- consent, purpose limitation, privacy and cross-border transfer controls;
- MAC-controlled secret provisioning and environment separation;
- durable audit, webhook inbox/outbox, replay prevention and idempotency;
- observability, incident response and staged deployment.

Do not expose private member data to third-party apps or WooCommerce by default. WooCommerce customer/order records are not AMMB member identities. Any identity mapping requires explicit purpose, consent, minimum data and auditable authorization. Payment-card data remains with supported payment gateways.

## 4. Current implementation boundary

The repository contains a substantial frontend preview and many isolated lifecycle/security policies with regression tests. The country catalogue has 249 ISO 3166-1 entries. There are selected Mongoose models, tenant/lifecycle middleware and policy foundations, an AMMB Connect WordPress CTA plugin, developer-app and WooCommerce webhook security policies, and recently merged tenant-scope, transfer-consent and MAC deployment-plan validation increments.

These facts do **not** establish:
- a complete authenticated server bootstrap and production API route graph;
- persistent end-to-end member journeys across the entire frontend;
- a live developer portal, OAuth/OIDC issuer, API gateway, sandbox, SDK release or app marketplace;
- an installable, operational WooCommerce extension with durable webhook processing and order/refund/entitlement sync;
- a recovered and semantically reconciled canonical application source tree;
- live MongoDB multi-tenant acceptance, privacy erasure execution, universal egress enforcement or transactional audit/outbox;
- an operational MAC vault, MAD cleanup executor, Telegram agent integration or production deployment/rollback.

Candidate-only offline test passes, static policy tests and preview UI are not substitutes for authenticated runtime, staging or production acceptance.

## 5. Immediate parallel execution priorities

### P0 — source, build and release foundations
- Complete 97-requirement-to-source-path/evidence mapping.
- Resolve the 66 divergent shared paths between Round20 and Iteration16 through semantic, security-sensitive review; do not wholesale overlay either candidate.
- Preserve exact Round68/72–76/129–131/161–163 lineage and verify every patch payload and parent before replay.
- Restore reproducible dependency installation and the complete build.
- Protect `main` and establish enforced review/check requirements before application-source integration.

### P1 — authenticated and privacy-safe core
- Convert selected policies into authenticated routes/services only behind trusted identity, tenant, consent, authorization and durable audit.
- Add disposable MongoDB/API/browser multi-tenant tests and failure-injection tests.
- Complete data-rights review, erasure execution, legal-hold enforcement and backup propagation.
- Complete transactional audit/outbox and notification delivery.

### P1 — platform and integration foundations
- Continue the Developer Platform from registration policy into application persistence, OAuth/PKCE protocol endpoints, credential lifecycle, OpenAPI and isolated sandbox.
- Continue WooCommerce from signature verification into a real extension, authenticated store registration, durable inbox/idempotency and approved event mapping.
- Keep production credentials and live event processing disabled until MAC vault, tenant isolation, privacy and replay controls are operational.

### P2 — ecosystem breadth and operational readiness
- Complete remaining frontend journeys, messaging/media, chapters/services, billing, moderation and safeguarding.
- Finish MAC/MAD, autonomous agent/Telegram, analytics, accessibility/localization, load, backup/restore and staged deployment.
- Publish public SDKs, marketplace entries and production API access only after acceptance.

## 6. Merge and release rules

- Merge only exact-head changes with all applicable checks green and a reviewed scope boundary.
- Keep incomplete recovery PRs draft/held until their exact artifact and lineage prerequisites pass.
- Do not turn a policy helper, UI preview, documentation scope or test fixture into an operational completion claim.
- Never put secret values in Git, chat, logs, frontend bundles or ordinary WordPress options. Record secret names and handling procedures only.
- No live member data to providers, public app credentials, production webhook processing, Telegram activation or production deployment until the corresponding gates pass.

**Programme status:** parallel work is active across the verified merged increments. PRs #675–#677 have now merged after all applicable exact-head checks passed. Their scope remains limited to tenant identity validation, transfer-consent policy hardening and provider-neutral MAC deployment-plan validation; none establishes a complete live service. PR #678 notification-outbox field-bound validation has merged after all five exact-head checks passed. PR #683 erasure-preview evidence allowlisting has merged after all four exact-head checks passed. Remaining lanes are not declared complete. **Production remains NO-GO.**


## Additional verified increments

| PR | Result | Scope and boundary |
|---|---|---|
| #686 | Merged as `1af4c9e0febdcea20671c4eb07be0a02926e5da5` | Developer application redirect policy rejects literal backslashes and percent-encoded control bytes; all four exact-head checks passed. This is not an OAuth/OIDC service or credential lifecycle. |
| #687 | Open; CI queued at documentation update time | Wali consent lifecycle identity/status fields are bounded and reject surrounding whitespace and control characters. Frontend contract only; authenticated server enforcement and durable expiry propagation remain outstanding. |

Production remains **NO-GO**.

| #700 | Merged as `8f97f6c17cd428ee7c9084373acd950e4cfaef74` | WooCommerce webhook verifier rejects secrets over 4096 UTF-8 bytes before HMAC computation; four exact-head workflows passed. | Pure verifier input bound only; no MAC secret lifecycle, receiver, replay persistence, idempotent worker or order sync. |


| #707 | Merged as `7a50e378f6915c87ac2e6b5b3234e177c86c7ab0` | Notification outbox lifecycle text fields are bounded to 256 characters and reject ASCII control bytes; all five exact-head workflows passed. | Pure lifecycle state-transition contract only; no durable transactional outbox, atomic worker claims, provider delivery or distributed retry coordination. |


## Verified programme continuation — PRs #709–#711

**Updated canonical main baseline:** `34382a28fccf0edeb814f97b47274e8f3fdafcb5`

| PR | Result | Scope and evidence boundary |
|---|---|---|
| #709 | Merged as `749d669f94aead9073df3010d75a69e3d95b292a` | Canonical programme documentation records verified work through #707. All three required exact-head checks passed. |
| #710 | Merged as `6aed7841b92032876e4433692d47cb0979fb8ae7` | Adds server-side pure email outbox claim, completion and failure transitions, persisted lease-expiry evidence, bounded leases, stale-lease rejection, retry deadlines and attempt ceilings. All five exact-head checks passed. These helpers require tenant-scoped atomic compare-and-set persistence by a future worker; no provider delivery or distributed worker is implemented. |
| #711 | Merged as `34382a28fccf0edeb814f97b47274e8f3fdafcb5` | Caps erasure preview approval evidence at 50 entries before validation; boundary tests cover 50 accepted and 51 rejected. All four exact-head checks passed. Preview policy only; no erasure executor, retention automation or backup propagation. |

### Follow-up security review

PR #712 is open: `security(outbox): protect lease expiry from query updates`. A follow-up review found that the newly introduced `emailLeaseExpiresAt` field also needed to be included in the Mongoose query-update and rename protection set. The PR adds regression tests for attempted `$set`, `$unset` and `$rename` mutation. It must not be merged until all exact-head checks pass.

**Current production decision: NO-GO.** Outbox worker atomicity, schema migration for pre-existing processing records, durable provider delivery, authenticated routes, full tenant/runtime verification, and the remaining programme gates are outstanding.


## Verified follow-up — PRs #712–#713

**Updated canonical main baseline:** `6372f527f98b7bb39e3428bbfee4d55dfd391de1`

| PR | Result | Scope and evidence boundary |
|---|---|---|
| #712 | Merged as `886c534d01be4524d96ddf408c5af1eff9431eaf` | Adds `emailLeaseExpiresAt` to the notification outbox lifecycle query-update protection set. Regression tests cover attempted `$set`, `$unset` and `$rename` mutation. All five exact-head checks passed. This closes a query-update bypass but does not add atomic worker claims or provider delivery. |
| #713 | Merged as `6372f527f98b7bb39e3428bbfee4d55dfd391de1` | Records verified programme progress through PR #711, including the #710 server outbox transitions and #711 erasure-preview approval bounds. All three required exact-head checks passed. |

### Outbox rollout caveats

The lease-expiry field is now part of the persisted processing-state invariant and protected from query-based lifecycle mutation. Before any deployment, existing `processing` records without expiry evidence need an explicit migration or safe requeue plan, and any worker must use a tenant-scoped atomic compare-and-set. Do not deploy the pure transition helper as if it were a complete worker.

**Production remains NO-GO.** No production notification worker, durable provider delivery, end-to-end privacy executor, or complete authenticated runtime is certified.


## Verified continuation — PRs #714–#715

**Updated canonical main baseline:** `7dae1526dba821c1f8349840e578c4110987b7c3`

| PR | Result | Scope and evidence boundary |
|---|---|---|
| #714 | Merged as `68f01a1c46644d233f219b4c11064565c41fdde8` | Records verified progress through #713 and documents the lease-expiry migration/atomicity caveats. All three exact-head checks passed. |
| #715 | Merged as `7dae1526dba821c1f8349840e578c4110987b7c3` | Adds a partial compound index for tenant-scoped expired notification lease candidates, retaining the existing status/next-attempt index for pending/retry scheduling. All five exact-head checks passed, including frontend build, tenant query safety, tenant/privacy contracts, recovery documentation and artifact integrity. |

### Outbox index deployment boundary

The new partial index is a query-performance prerequisite only. It does not create an atomic claim protocol, worker process, provider delivery or distributed coordination. Production rollout must use the reviewed MongoDB index migration process and explicitly address existing `processing` rows that predate `emailLeaseExpiresAt`. Candidate selection and claim must still be a tenant-scoped atomic compare-and-set.

**Production remains NO-GO.** The notification delivery worker, full authenticated API/service graph, runtime tenant isolation, privacy execution, MAC vault/provider orchestration, and remaining programme workstreams are not production-certified.


## Verified continuation — PR #717

**Updated canonical main baseline:** `b21bf0da80007c4b3089a7e98eca5fb4f02b49a4`

| PR | Result | Scope and evidence boundary |
|---|---|---|
| #717 | Merged as `b21bf0da80007c4b3089a7e98eca5fb4f02b49a4` | Adds fail-closed count bounds for erasure-plan categories (64), legal-hold references (100), blockers (100) and approvals (50), wired into the Mongoose model validation hook. Also bounds category keys, policy-basis text and blocker strings. All five exact-head checks passed: frontend build, tenant-query-safety, tenant/privacy contracts, recovery documentation and Round118/Round123 artifact integrity. |

### Erasure preview boundary

These limits constrain persisted preview resource growth. They do not execute erasure, evaluate or release legal holds, authorize reviewers, automate retention, propagate deletion to backups, or issue verified erasure receipts. The data-rights workflow remains preview-only and production NO-GO.


## Incremental delivery update — PR #720

- PR #720 merged as `b6a540abc12602084141c945f354c63eee093d55`.
- Developer application draft validation now applies dense plain-array and own-key checks to empty redirect URI arrays, closing a structural-validation bypass for confidential client-credentials applications.
- Regression tests cover empty arrays with unexpected own properties and custom prototypes.
- Exact-head checks passed: frontend build, tenant isolation/privacy contract tests, recovery documentation invariants, and Round118/Round123 artifact integrity.
- Boundary remains a non-persisted registration policy; no authenticated developer portal, OAuth/OIDC endpoints, credential issuance, durable application store, API gateway, or production app approval was added.

## Parallel in-flight work

- PR #719 hardens AMMB Connect shortcode/block public text by rejecting ASCII control bytes and DEL. Its regression harness is being corrected against WordPress coding standards; do not merge until the latest head's PHP matrix, WordPress runtime, tenant/privacy, and recovery checks all pass.
- WooCommerce webhook HMAC verification remains a pure security policy. A durable receiver, replay/idempotency store, MAC vault integration, order/refund mappings, and installable WooCommerce extension remain outstanding.
- Notification outbox claim/complete/fail transitions remain pure policies. Atomic tenant-scoped database claims, delivery worker, provider integration, and operational retry/DLQ remain outstanding.

## Production gate

Production remains NO-GO. A passing policy test or CI subset does not establish authenticated runtime routes, durable tenant isolation, MAC-backed secret provisioning, end-to-end webhook or notification delivery, privacy execution, full frontend integration, or deployment readiness.


## Verified continuation — PRs #719 and #722

**Updated canonical main baseline:** `e5c65f1a0daa8aed22daecc9a1975c3fb2bb8545`

| PR | Result | Scope and evidence boundary |
|---|---|---|
| #719 | Merged as `677ef528721b21655bc431775fa755185acaf93d` | AMMB Connect public shortcode/block text normalization now rejects ASCII control bytes and DEL in addition to existing empty/byte-length handling. Standalone regression cases cover ordinary text, newline, tab, NUL, DEL, oversize, empty and invalid types. PHP 7.4/8.2/8.3/8.4/8.5/8.6, WordPress Plugin Check/runtime, tenant/privacy and recovery checks passed on the exact merged head. The plugin remains a public-link connector, not member authentication or WooCommerce. |
| #722 | Merged as `e5c65f1a0daa8aed22daecc9a1975c3fb2bb8545` | WooCommerce verified delivery dedupe key is now fixed length: a SHA-256 digest over the JSON-serialized tenant, store and delivery identifiers, with regression tests for maximum-length identifiers and tenant/store separation. Exact-head frontend tests and recovery/tenant governance checks passed after correcting the expected key length. This remains a pure verifier; no durable unique index, receiver, replay store or event worker is implemented. |

## Additional parallel hardening — PR #723

PR #723 is open: `security(outbox): bound notification retry backoff`. It caps configurable retry base and maximum intervals at 30 days and adds rejection tests for larger values. This protects the pure retry-transition policy against unbounded date arithmetic. It does not provide the atomic database claimant, provider delivery or distributed worker runtime.

## Production gate

Production remains NO-GO. These changes strengthen policy boundaries only; live notification delivery, webhook receipt/replay protection, privacy execution, authenticated runtime integration, MAC vault/provider orchestration, and full deployment acceptance remain outstanding.


## Verified continuation — PRs #723 and #725

**Updated canonical main baseline:** `8170cbbbc8679253210c5362b9996e239806de0a`

| PR | Result | Scope and evidence boundary |
|---|---|---|
| #723 | Merged as `9642fda8a1a7459e9657fbca4169d778069a35bd` | Notification outbox retry policy now rejects base or maximum retry delays above 30 days, in addition to safe-integer and ordering validation. Regression tests cover excessive base and maximum delays. This is pure retry-transition policy, not a durable worker or provider delivery runtime. |
| #725 | Merged as `8170cbbbc8679253210c5362b9996e239806de0a` | MAC deployment configuration and secret-reference validation now caps references at 512 characters, caps path segments at 128 characters, and rejects empty, dot and dot-dot path segments. Regression tests cover overlong references and traversal-shaped segments. All five exact-head checks passed: tenant isolation/privacy contracts, recovery documentation invariants, frontend build, Round118/Round123 artifact integrity, and frontend navigation tests. This is reference validation only, not a secret vault, retrieval API, provider adapter, environment sync or deployment executor. |

## Production gate — reaffirmed

Production remains **NO-GO**. The above policy hardening does not complete the MAC vault/provider lifecycle, atomic notification worker, durable WooCommerce receiver, authenticated application runtime, privacy execution, historical source reconciliation, or full ecosystem acceptance. Keep these delivery lanes open and report implementation evidence separately from policy-only progress.
