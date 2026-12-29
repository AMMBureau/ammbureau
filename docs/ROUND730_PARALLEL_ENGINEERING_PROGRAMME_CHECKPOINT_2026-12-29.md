# Round730 — parallel engineering programme checkpoint (29 December 2026)

## Verified repository state

- Canonical branch: `main`
- Audited main SHA: `9bc07b092e0d7b9672688c11799ae824146b1094`
- Recursive Git tree: 975 entries.
- PR #994 transactional OAuth authorization-code consumption is merged at the audited main SHA.
- All five post-merge checks on that SHA completed successfully: tenant-query-safety, recovery documentation invariants, Round118/Round123 recovery artifact integrity, tenant isolation/privacy contracts, and frontend-build.
- The tree contains frontend application source, WooCommerce integration assets, and a growing set of isolated server policy/model/service modules.
- The audited tree does not expose a backend route/controller directory or an identifiable server composition root. Do not invent an HTTP framework, mount routes, or claim authenticated runtime integration until source evidence establishes the real entrypoint.

## Current implemented foundations (not equivalent to production operation)

- Tenant-scoped transactional mutation helper with audit append and notification-outbox support.
- Member safety block service, tenant-scoped block model, and fail-closed consumer policy primitives.
- Data-rights request review service with independent reviewer/approver separation, expected-version checks, transaction-bound persistence, audit and notification records.
- Data-rights erasure preview and legal-hold policy foundations; no export or erasure executor.
- Notification outbox lifecycle and worker state-transition service; no verified provider delivery dispatcher.
- Developer OAuth PKCE and authorization-code policies plus transactional one-time code redemption. PR #994 deliberately stops before token issuance and HTTP endpoints.
- WooCommerce signed webhook verification and tenant-scoped immutable receipt inbox with encrypted-payload adapter boundary; no verified end-to-end order/product synchronization runtime.
- Finance journal recording and shadow ROI/XIRR policies; no live accounting posting, investment entitlement, or wallet/bank payout.
- WordPress and WooCommerce plugin packages and CI/security checks exist; release/runtime acceptance remains distinct.

## Parallel engineering lanes and acceptance gates

| Lane | Continue next | Acceptance evidence required before calling operational |
| --- | --- | --- |
| Identity / Developer Platform | Recover the authenticated server composition root; bind registered-client authentication, OAuth routes, consent and token/session persistence to trusted tenant context. | Replica-set replay/race tests, exact redirect and PKCE checks, audience/scope/expiry/revocation, two-tenant E2E, route authorization and audit evidence. |
| Member safety / matching | Trace every discovery, introduction, messaging, media and notification consumer; apply the block gate at each server-side boundary. | Authenticated integration tests proving both directions of a block are enforced across every consumer and tenant. |
| Privacy / data rights | Reconcile request API contract, reviewer authorization, legal-hold registry and preview evidence; design export/erasure executor only after source and jurisdiction controls are established. | Independent reviewer/approver, legal-hold enforcement, bounded resumable execution, immutable receipts, backup propagation, failure/retry and two-tenant E2E. |
| Notifications / audit | Recover real mutation call graph; couple domain mutation, audit and outbox with one session; finish provider dispatcher separately. | Replica-set crash/duplicate/commit-failure tests, idempotent delivery, secret redaction, retry/dead-letter/reconciliation and tenant isolation. |
| WooCommerce / WordPress | Continue package security, webhook receipt replay handling and authenticated store lifecycle; keep encrypted payload storage behind MAC-controlled adapter. | Real WordPress/WooCommerce runtime, signature/replay/rotation tests, store-to-tenant binding, consent, order/product synchronization and webhook delivery E2E. |
| Finance / partnerships | Continue shadow-only package/agreement/funding/revenue/journal/ROI/reporting/compliance work. | Legal and accounting controls, balanced immutable posting, period close/reconciliation, approvals, segregated funds and independently tested payout rails before any real-money operation. |
| Frontend / accessibility | Reconcile recovered frontend source and remaining country coverage, MFA QR, private messaging/media, accessibility and localization. | Reproducible dependency install, production build, route/auth integration, accessibility and browser E2E against real backend contracts. |
| MAC / MAD / deployment | Recover vault and deployment-registry contracts; keep secrets out of repository, logs and docs. | Write-only secret provisioning, provider adapter verification, rotation/revocation/audit, environment sync, rollback, monitoring and staging acceptance. |
| Recovery lineage | Continue exact-hash and provenance recovery for Round68, Round72–76, Round129–131 and Round161–163; preserve candidate PRs as evidence only until identities match. | Exact archive/blob/parent identity, reproducible patch replay and semantic/security review; no wholesale overlay. |

## Immediate safety rules

1. A passing policy/test suite is not evidence of a mounted production route or live external integration.
2. Do not issue tokens, export/delete personal data, dispatch external notifications, synchronize commerce orders, or move partner funds until the relevant authenticated adapters and runtime acceptance gates are present.
3. Do not merge recovery candidates whose source payload or patch identity is unresolved.
4. Preserve tenant scoping, optimistic concurrency, append-only audit, redaction, and transaction boundaries in every new service.
5. Keep production release status **NO-GO** until reproducible build, dependency, security, runtime, staging, rollback and operational acceptance are evidenced.

## Next execution order

Proceed in parallel where changes are independent: (a) inspect and document the actual application composition root before any route work; (b) trace block enforcement consumers; (c) close data-rights API contract and reviewer authorization gaps; (d) finish outbox persistence/dispatcher boundary tests; (e) continue WooCommerce and WordPress runtime packaging; (f) extend FMP shadow workflows; (g) continue frontend recovery and accessibility; (h) recover MAC/MAD vault contracts and historical source artifacts. Each lane must create its own focused implementation/test PR and update this register with exact commits and check results. This checkpoint is an audit and coordination record, not a claim that these gates are complete.
