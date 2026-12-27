# AMMB Developer Platform and WooCommerce — Product Scope

**Status:** Approved product direction; architecture and implementation backlog to be decomposed. This document records intended capability, not a claim that the services are operational.

## Product decision

AMMB must deliver both:
1. A full-fledged Developer Platform for first-party and approved third-party developers.
2. A first-class WooCommerce integration, including an installable AMMB WooCommerce extension/plugin and documented integration paths.

These are ecosystem capabilities, not isolated demo screens. They must reuse AMMB's canonical identity, tenant, consent, authorization, audit, webhook, privacy and MAC controls. They must not bypass those controls.

## 1. Developer Platform

### Developer experience
- Developer portal, organization and project registration, team membership and role management.
- Versioned API catalogue, machine-readable OpenAPI specifications, guides, examples, changelog and deprecation policy.
- API application registration, OAuth 2.0 authorization flows where appropriate, scoped credentials, credential rotation and revocation.
- JavaScript/TypeScript and PHP SDKs as initial priorities; additional SDKs based on adoption.
- Local development guidance, sandbox tenants, synthetic fixtures and deterministic test scenarios.
- Webhook event catalogue, endpoint registration, signed delivery, retry/backoff, replay protection, delivery inspection and secret rotation.
- App/integration review, permission declarations, approval and lifecycle controls.
- API usage, latency, errors, quotas, rate limits, audit and integration health.
- Support, security reporting, version compatibility and developer status communications.

### Platform architecture and controls
- All API requests authenticate the calling principal/application and authorize every operation server-side.
- Tenant context is derived from trusted authenticated credentials, never accepted as an arbitrary client-supplied tenant identity.
- Enforce least privilege, object-level authorization, consent and purpose restrictions, data minimization and regional transfer controls.
- Keep secrets write-only in the MAC-controlled vault; never place secret values in Git, documentation, frontend bundles, logs or ordinary application settings.
- Use durable webhook inbox/outbox patterns, idempotency, signatures, timestamp/replay checks and auditable delivery state.
- Provide separate development, sandbox, staging and production environments with explicit promotion gates.
- Provide documented API versioning, compatibility guarantees, deprecation and incident procedures.

## 2. WooCommerce integration

### Deliverables
- Installable, versioned AMMB WooCommerce WordPress plugin/extension with a clear setup and upgrade path.
- Admin setup wizard to connect a WooCommerce store to an AMMB developer application using scoped credentials.
- Store-to-AMMB account/tenant mapping with explicit verification and least-privilege permissions.
- Supported integration surfaces: WooCommerce REST API, authenticated AMMB APIs and signed webhooks.
- Configurable event synchronization with idempotency, retries, dead-letter handling and delivery logs.
- Product/catalogue and order data mapping only where an approved AMMB use case requires it; no assumption that marriage-member data belongs in WooCommerce.
- Privacy-aware customer-data handling, consent/purpose checks, retention controls, export/erasure coordination and audit trails.
- Compatibility testing against supported WordPress, WooCommerce and PHP versions; secure update and rollback guidance.
- Operational controls for disconnect, credential rotation/revocation, resync, health checks and incident recovery.

### Security boundaries
- Never store WooCommerce consumer secrets or AMMB application secrets in source control or expose them to browsers.
- Validate and authenticate webhook signatures, reject replays, enforce idempotency and minimize stored payloads.
- Treat WordPress/WooCommerce as an integration boundary, not as the authority for AMMB identity, tenant membership, consent or authorization.
- Do not automatically import, expose, market or match members based on WooCommerce customer/order records.
- Any payment, subscription or entitlement integration must use the separately approved AMMB billing and reconciliation design.

## 3. Shared dependencies

- Complete authenticated API server, route registration and runtime.
- Canonical identity, application principals, tenant resolution and authorization.
- MAC vault, environment synchronization and deployment/release controls.
- Durable audit and webhook inbox/outbox infrastructure.
- Privacy, consent, data-rights and cross-border transfer enforcement.
- Sandboxed test infrastructure, observability, incident response and recovery.

## 4. Delivery sequence

1. Inventory existing API client, server models/policies, webhook contracts, WordPress plugin and MAC foundations; identify reusable components and gaps.
2. Define product requirements, threat model, API conventions, OpenAPI governance, tenant/application identity and data classification.
3. Build the authenticated API and developer application lifecycle before publishing production credentials.
4. Implement sandbox, credential lifecycle, webhook management, SDKs and developer documentation.
5. Build WooCommerce plugin setup, connection lifecycle, webhook processing, health/diagnostics and compatibility matrix.
6. Run adversarial security, tenant isolation, privacy, compatibility, accessibility, load, recovery and end-to-end acceptance.
7. Launch through staged access and explicit production gates; keep external app publication disabled until each gate passes.

## 5. Acceptance criteria

The Developer Platform is not complete until an external developer can register, create an app, read current API docs, authenticate with scoped credentials, use a sandbox, receive and verify signed webhooks, inspect usage/errors, rotate/revoke credentials and pass a documented security review.

WooCommerce integration is not complete until an administrator can install and configure the plugin, connect a store securely, verify the connection, process supported events idempotently, inspect failures, rotate/revoke credentials, disconnect cleanly and pass supported-version and security tests.

## 6. Current implementation boundary

The repository contains a frontend preview, a same-origin frontend API client, selected backend models and policy/lifecycle contracts, webhook foundations and an AMMB WordPress plugin. These are reusable foundations only. They do not establish a complete authenticated public API, developer portal, app/credential management service, operational sandbox, production webhook service or a complete WooCommerce integration.

All capabilities remain unaccepted until their specific runtime and security evidence is recorded. Production remains NO-GO under the existing ecosystem release gates.

## 7. Secret handling

Document secret names, ownership, purpose, scope, rotation, revocation and provisioning procedures only. Never commit or record secret values. Provision and synchronize secrets through the MAC-controlled vault when that capability is recovered and verified.
