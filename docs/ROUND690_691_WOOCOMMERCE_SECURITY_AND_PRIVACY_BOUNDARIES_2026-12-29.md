# Round690–691 — WooCommerce security boundaries and privacy authorization audit (29 December 2026)

## Scope and result

This report records two source-backed WooCommerce security increments merged to `main`, the exact-head and post-merge validation evidence, and a parallel re-audit of the independent data-rights reviewer authorization gap.

## Round690 — plugin bootstrap and local-only boundary

- PR #948: https://github.com/AMMBureau/ammbureau/pull/948
- Merge commit: `79149a709410e3633c62f70857aeb630c0543c41`
- Added regression coverage in `integrations/woocommerce/tests/ammb-woocommerce-smoke.php` for the `manage_woocommerce` administration capability, denial of page output to lower-privilege users, and absence of order/customer, REST, payment-completion and outbound HTTP hooks.
- Exact-head checks passed: PHP 7.4, 8.3 and 8.5 lint/PHPCS/local smoke; package trust-boundary and deterministic packaging; recovery documentation; tenant/privacy contracts; Round118/Round123 artifact integrity; disposable WordPress/WooCommerce runtime.
- This is a local-only plugin foundation. It does not connect to a store, process orders/customers/payments, receive webhooks or synchronize data.

## Round691 — canonical webhook origin parsing

- PR #949: https://github.com/AMMBureau/ammbureau/pull/949
- Merge commit: `1661b052aa532ba28b1567254ac0ac66a5973564`
- Updated `server/woocommerceWebhookSecurityPolicy.mjs` to reject raw backslashes and authority user-info delimiters before WHATWG URL normalization.
- Added regression tests for empty and non-empty user-info delimiters and backslash-normalized origins, covering both configured store origin and inbound source origin.
- The first exact-head run exposed an escaping error in the new regular-expression literal. The failure was inspected from CI logs, corrected in a follow-up commit, and the corrected exact-head policy, frontend, recovery governance, tenant/privacy and artifact-integrity checks all passed before merge.
- Canonical-main post-merge frontend, webhook policy, recovery documentation, tenant/privacy and Round118/Round123 checks also passed.

## Parallel privacy authorization audit

Re-audited:
- `server/dataRightsReviewPolicy.mjs` and `server/dataRightsReviewPolicy.test.mjs`
- `server/models/DataRightsRequest.ts`
- `server/dataRightsLifecyclePolicy.mjs`
- `server/dataRightsRequestModelGuards.test.mjs`

Verified existing protections include pure-policy rejection of self-review and tenant-ID mismatch when supplied a context, persisted lifecycle consistency, model-level self-review/self-approval rejection, reviewer/approver separation, and guards against query update, replacement, bulk and hard-delete bypasses.

**The independent reviewer authorization requirement remains open.** The pure helper is not invoked by an authenticated service or route; the model does not establish reviewer tenant membership from trusted persistence; and the repository still lacks the complete authenticated API composition path needed to derive actor and tenant context safely. Issue #420 was updated with this evidence and the required completion tests. These model and pure-policy protections must not be represented as cross-tenant reviewer authorization.

## Current acceptance boundary

The WooCommerce plugin remains local-only. A pure webhook signature policy is not a webhook receiver, durable replay/idempotency system or event-processing runtime. Remaining dependencies include authenticated Developer Platform applications, MAC vault provisioning and rotation, durable inbox/outbox, tenant-safe event processing, privacy/consent and cross-border enforcement, and end-to-end recovery tests.

No credentials or secret values were added to the repository. No live store, payment, order/customer sync, Telegram or production deployment was enabled. Production remains **NO-GO** pending full runtime, security, privacy, operational and release acceptance.


## Round705 — webhook lease-token fencing

- PR: pending CI
- Source: `frontend/src/providerWebhookInboxLifecycle.mjs`
- Regression coverage: `frontend/src/providerWebhookInboxLifecycle.test.mjs`

Expired processing-lease reclamation now rejects reuse of the previous lease identifier. A stale worker holding an old token must not be able to complete or retry work after a reclaim using that same token. The server persistence layer still must perform lease compare-and-set/fencing atomically; this pure lifecycle guard is not a distributed lock or durable worker implementation.
