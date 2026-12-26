# AMMB Connect — WordPress 7.2 compatibility research addendum

Date: 26 December 2026
Parent research: docs/AMMB_WORDPRESS_PLUGIN_GLOBAL_RESEARCH_AND_ARCHITECTURE_2026-12-26.md
Implementation workstream: #646
WP1 acceptance: #654

## Current platform baseline

The WordPress Hosting Handbook compatibility matrix identifies WordPress 7.2 as released on 8 December 2026 and lists PHP 8.2–8.6 as compatible for that release. WordPress 7.0 raised the minimum PHP floor to 7.4; PHP 7.4 is retained for backward compatibility, not recommended as a new production runtime.

Primary sources:
- https://github.com/WordPress/hosting-handbook/blob/main/compatibility.md
- https://github.com/WordPress/hosting-handbook/blob/main/version/7-0-compatibility.md
- https://developer.wordpress.org/plugins/wordpress-org/
- https://wordpress.org/plugins/plugin-check/

## AMMB implications

1. Existing AMMB Connect metadata declares WordPress 6.0+ and PHP 7.4+. Do not raise or lower the declared minimum based only on the current PHP lint workflow.
2. Keep PHP 7.4 as a legacy compatibility check while the declared minimum remains 7.4.
3. Extend the PHP/WPCS CI matrix to 8.2, 8.3, 8.4, 8.5 and 8.6 so the current WordPress 7.2 ecosystem is represented.
4. Test the declared minimum WordPress core (6.0) and current WordPress core (7.2) on real installations before changing compatibility metadata.
5. Add a real WordPress integration job with isolated database services and exercise activation, deactivation, settings, shortcode rendering, dynamic block editor/server rendering, upgrade and uninstall.
6. Run official Plugin Check through WP-CLI (wp plugin check) and preserve machine-readable output. Review findings; do not treat the tool's output as automatic approval.
7. For multisite, test per-site activation and network activation separately. WordPress explicitly distinguishes these modes, and network activation does not determine where plugin settings are stored. Use site-scoped configuration unless an explicit network-wide contract is reviewed.
8. Keep plugin readme disclosure accurate: current v0.1.0 makes no external HTTP requests, sends no telemetry and stores only the local portal URL. Future SaaS/API communication must be documented with service, purpose, data flows, terms and privacy disclosures, and explicit consent where required.

## Distribution and product differentiation

WordPress.org requires GPL-compatible code, a complete functional plugin, human-readable source and compliance with its detailed guidelines. It disallows non-consensual tracking and undocumented external services. Plugin Check flags directory requirements and additional security, performance, accessibility and internationalization concerns.

AMMB must submit a complete and differentiated product, not a placeholder or generic community/membership clone. The specialist value is a secure bridge to AMMB's authoritative marriage service, consent-first global discovery, chapter distribution and hosted member workflows—only when the corresponding AMMB APIs are actually ready.

## Status

The PHP/WPCS matrix merged in #656 passed PHP 7.4, 8.3 and 8.5. This addendum proposes extending CI through PHP 8.6 and current supported runtimes. The expanded matrix is not yet verified.

Real WordPress core/browser tests, Plugin Check, multisite, accessibility, localization and reproducible release packaging remain open under #654. OAuth/OIDC, API transport and member-facing functions remain blocked on AMMB identity/API and MAC client lifecycle readiness.

Production remains NO-GO.
