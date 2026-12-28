# Round654 — AMMB Connect multisite settings isolation — 28 December 2026

## Change

The WordPress runtime workflow now converts its disposable WordPress environment to multisite, creates a second site, and runs an integration test that exercises the real plugin renderer against each site's own AMMB portal setting.

The test verifies:
- Site one renders only its allowlisted portal URL.
- Site two starts without inheriting site one's setting.
- Site two can store and render its own separate portal URL.
- Switching back to site one does not expose site two's URL.
- The plugin does not create a network-wide option for its site-specific settings.
- Temporary test settings are restored or removed after the assertions.

## Security boundary

This validates WordPress option isolation in a disposable multisite runtime. It does not establish AMMB tenant authorization, OAuth, remote API behavior, network-wide activation policy, or production readiness. AMMB remains authoritative for all member identity and tenant permissions. The plugin remains local-only.

## Verification

The WP1 workflow must pass on the exact pull-request head, including PHP/PHPCS, real WordPress runtime, Plugin Check, multisite isolation, and uninstall scope.
