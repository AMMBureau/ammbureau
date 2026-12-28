# Round672 — Parallel workstream evidence and next acceptance gates

Date: 2026-12-28
Canonical base inspected: `fb169b5a2f5e31a8ecbb0fb9d58c53657c44be3c`

## Latest-main verification boundary

The latest confirmed main commit is the Round671 documentation merge above. Its push-triggered workflow query returned one completed successful run:
- AMMB recovery governance checks — run 52395273991.

This is not evidence that the full suite ran after Round671. The four successful post-merge runs recorded in Round671 belong to the preceding merge and must not be attributed to this commit. No live application, database, WordPress/WooCommerce installation, staging environment, or production acceptance is established by this workflow result.

## Parallel source review

### WooCommerce webhook policy

Reviewed:
- `server/woocommerceWebhookSecurityPolicy.mjs`
- `server/woocommerceWebhookSecurityPolicy.test.mjs`
- `integrations/woocommerce/ammb-for-woocommerce/includes/class-plugin.php`
- `integrations/woocommerce/tests/woocommerce-runtime-smoke.php`
- `integrations/woocommerce/tests/package-security.py`

The policy verifies the native HMAC over raw bytes, bounds body and secret sizes, snapshots exact data-record shapes, binds the source origin and topic to trusted tenant/store context, and derives a tenant/store/delivery-scoped dedupe key. The tests cover byte fidelity, malformed signatures, oversized payloads, hostile accessors/proxies, topic authorization, origin substitution, sandbox-only local HTTP and bounded dedupe keys.

The policy explicitly does not persist deliveries. A durable unique constraint on the dedupe key, durable inbox/outbox, atomic tenant/store binding, idempotent downstream effects, retry/dead-letter handling, and replay/operational monitoring remain required. The WordPress plugin itself is still a local-only status shell: no API connection, webhook receiver, synchronization, or credentials. The real WordPress/WooCommerce smoke test exists but has not been represented here as executed against a live installation. Package-security test code exists; no new run is claimed in this checkpoint.

### WordPress AMMB Connect

Reviewed:
- `integrations/wordpress/ammb-connect/includes/class-plugin.php`
- `integrations/wordpress/ammb-connect/tests/test-public-text-normalization.php`

The plugin is a local public CTA/shortcode and server-rendered block with an HTTPS host allowlist. It does not call AMMB APIs, authenticate members, or expose a member portal. The standalone normalization test covers invalid UTF-8, C1 and bidi controls, Unicode separators, overlength, empty and wrong-type values while preserving a legitimate ZWJ. This source review does not establish a supported WordPress version matrix, multisite lifecycle, accessibility/RTL/localization, Plugin Check/PHPCS, or production packaging acceptance.

### Developer Platform

Reviewed `server/developerApplicationPolicy.mjs`. It builds a non-persisted registration draft, checks exact record shapes, tenant/owner identifiers, scope/grant combinations, PKCE and redirect URI safety, and holds production registrations for security review. It does not authenticate the request, persist an application, issue credentials, approve scopes, or provide a production portal. Authenticated tenant authorization, persistent lifecycle, reviewer separation, MAC vault references, credential rotation/revocation, sandbox, webhook lifecycle, SDKs, quotas and monitoring remain open.

### Audit integrity

Reviewed `server/auditLogIntegrityPolicy.mjs`. Its small helper only forbids mutation and allows save for new records. The broader Mongoose model middleware and tests documented in Round671 remain application-layer protections, not proof of database-level immutability or atomic coupling between business mutations and durable audit/outbox intent. Transactional session propagation, unique idempotency, durable delivery, failure injection, replica-set acceptance and privileged-write controls remain open.

## No speculative code change

This pass found no sufficiently evidenced defect in the reviewed WooCommerce webhook policy, WordPress text normalization, or Developer Application draft validator that justified an isolated code patch without a full executable environment. Creating a speculative server bootstrap or pretending a policy helper is an operational integration would weaken the source-of-truth record. The reviewed test suites are recorded as existing coverage, not as newly executed results.

## Parallel programme and acceptance gates

1. **Canonical source recovery / frontend integration:** reconcile verified Round20 baseline, Iteration16 security changes, Round23 MFA/moderation and historical archives with provenance; no blind overlay.
2. **Full application graph:** reproducible dependency installation, complete server bootstrap, authenticated routes/services, durable workers, full build and browser E2E.
3. **Audit/outbox:** transactionally couple each protected mutation with immutable audit and outbox intent; idempotent delivery, retries, terminal reconciliation and replica-set/failure-injection tests.
4. **Developer Platform:** authenticated tenant/owner lifecycle, persistent app registry, approved scopes, sandbox, vault-backed credentials, revocation, webhooks, SDKs and portal.
5. **WooCommerce:** authenticated store binding, consent and scope enforcement, durable inbox/outbox, unique replay key, idempotent effects, retries and real runtime/package matrix.
6. **WordPress:** supported version and multisite matrix, Plugin Check/PHPCS, upgrade/uninstall, accessibility/RTL/localization, reproducible release and future authenticated portal integration.
7. **MAC/MAD:** recover source, then provider-independent registry, vault references, adapters, dry-run, environment synchronization and release orchestration. No secret values in Git.
8. **Privacy/data rights:** independent reviewer enforcement, legal holds, bounded erasure executor, atomic audit intent and backup propagation.
9. **Cross-border transfer:** authenticated tenant-scoped assessment lifecycle, separation of duties, atomic approval/revocation, expiry and universal egress enforcement.
10. **Member/community product:** profiles, discovery, introductions, Wali/family, verification, safety/moderation, chapters/events, messaging/media, notifications, billing, accessibility and localization.
11. **Shared agent/Telegram:** proceed only after MAC vault provisioning, webhook authentication, replay protection, rotation/revocation/audit and staging.
12. **FMP:** continue country-level legal/tax, market, financial, partner and instrument diligence. No solicitation, payout, custody or return promise.

## Governance

- Main branch protection remains an administrator action; the GitHub integration previously received 403 on the protection endpoint. Do not claim it is enabled.
- Production remains **NO-GO**.
- Do not commit credentials, private keys, webhook tokens or live database secrets.
- Keep research, design, candidate source, merged code, CI, authenticated runtime and operational readiness as separate evidence states.
- Keep all dependent issues open until their full acceptance criteria pass.
