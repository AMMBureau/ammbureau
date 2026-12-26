# Round657 — AMMB Connect CI acceptance checkpoint

Date: 2026-12-26
Canonical repository: https://github.com/AMMBureau/ammbureau
Parent workstream: #646
WP1 readiness gate: #654

## Verified repository state

AMMB Connect remains a local-only WordPress alpha at `integrations/wordpress/ammb-connect/`. It does not call AMMB APIs, authenticate/link accounts, store member records, or provide matchmaking, messaging, verification, moderation, billing or AI-agent actions.

Merged implementation and research:
- #647 — initial WordPress global research and API-first architecture.
- #648 — privacy-first plugin shell, local settings, HTTPS host allowlist, shortcode and uninstall cleanup.
- #649 — dynamic server-rendered Gutenberg portal block.
- #651 — block registration and metadata smoke assertions.
- #653 — hostile block-attribute escaping and portal-host allowlist rendering tests.
- #655 — refreshed global research covering WordPress.org rules, adjacent products, OAuth 2.0 Security BCP/RFC 9700, REST permissions, CSRF/SSRF, privacy hooks, multisite, cron, accessibility, localization and current WordPress/PHP support.
- #656 — PHP compatibility matrix and WordPress Coding Standards CI.

## Exact CI evidence for #656

Workflow run: `52006371964`
- PHP 7.4: passed.
- PHP 8.3: passed.
- PHP 8.5: passed.
- PHP lint: passed on all matrix jobs.
- Composer installation of WordPress Coding Standards: passed.
- PHPCS WordPress rules: passed.
- Gutenberg JavaScript syntax: passed.
- Gutenberg block metadata JSON: passed.
- Bootstrap/rendering smoke test: passed.

Parallel recovery governance workflow run: `52006371991`
- Round118/Round123 recovery artifact integrity: passed.
- Tenant isolation and privacy contract tests: passed.
- Recovery documentation invariants: passed.

PR #656 is merged. This closes the PHP/WPCS CI hardening gate only.

## Remaining WP1 acceptance work — issue #654

1. Install and test against actual supported WordPress core versions, including a declared minimum and current stable release.
2. Run official WordPress Plugin Check and resolve all actionable findings.
3. Add real WordPress integration tests for activation, deactivation, settings, shortcode, dynamic block editor/server rendering, upgrade and uninstall.
4. Test multisite per-site activation/configuration and confirm site boundaries.
5. Test browser/editor behavior, keyboard navigation, accessibility, RTL, localization and theme compatibility.
6. Verify plugin readme metadata, GPL-compatible dependencies, packaging exclusions and reproducible ZIP contents.
7. Publish machine-readable test results and update the compatibility matrix.
8. Keep OAuth/API/member features out of the plugin until their canonical AMMB identity/API and MAC client-lifecycle contracts are implemented and tested.

## Architecture and security decisions retained

- WordPress is an integration and publishing channel, not a second source of truth.
- AMMB backend remains authoritative for identity, member data, consent, eligibility, matching, safety, moderation, entitlements and audit.
- Use server-side authorization on every protected API operation; do not trust WordPress role claims as AMMB authority.
- Use OAuth 2.0/OIDC authorization code flow with PKCE S256, exact redirect URI validation, state/nonce protections, short-lived revocable grants and MAC-managed client lifecycle when the backend is ready.
- Treat WordPress multisite as separate site contexts; do not assume one network equals one AMMB tenant.
- Do not store central member profiles, private messages, verification evidence, sensitive data or AMMB secrets in ordinary WordPress options.
- Optional WooCommerce, membership, translation and community adapters must remain optional and must not become canonical AMMB services.
- No credentials or secret values are included in this report.

## Parallel AMMB work remains active

The WordPress workstream does not replace or pause the existing source-recovery, frontend/build, backend/API, tenant isolation, privacy/data-rights, audit/outbox, MAC/MAD, discovery, chapters, verification, moderation, messaging, billing, Telegram and autonomous-agent workstreams.

Notable open blockers remain separately tracked:
- #6 — reproducible complete application dependency installation/build.
- #32 — durable security-sensitive audit/outbox atomicity.
- #47 — evidence crosswalk for all 97 original requirements.
- #90 — authenticated autonomous AI agent runtime and governance.
- #91 — recover, reconcile and operationalise the complete frontend.
- #103 — secure Telegram bot integration.
- #110 — MAC provider-independent deployment control plane.
- #160 — historical source archive payload recovery and SHA-256 verification.

## Release status

AMMB Connect: local-only alpha; PHP/WPCS CI passed; real WordPress integration and directory-readiness not yet certified.

AMMB ecosystem: production NO-GO until authentic source integration, reproducible full build, authenticated runtime, tenant/security/privacy acceptance, operational controls, backup/restore and deployment gates pass.
