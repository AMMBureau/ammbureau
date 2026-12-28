=== AMMB Integration for WooCommerce ===
Contributors: ammbureau
Tags: woocommerce, integration, privacy
Requires at least: 6.3
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 0.1.0
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A privacy-first foundation for a future AMMB and WooCommerce integration.

== Description ==

This early alpha provides an administrator-only informational page beneath WooCommerce. It makes no network requests, registers no webhook receiver, stores no credentials, and does not read or synchronize orders or customer records.

AMMB remains authoritative for identity, tenant, consent, authorization, membership and entitlements. Future credentials must be managed through the AMMB MAC vault.

== Installation ==

1. Install and activate WooCommerce.
2. Upload and activate the AMMB Integration for WooCommerce plugin.
3. Open WooCommerce > AMMB Integration to view the current readiness boundary.

== Privacy and security ==

No customer or order data is collected, transmitted or stored by this plugin. Do not paste API secrets into WordPress settings. Live synchronization remains disabled until AMMB API, Developer Platform, MAC vault, durable webhook inbox/outbox, audit and privacy controls are operational.

== Changelog ==

= 0.1.0 =
* Initial local-only integration foundation and administrator readiness page.
