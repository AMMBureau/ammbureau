# Round658 — WooCommerce real-runtime verification gate — 28 December 2026

## Change

The WooCommerce plugin workflow now provisions a disposable WordPress runtime, installs and activates the official WooCommerce plugin, activates AMMB WooCommerce, and runs an integration smoke test against the real WordPress plugin APIs.

The runtime test verifies:
- WordPress and WooCommerce are actually loaded.
- AMMB WooCommerce bootstrap loads in the real runtime.
- An administrator with the WooCommerce management capability can register and render the AMMB submenu.
- The admin screen truthfully reports that API connection, webhooks and order/customer synchronization remain disabled.
- The page does not expose network request or credential markers.
- Loading the page does not create credential, customer or order persistence options.

The workflow also runs the official WordPress Plugin Check against the AMMB WooCommerce plugin and always stops the disposable environment.

## Security and product boundary

This validates installation and local admin behavior only. It does not implement a store connection wizard, OAuth, MAC vault retrieval, tenant mapping, REST routes, webhook persistence, idempotency, retries, order/refund mapping or privacy workflows. The WooCommerce plugin remains an alpha local-only foundation, and AMMB remains authoritative for identity, tenant, consent and authorization.

No production credentials or external store data are used.
