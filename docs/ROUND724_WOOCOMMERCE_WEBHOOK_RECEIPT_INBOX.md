# Round724 — Durable WooCommerce webhook receipt inbox foundation

- Status: proposed; pending CI and operational adapter integration.
- Model: `server/models/WooCommerceWebhookReceipt.ts`
- Service: `server/woocommerceWebhookReceiptService.mjs`
- Tests: `server/woocommerceWebhookReceiptService.test.mjs`

The service resolves a trusted tenant/store configuration, obtains the webhook secret through an injected MAC-controlled secret adapter, verifies the native HMAC against the exact raw request bytes, enforces allowed topics and source-origin binding, and derives a tenant/store/delivery deduplication key. Duplicate deliveries are returned without creating another encrypted payload.

Raw webhook bytes are passed only to an injected encrypted-payload storage adapter. MongoDB stores an opaque encrypted payload reference, body hash and immutable delivery metadata; it never stores raw body bytes. The receipt and append-only audit event are committed in one MongoDB transaction. Audit entries identify the source as an application actor, not a fabricated human Account identity. If the transaction fails, the encrypted object is deleted; cleanup failure is surfaced as an explicit orphan-reconciliation requirement. Unique tenant-scoped indexes protect both deduplication key and store/delivery identity.

The model is an immutable receipt inbox foundation only. No event processing worker, dead-letter queue, downstream WooCommerce synchronization, store-management route, app credential provisioning or MAC vault implementation is activated. The application must provide secure encrypted storage, secret retrieval, trusted store resolution, authenticated route wiring, retention/erasure policy and replica-set integration tests. External effects remain disabled until those gates pass.
