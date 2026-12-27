# AMMB WooCommerce integration — security foundation

This directory begins the first-party WooCommerce integration track. The current increment is a dependency-free server policy for verifying native WooCommerce webhook signatures and binding deliveries to a previously registered store and tenant.

## Current increment

- Verifies WooCommerce's Base64 HMAC-SHA256 signature over the exact raw request body bytes. Pass the untouched Node Buffer from raw-body middleware; UTF-8 string input remains supported for compatibility. Never parse and re-serialize JSON before verification.
- Uses constant-time signature comparison.
- Requires a trusted store registry context for tenant ID, store ID, origin, environment and allowed event topics.
- Rejects unregistered event topics, mismatched store origins, weak secrets, malformed delivery IDs, oversized bodies and hostile object/array shapes.
- Returns a tenant/store-scoped deduplication key and body digest without returning or persisting the payload.

## Critical integration requirements

- Load the webhook secret from the MAC-controlled vault into process memory only. Never commit it, return it to the browser, or store it in ordinary WordPress options.
- Enforce a durable unique constraint on the returned deduplication key before processing. This policy does **not** by itself prevent replay or guarantee idempotency.
- Minimize and classify order payload fields before persistence; customer data is not automatically an AMMB identity and must not be imported or matched without an approved purpose and consent.
- Keep payment-card data out of AMMB. Use WooCommerce-supported payment gateways.
- Add a real REST receiver, durable inbox/outbox, retry/dead-letter lifecycle, order/refund/entitlement mappings, admin connection lifecycle and supported-version matrix as separate tested increments.
- Do not enable live webhook processing until authenticated API routes, MAC secret retrieval, durable replay protection, tenant isolation and end-to-end staging tests pass.

This is not yet an installable WooCommerce extension or a production webhook receiver. Production remains NO-GO.
