=== AMMB Connect ===
Contributors: ammbureau
Tags: africa, community, marriage, integration
Requires at least: 6.3
Requires PHP: 7.4
Tested up to: 7.2
Stable tag: 0.1.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A privacy-first WordPress connection point for Africa Muslim Marriage Bureau.

== Description ==

AMMB Connect is an early, local-only plugin shell for the Africa Muslim Marriage Bureau ecosystem. Version 0.1.0 provides a public information shortcode and a tightly allowlisted portal-link setting.

This version does not connect member accounts, retrieve member profiles, run matchmaking, perform global discovery, process payments, upload identity documents, or transmit personal data. Those capabilities will be added only when the corresponding authenticated AMMB services are available and security-reviewed.

== Installation ==

1. Upload the ammb-connect folder to the WordPress plugins directory.
2. Activate AMMB Connect.
3. Add the [ammb_connect] shortcode to a page.
4. Configure an approved portal host through trusted site code before saving a portal URL.

== Privacy ==

This version makes no external HTTP requests and sends no telemetry. It stores only the locally configured portal URL. It does not collect member information.

== Changelog ==

= 0.1.0 =
* Initial local-only connector shell and public information shortcode.
* Release archive is assembled from the repository's explicit package allowlist; no additional runtime capabilities are enabled.
