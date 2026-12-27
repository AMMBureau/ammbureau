# AMMB Marketing & Growth (AMG) — Architecture and Security Baseline

**Status:** Architecture proposal; implementation not yet evidenced  
**Tracking:** [Issue #662](https://github.com/AMMBureau/ammbureau/issues/662)  
**Related external channel:** [OpenAI Ads eligibility and acquisition research, issue #661](https://github.com/AMMBureau/ammbureau/issues/661)  
**Last reviewed:** 2026-12-26

## 1. Purpose and product boundary

AMG is AMMB's internal, provider-independent marketing operations and campaign-management capability. It coordinates public communications, campaign planning, creative assets, approvals, channel publishing, budgets, and aggregate measurement.

AMG is **not** an ad exchange, ad network, member acquisition database, or authority for member identity, matching, consent, eligibility, safety, moderation, billing entitlements, or member records. Those domains remain with their canonical AMMB services. Third-party sponsored inventory inside member experiences is excluded from the initial product.

Two independent tracks must remain separate:

- **Track A — AMMB as an advertiser:** AMMB may buy eligible placements through an external platform such as OpenAI Ads only after written policy/advertiser/landing-page eligibility, billing-entity and jurisdiction checks. The provider controls inventory, delivery and its billed-spend record. See #661.
- **Track B — AMMB's internal platform:** AMG manages campaigns and adapters. External platforms are optional providers, never hard-coded into the core. This document and #662 define Track B.

## 2. Product capabilities and delivery sequence

| Phase | Capability | Minimum deliverable |
|---|---|---|
| AMG-0 | Requirements and architecture | Domain contracts, data classification, RBAC, threat model, lifecycle and audit requirements |
| AMG-1 | Manual campaign operations | Campaign registry, objectives, calendar, channel registry, assets, creative versions, approval workflow and manual reporting |
| AMG-2 | Measurement | UTM builder, consent-aware first-party aggregate events, aggregate attribution and manual/provider reconciliation |
| AMG-3 | Provider adapters | Versioned adapter contract; read-only/reporting and sandbox first; adapters disabled by default |
| AMG-4 | Governance | Budgets, approval gates, caps, alerts, pause/kill switch, MAC-managed credentials and audit evidence |
| AMG-5 | Publishing | Approved public content/landing-page integrations with website and AMMB Connect/WordPress |

Manual mode is a first-class operating mode. AMG must remain useful when no external provider accounts, credentials, APIs or publishing connections are available.

## 3. Logical architecture

```text
AMG Console / Internal API
        |
        +-- Campaign & Calendar Service
        +-- Brand / Creative / Asset Registry
        +-- Review & Approval Workflow
        +-- Channel Registry
        +-- Budget & Spend Controls
        +-- Consent-aware Aggregate Measurement
        |
        +-- Provider Adapter Boundary (disabled by default)
        |      +-- OpenAI Ads (eligibility gated; #661)
        |      +-- Meta / Google / TikTok (separate reviews)
        |      +-- Metricool (reuse only after capability review)
        |      +-- Email / Telegram / other owned channels
        |
        +-- Public Publishing Boundary
               +-- AMMB website
               +-- AMMB Connect / WordPress

Cross-cutting: AMMB identity/RBAC, tenant policy, MAC vault, audit,
privacy/consent service, security monitoring and operational controls.
```

AMG owns campaign planning records and internal approvals. Each external provider remains authoritative for its own delivery, impressions/clicks where applicable, invoices and billed spend. AMG stores provenance, retrieval time, provider account reference (non-secret), currency, timezone, reporting window and reconciliation status.

WordPress is a public publishing surface, not a campaign/member-data system of record. Existing Metricool functionality should be assessed for reuse rather than duplicating scheduling or provider credentials.

## 4. Core domain contracts

All records require immutable IDs, created/updated timestamps, actor attribution, tenant scope where applicable, schema version and audit correlation ID. Mutable state transitions must be validated server-side.

- **Campaign:** name, objective, owner, status, start/end, markets, channels, public destination, budget policy reference, approval state and tags.
- **Market:** country/region, language, timezone, legal-review status, platform-availability status and permitted-channel policy. Market eligibility is reviewed, not inferred from IP or a user's location.
- **Audience segment:** only broad, non-sensitive, aggregate market/context descriptors. No member-level lists, lookalikes, inferred religion, match intent, relationship status or sensitive segmentation.
- **Channel:** channel type, provider, account reference, capabilities, connection state, enablement state, policy review and credential reference (never credential value).
- **Asset / creative version:** storage reference, MIME/type, dimensions, locale, accessibility metadata, rights/consent evidence, claims review, checksum, author and immutable version history.
- **Landing page:** public URL, owner, content version, privacy notice, cookie/consent behavior, claim review and destination allowlist result.
- **Approval:** requested action, actor, role, decision, timestamp, reason, policy checks and content/version digest.
- **Budget policy:** currency, total and daily caps, approval threshold, effective dates, alert thresholds and pause behavior.
- **Spend/report snapshot:** provider, account reference, period, currency, metric definitions, imported timestamp, source reference, reconciliation state and provenance.
- **Attribution event:** campaign/UTM identifiers, event type, timestamp bucket, consent state and coarse aggregate dimensions only; no member identifier or sensitive payload.
- **Audit event:** actor/service, action, target, before/after digest, approval reference, provider request correlation and outcome.

Use decimal-safe currency representation (integer minor units plus ISO currency code), explicit timezone handling, idempotency keys for imports/actions and append-only audit events. Do not treat imported provider metrics as verified until provenance and reconciliation checks pass.

## 5. Lifecycle and approval gates

Suggested campaign lifecycle:

`draft -> review_requested -> changes_requested | approved -> scheduled -> active -> paused | completed | cancelled`

Only authorized roles may transition states. A campaign may not enter `scheduled` or `active` unless all required gates pass:

1. Brand and factual-claims review.
2. Safeguarding and public-content review.
3. Market/jurisdiction and platform-policy review.
4. Landing-page destination, privacy notice and consent review.
5. Asset rights, attribution and accessibility review.
6. Budget, currency, daily/total cap and accountable owner set.
7. Provider account and adapter capability validated (if using a provider).
8. Explicit approval by a role authorized for the action; high-risk spend uses separation of duties.

No provider publish, campaign submission, budget increase or spend action occurs merely because a campaign is saved or approved for planning. Provider write actions require a separate, explicit, auditable action with current authorization and budget checks. The kill switch must stop new write actions and support pausing active campaigns where the provider API permits.

## 6. Privacy and data-flow prohibitions

**Prohibited from targeting, provider export, audience construction and campaign analytics:** member profiles, religious affiliation, match preferences or intent, marital/relationship details, private messages, Wali/family data, verification evidence, safety reports, moderation cases, sensitive attributes, identity documents, precise location, member-level CRM exports and any derived/inferred equivalent.

- No custom audiences, lookalikes or retargeting seeds sourced from member records or sensitive events.
- No tracking pixels or third-party scripts in authenticated/member, matching, verification, safety, moderation or private-message surfaces by default.
- Do not attach member IDs, account IDs, tenant IDs, emails, phone numbers or other direct identifiers to UTMs, URLs, analytics payloads or provider events.
- First-party conversion measurement must be consent-aware, purpose-limited, minimized, aggregated and retention-bounded; legal basis and consent requirements are jurisdiction-specific.
- Public content analytics must be separated from authenticated product telemetry and member safety/operational logs.
- Suppress small cohorts and rare combinations to reduce re-identification risk; define minimum aggregation thresholds before implementation.
- No automatic consent inference. Respect withdrawal and applicable opt-out signals.
- Never send secrets, provider tokens, webhook signing keys or vault references that resolve to secret values to the browser or WordPress.

The privacy service and applicable legal review determine whether a measurement event is permitted. If consent or lawful basis is absent/uncertain, do not collect or export the event.

## 7. Identity, authorization and separation of duties

Proposed permission families (map to the canonical AMMB authorization model before implementation):

- `marketing.view`: read permitted campaigns and aggregate reports.
- `marketing.campaign.manage`: create/edit draft campaigns and calendars.
- `marketing.asset.manage`: upload/manage assets and creative versions.
- `marketing.review`: review brand, claims, safeguarding and market compliance.
- `marketing.approve`: approve campaign/content for the specified scope.
- `marketing.provider.manage`: configure provider metadata and adapter state, without exposing credentials.
- `marketing.publish`: request a provider/publication action after approval.
- `marketing.budget.manage`: propose budgets and caps.
- `marketing.spend.approve`: approve spend within assigned thresholds.
- `marketing.audit.view`: view tamper-evident audit and reconciliation evidence.

Enforce authorization server-side on every read and write. UI visibility is not authorization. Scope every object and query to the authorized organization/tenant and role. Require separation of duties for high-risk actions: the creator must not be the sole approver of a campaign or budget/spend action. Apply least privilege, step-up authentication where supported, revocable sessions and auditable role changes.

## 8. Provider adapter contract

An adapter advertises capabilities rather than assuming them:

- provider and adapter version;
- supported actions (read metrics, create draft, publish, pause, import spend);
- account/market eligibility and terms-review state;
- required credential scopes, credential reference and expiry/rotation metadata;
- sandbox/read-only/write mode;
- idempotency and retry behavior;
- rate limits, pagination and webhook verification requirements;
- data fields exported and imported;
- spend/report currency, timezone and attribution semantics;
- health, last successful sync and error state.

Default adapter state is **disabled**. Initial implementation should support mock adapters and fixture-based contract tests, then read-only imports/sandbox. Write capability is feature-gated and requires explicit per-provider review, authorization, approval and budget guardrails. Unsupported API features must be reported as unavailable; never simulate successful publishing.

MAC is the only approved owner of provider secret lifecycle. AMG stores opaque credential references and non-secret metadata only. No provider credential in Git, logs, analytics, browser bundles, WordPress options or issue comments.

## 9. Threat model and mitigations

| Threat | Required mitigation |
|---|---|
| Sensitive audience leakage | Typed non-sensitive segment schema; denylist and schema validation; no member joins; outbound payload allowlists |
| Unauthorized publishing/spend | Server-side RBAC, separate approval, spend caps, step-up auth, idempotency and kill switch |
| Credential theft | MAC vault, least-scope credentials, rotation/revocation, no secret reads in UI/logs |
| Malicious redirect or landing-page swap | HTTPS, destination allowlist, URL canonicalization, redirect-chain checks and re-approval on destination change |
| Creative tampering after approval | Immutable version digest; approval bound to exact asset/copy/URL version |
| Webhook spoof/replay | Signature verification, timestamp window, nonce/idempotency and replay store |
| Cross-tenant data access | Tenant-scoped queries, object authorization, isolation tests and audit |
| Analytics re-identification | Aggregation thresholds, coarse dimensions, retention limits and small-cell suppression |
| Provider drift/API change | Versioned adapters, contract tests, capability discovery and fail-closed writes |
| Budget bypass/race | Atomic reservation/ledger, idempotency, reconciliation and provider-side caps where available |

## 10. Operational and quality gates

Before any production use:

- domain/schema validation and migration tests;
- authorization matrix and cross-tenant negative tests;
- outbound data-loss tests proving prohibited fields cannot reach adapters;
- consent/withdrawal and retention tests;
- immutable creative/approval binding tests;
- budget concurrency, currency, threshold, pause and kill-switch tests;
- adapter signature/replay/idempotency/rate-limit tests;
- accessibility, localization and responsive admin UI checks;
- audit completeness, monitoring, alerting, backup/restore and incident runbooks;
- legal, safeguarding, platform-policy and market approvals;
- manual-mode acceptance independent of provider credentials.

## 11. Implementation status and next steps

| Area | Status |
|---|---|
| Product distinction and scope | Specified in #661/#662 |
| AMG architecture/security baseline | This document; proposal pending review |
| Campaign registry/API/UI | Not implemented / not verified |
| Creative library and approvals | Not implemented / not verified |
| UTM and aggregate attribution | Not implemented / not verified |
| Provider adapter runtime | Not implemented / not verified |
| Budget ledger, caps and kill switch | Not implemented / not verified |
| MAC vault integration | Blocked on verified MAC contract |
| WordPress/public publishing integration | Separate integration work; not connected to AMG |
| OpenAI Ads eligibility | Unconfirmed; #661 gate remains closed |

Next engineering sequence: validate this design against existing AMMB identity/tenant/audit/privacy/MAC contracts; convert domain contracts to schemas and authorization tests; build manual campaign registry first; then aggregate measurement; then mock/read-only adapters; only later consider provider writes.

**No external accounts have been connected, no provider credentials provisioned, no ads published, and no spend authorized by this architecture work.**
