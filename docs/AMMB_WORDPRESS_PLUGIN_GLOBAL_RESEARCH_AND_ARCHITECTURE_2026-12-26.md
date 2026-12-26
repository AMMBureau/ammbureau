# AMMB WordPress Plugin — Global Research, Product Strategy, Architecture and Delivery Plan

**Research date:** 26 December 2026  
**Status:** Research and architecture decision; no plugin implementation or production API integration is claimed.  
**Canonical project:** https://github.com/AMMBureau/ammbureau

## Executive decision

AMMB should build an official WordPress integration plugin, provisionally named **AMMB Connect** (working name; final public slug/name requires trademark and WordPress.org availability review).

The plugin should make WordPress a publishing, acquisition, chapter/community and account-entry channel for AMMB. It must not create a second member database, matchmaking engine, consent authority, moderation authority, payment ledger, secret store or audit system.

**Recommended architecture: a modular, API-first WordPress connector backed by AMMB's authenticated API and hosted member experience.** WordPress owns editorial content, local site users and presentation configuration. AMMB backend owns canonical member identity, profiles, consent, eligibility, discovery, introductions, Wali delegation, verification, safety cases, moderation, entitlements, data-rights workflows, tenant authorization and audit.

This separation matters because current AMMB repository evidence documents a React/Vite preview frontend and selected server policy/model foundations, but not a complete authenticated API/bootstrap or live global discovery service. A plugin that pretends those APIs exist would become a disconnected demo and increase integration risk. Build the plugin contract and test harness now; activate member-facing modules only as authoritative APIs become available.

## 1. Why WordPress is a good ecosystem channel

WordPress can extend AMMB into organizations and communities that already operate WordPress websites: country and chapter sites, partner organizations, community education sites, launch/marketing sites, local events and eventually approved member-facing entry points.

Benefits:
- Reach audiences through existing websites without requiring every chapter to build a separate frontend.
- Give AMMB chapters and approved partners branded, manageable public pages.
- Publish trusted educational content, announcements, events and service information.
- Provide consistent registration and sign-in entry points into the canonical AMMB platform.
- Embed or link to authenticated AMMB workflows without copying sensitive records into WordPress.
- Provide a repeatable, centrally maintained integration surface for multiple WordPress installations.
- Support multilingual and right-to-left presentation as markets and translations are validated.

WordPress is a channel, not the platform's system of record. Its REST API is designed to expose content and application capabilities to plugins and external applications while preserving distinctions between public and authenticated data. See https://developer.wordpress.org/rest-api/.

## 2. Global WordPress and competitor landscape

### 2.1 Platform opportunity

The WordPress plugin ecosystem supports standalone plugins, blocks, shortcodes, admin settings, REST endpoints, multisite deployments and integrations with external SaaS services. A WordPress.org listing can provide distribution, updates, support forums and usage/download visibility. Directory acceptance is conditional: the submitted plugin must be complete, human-readable, useful, GPL-compatible and compliant with directory rules. The Directory is not a place to reserve a name or publish an incomplete placeholder.

### 2.2 Adjacent product benchmark

The following products show that underlying needs are established, but AMMB must differentiate on its specialist service, trust and governance rather than recreate generic social networking.

| Product | Observed market position | Implication for AMMB |
|---|---|---|
| BuddyBoss — https://buddyboss.com/ | WordPress community platform with profiles, groups, forums, activity feeds, messaging, media and notifications | Do not rebuild a generic social network in the connector. Keep sensitive workflows on AMMB. |
| MemberPress / ClubSuite — https://memberpress.com/ | Membership/subscription, content access, courses and directory/community/messaging add-ons | Treat WordPress membership plugins as optional local-site integrations, not as the authority for AMMB membership or eligibility. |
| GeoDirectory — https://wpgeodirectory.com/ | Location-based listings, global location add-on, filters, maps and directory patterns | Geographic business listings are not consent-gated, legally constrained global matchmaking discovery. Do not copy member records into a generic directory. |
| WooCommerce — https://woocommerce.com/ | WordPress commerce ecosystem, with subscription extension APIs | Offer an optional adapter for checkout/order/subscription events only after AMMB billing and webhook contracts are production-ready. |

Competitor pages are vendor descriptions, not independent product-quality evaluations. This research does not claim exhaustive market share, pricing or security comparisons. A later validation round should test leading alternatives hands-on against a fixed feature/security rubric.

### 2.3 AMMB differentiation

AMMB should differentiate through:
- A specialist marriage-introduction service rather than generic networking.
- Consent-first, field-level visibility and member-controlled discoverability.
- Adult eligibility and safeguarding controls enforced by the AMMB server.
- Wali/family delegation with explicit scope, expiry and revocation.
- Verification, safety reporting, moderation, appeals and accountable human review.
- Global discovery across eligible markets with jurisdiction-aware restrictions—not a default home-country-only directory.
- Tenant-isolated chapters and partner governance.
- Transparent data-rights, retention, cross-border transfer and audit controls.
- A consistent hosted AMMB member experience regardless of WordPress theme or host.

## 3. Product scope and modular capability map

The plugin should ship as one coherent product with independently configurable modules. Modules must be disabled by default where they could expose personal data or invoke an unready backend capability.

### A — Core connection and health
- Admin setup wizard and connection status.
- AMMB environment selector limited to approved HTTPS endpoints (production, staging, local development only when explicitly enabled).
- OAuth authorization/connection flow and tenant/site binding.
- Capability discovery from the server; do not infer server capability from plugin version.
- Connection test, API compatibility and actionable error messages.
- Disconnect, revoke, rotate/re-authorize and erase local credentials/mappings.
- Multisite-aware configuration with explicit per-site versus network-wide settings.

### B — Public content and marketing
- Gutenberg blocks and shortcodes for approved public AMMB information.
- Public service descriptions, FAQs, launch notices, chapter pages, contact/interest forms and calls to action.
- Remote content only where explicitly configured and safe to cache.
- Accessible responsive presentation, theme-friendly CSS and no forced branding on public pages.
- Content labels must accurately state that matchmaking/member workflows are in development until the relevant service is live.

### C — Registration and account entry
- Registration and sign-in calls to action that hand off to AMMB-hosted or AMMB-authorized flows.
- OAuth 2.0 / OpenID Connect Authorization Code flow with PKCE where supported by AMMB identity.
- State, nonce, redirect URI and issuer/audience validation; exact redirect allowlists.
- Account linking only after verified authentication and explicit user intent.
- No silent account creation, email-based account takeover, password synchronization or local password mirroring.
- WordPress roles are not AMMB roles and must never grant AMMB privileges.

### D — Member portal launcher
- Authenticated portal entry, profile completion status and safe account navigation.
- Prefer redirect or securely embedded hosted AMMB experience over duplicating private screens in WordPress.
- Avoid exposing profile fields in WordPress post metadata, custom post types, search indexes, page source, REST endpoints or caches.
- Private portal pages must be non-cacheable and protected against cross-user response leakage.

### E — Global discovery entry point (future capability)
- Provide a search block/portal launcher only when AMMB's authenticated global-search API is ready.
- Global by default across eligible AMMB markets; geographic filters are explicit refinements, not silent home-country restrictions.
- Never index or rank a profile before server-authoritative consent, adult eligibility, visibility, block, tenant and jurisdiction checks.
- Do not use WordPress search, WP_Query, local user tables or third-party directory plugins as the authoritative profile search engine.
- Do not expose private/sensitive attributes in filters, snippets, facets, analytics or SEO metadata.
- No AI/semantic reranking before the authoritative eligibility/authorization pre-filter.

### F — Chapter and partner integration
- Chapter landing pages, public event information, approved contact routes and chapter-specific public content.
- Tenant/site association is established by an AMMB administrator through an authenticated server flow.
- Chapter staff permissions are checked by AMMB on every privileged operation.
- A WordPress multisite network is not automatically an AMMB tenant hierarchy; explicit mapping and isolation are required.

### G — Events and community notices
- Public chapter events and approved notices fetched from AMMB APIs.
- Optional local event display/cache with explicit TTL and invalidation.
- RSVP or member registration actions redirect to authenticated AMMB flows.
- Do not store sensitive attendee lists in WordPress unless a separately approved data contract and retention plan exists.

### H — Verification, safety, moderation and appeals (future, tightly restricted)
- Link to hosted secure workflows only.
- No identity-document upload or storage in WordPress Media Library.
- No moderation decisions made from WordPress roles or plugin UI unless an AMMB-authorized service explicitly permits that role and logs the decision.
- Do not expose case evidence, reporter identity, appeal details or safety signals to general WordPress administrators.
- WordPress admin access is not equivalent to AMMB privacy-officer, safety-officer or moderator authorization.

### I — Billing and commerce (optional adapter)
- Optional WooCommerce integration for checkout initiation or verified order/subscription events.
- AMMB remains authoritative for plans, invoices, payment state, refunds, entitlements and access decisions.
- Verify webhook signatures, timestamps, replay/idempotency keys and event ownership on the AMMB server.
- Never trust a browser redirect or WordPress order status as proof of payment.
- Never store card data or payment credentials in the plugin.
- No dependency on WooCommerce for core plugin operation.

### J — Notifications and agent integration (future)
- Display only notifications the authenticated AMMB API authorizes for the current member.
- Use explicit opt-in for WordPress-originated notification channels.
- The plugin must not embed agent secrets, execute arbitrary AI-generated PHP/JS, expose MCP tools, or grant an agent WordPress administrator privileges.
- Agent actions remain governed by AMMB's external authorization decision point, per-tool scopes, quotas, human approvals and audit trail.
- Telegram and other channel credentials remain in MAC's secure vault, never in WordPress settings.

### K — Privacy, consent and data rights
- Disclose what data is sent to AMMB, why, where it is processed, retention and relevant subprocessors.
- Explicit opt-in before optional telemetry or nonessential external calls.
- Integrate with WordPress privacy policy guidance and personal-data exporter/eraser hooks for data the plugin actually stores.
- A WordPress erasure callback must not bypass AMMB legal holds, independent review or canonical erasure orchestration.
- Provide a member handoff to AMMB's canonical export/correction/erasure process.
- Remove local mappings and tokens on disconnect/uninstall according to documented retention and confirmation rules.
- No analytics, tracking pixels, third-party fonts/scripts or external assets without clear disclosure and consent where required.

## 4. Architecture decision

### 4.1 Trust boundaries

**WordPress site**
- Owns editorial content, theme rendering, local site accounts and non-sensitive integration configuration.
- Stores only opaque AMMB subject references, minimal mapping metadata, short-lived state/nonce data and credentials in the safest available server-side form.
- Must assume its database and administrators may be less trusted than AMMB's protected backend.
- Must not become the source of truth for AMMB roles, consent, age verification, blocks, profile visibility, safety cases or entitlement.

**AMMB platform**
- Owns identity, authentication, member records, tenant resolution, policy decisions, consent, eligibility, global search, matching, introductions, Wali delegation, verification, safety, moderation, billing, entitlements, audit, data rights and agent execution.
- Enforces authorization on every API request. A WordPress capability check is necessary for local admin UX but never sufficient for AMMB authorization.
- Issues narrowly scoped, audience-bound, short-lived tokens and supports revocation, key rotation and site disconnection.
- Returns only minimum fields required for the specific authorized UI.

**MAC**
- Owns AMMB service secrets, signing keys, provider credentials and environment provisioning.
- WordPress site secrets must not be copied into Git, issues, logs, support exports or chat.
- Prefer OAuth authorization with revocable site grants over manually pasting a long-lived API key into a WordPress option.

### 4.2 Connection protocol

Preferred target:
1. Site administrator initiates Connect to AMMB.
2. Plugin creates cryptographically random state and PKCE verifier/challenge, binds the flow to the initiating WP user and exact site URL, and stores the short-lived transaction server-side.
3. Browser is redirected to a fixed AMMB authorization endpoint over HTTPS.
4. AMMB authenticates the administrator and authorizes the site/tenant relationship.
5. AMMB redirects only to the exact registered callback with one-time authorization code and state.
6. Plugin validates state, exchanges code server-to-server, validates issuer/audience/scope/expiry and stores only minimum revocable grant material.
7. Plugin fetches server capability metadata and shows only supported modules.
8. Admin can disconnect; AMMB revokes the grant and invalidates outstanding sessions.

If AMMB identity does not yet support OIDC/OAuth authorization code with PKCE, implement that capability on the AMMB identity service first. Do not substitute a permanent bearer token pasted into a WordPress option as the long-term design.

### 4.3 API and transport
- Versioned, documented HTTPS JSON API under an AMMB-owned hostname.
- Explicit request/response schemas and API compatibility negotiation.
- Server-to-server requests use WordPress HTTP API with strict fixed host allowlists, TLS verification, bounded timeouts, response-size limits, content-type checks and safe error handling.
- Use wp_safe_remote_request() for arbitrary URLs; ideally the plugin never accepts arbitrary API URLs at all.
- No user-controlled URL fetches, open redirects, arbitrary callback URLs or arbitrary header injection.
- Idempotency keys for mutating operations; correlation IDs without personal data.
- Rate limits, pagination, bounded query complexity and abuse monitoring.
- Query and response logs must redact tokens and personal data.
- Use ETags/cache validators only for public, non-sensitive data; private responses are not shared-cacheable.

### 4.4 WordPress extension surface
- Gutenberg blocks for public content and portal entry points.
- Shortcodes as a compatibility fallback, not the primary product UI.
- WordPress REST routes only for plugin-local operations; register explicit permission callbacks and schema validation.
- Admin settings use capabilities and nonces; nonces protect against CSRF but are not authentication or authorization.
- All output escaped contextually; inputs sanitized and validated; database queries use prepared statements.
- Use WordPress core libraries and APIs; avoid shipping a duplicate framework or unnecessary third-party dependencies.
- Namespaced PHP classes and unique function, option, route and hook prefixes to avoid collisions.
- No arbitrary code execution, remote executable code, plugin/theme modification or auto-installation of other plugins.

### 4.5 Multisite and tenant isolation
- Support single-site first, then test WordPress multisite deliberately.
- Define whether connection grants are per-site or network-wide; default to per-site isolation.
- Network administrators may manage plugin installation but must not automatically gain access to AMMB member data or chapter operations.
- Site ID and AMMB tenant ID are bound server-side; never trust a request-supplied tenant ID.
- No cross-site shared tokens unless AMMB explicitly provisions a network-level grant with scoped site claims.
- Uninstall and site deletion must revoke or queue revocation of corresponding site grants.

## 5. Security threat model and mandatory controls

| Threat | Required control |
|---|---|
| CSRF on admin actions | WordPress nonce plus capability check; nonce is not authorization |
| Privilege escalation | current_user_can() for local actions and AMMB server-side authorization for all AMMB operations |
| XSS | Validate/sanitize input; contextual escaping on every output; strict rendering of remote content |
| SQL injection | $wpdb->prepare() and no interpolated SQL |
| SSRF | Fixed AMMB host allowlist; safe HTTP API; reject private/link-local/loopback targets and redirects |
| OAuth mix-up/code injection | Exact issuer, redirect URI, state, PKCE, nonce, one-time code and audience validation |
| Token theft | Short-lived/revocable scoped grants, minimal storage, no browser exposure, redaction, rotation and disconnect |
| Replay/webhook forgery | Server-side signature validation, timestamp tolerance, idempotency and replay store |
| Cache leakage | Private/no-store responses, user-bound cache keys, no shared CDN caching of authenticated content |
| Tenant confusion | Tenant derived from authenticated grant and server state, never from client-provided IDs |
| Data overexposure | API field allowlists, least data, no local profile mirroring, no private fields in HTML/SEO/indexes |
| Plugin/theme conflict | Namespaces, minimal global CSS/JS, compatibility matrix and isolated hooks |
| Supply-chain compromise | Minimal pinned dependencies, SBOM, license review, reproducible build, dependency scanning and signed release provenance |
| Malicious site administrator | Assume WP admins can read WP database; keep high-sensitivity data and authority on AMMB |
| Uninstall/data residue | Explicit uninstall policy, revoke grants, remove local data safely and preserve required audit/legal records centrally |
| Abuse and enumeration | Server-side rate limits, privacy-preserving search, generic errors, anti-enumeration and abuse monitoring |

Security release gates:
- WordPress Plugin Check and WordPress coding standards.
- Static analysis and dependency/license scanning.
- PHP unit/integration tests across supported PHP/WordPress versions.
- WordPress REST permission and nonce negative tests.
- OAuth adversarial tests (state mismatch, expired/reused code, issuer/audience mismatch, redirect tampering).
- SSRF, XSS, SQLi, CSRF, IDOR, tenant confusion, cache leakage and replay tests.
- Accessibility checks and keyboard/screen-reader manual acceptance.
- A third-party security review before public launch.
- A vulnerability disclosure and patch/incident process.

## 6. Privacy, safeguarding and legal implications

AMMB is a sensitive relationship/marriage service. Member identity, relationship preferences, family/Wali information, verification evidence, safety reports and communications require stronger controls than a typical public directory.

The plugin must:
- Keep sensitive profile fields and all identity/verification evidence out of WordPress by default.
- Collect only data necessary for a specific local WordPress function.
- Use clear, granular consent and explain the AMMB service, data categories, purpose, destinations, retention and rights.
- Avoid pre-checked consent, bundled consent or making optional analytics a condition of core plugin use.
- Respect member visibility revocation and account deletion promptly through server-side enforcement.
- Never cache or index private member content in WordPress, search engines, page builders, SEO plugins or analytics systems.
- Provide privacy notices for both WordPress site operator and AMMB controller/processor roles, as determined by the actual relationship.
- Maintain data processing agreements, subprocessors, international transfer assessment and security measures where applicable.
- Perform country-specific legal review before enabling registration, discovery, messaging or member data in a jurisdiction.
- Evaluate UK Online Safety Act applicability for actual user-to-user content, messaging and media features before UK launch.
- Treat WordPress privacy exporter/eraser hooks as integration points, not proof of legal compliance or a substitute for AMMB's independent data-rights process.

No global legal clearance is established by this research. Jurisdiction and controller/processor roles must be assessed per deployment, chapter and feature.

## 7. Accessibility, localization and global readiness

- Target WCAG 2.2 AA for plugin-authored UI, with manual testing; do not claim compliance solely from automated checks.
- Use semantic HTML, keyboard-operable controls, visible focus, meaningful labels, error summaries, reduced-motion support and accessible status announcements.
- Use WordPress gettext APIs and a text domain matching the eventual plugin slug.
- Design for RTL layouts and Unicode, including Arabic and African language content.
- Do not assume country equals language, legal jurisdiction, residency or eligibility.
- Separate UI locale, member language preference, residence, service market and data-region routing.
- Use locale-aware formatting and avoid hardcoded dates, phone formats or country defaults.
- Translation quality and safeguarding language require human review.

## 8. Hosting, compatibility and operational support

WordPress runs across shared hosting, managed WordPress, self-hosted VPS/cloud, multisite and enterprise platforms. The plugin should be dependency-light and avoid assuming filesystem write access, Apache .htaccess, a specific cache, a specific page builder or a specific hosting vendor.

Compatibility policy:
- Define and test a minimum WordPress core and PHP version before release; do not claim a version that CI has not tested.
- Test current stable WordPress, supported PHP versions and common database configurations.
- Test common caching/security plugins, multisite, reverse proxies, CDN/page caching and common themes.
- Support standard WordPress HTTP API and REST infrastructure.
- Handle disabled loopback requests, restrictive outbound firewalls, TLS failures and API outages gracefully.
- Avoid relying on WP-Cron for time-critical security, payment, notification or consent-revocation work. WP-Cron is page-load triggered; critical work belongs in AMMB's durable server-side workers/queue or a properly configured system scheduler.
- Provide diagnostics that reveal configuration and connectivity without printing secrets or personal data.

## 9. Distribution, licensing and release model

### Stage 1 — private alpha
- Source lives in AMMB GitHub repository under a dedicated plugin directory.
- Distribute signed/versioned ZIP builds to controlled test sites.
- Test against AMMB staging only and synthetic data.
- No production credentials, public member data or public marketplace listing.

### Stage 2 — public release candidate
- Complete plugin, documentation, support process, privacy disclosures, license review and security checks.
- Evaluate WordPress.org directory submission. Directory distribution requires a complete plugin ready for review, GPL-compatible licensing, human-readable code and compliance with detailed guidelines.
- Confirm plugin name/slug/trademark availability before public submission.
- Keep source repository and build tooling publicly accessible if distributed through WordPress.org.
- Maintain stable tags and matching version metadata; do not use trunk as stable tag.
- Plugin directory deployment uses SVN after review/approval; GitHub remains the engineering source of truth.

### Licensing
- Recommended plugin license: GPLv2 or later, subject to legal review of AMMB-owned assets, trademarks and dependencies.
- Review every bundled library, font, image, icon and asset license.
- Do not bundle proprietary AMMB backend source into the plugin.
- SaaS connection is acceptable only when it provides genuine substantive functionality and is transparently documented; do not create an artificial service solely to validate a license key.
- Do not impose artificial feature restrictions on code included in the WordPress.org plugin.
- No forced powered-by link, tracking, advertising or external asset loading.

## 10. Integration map across the AMMB ecosystem

| AMMB subsystem | WordPress role | Dependency / boundary |
|---|---|---|
| Public website and marketing | Blocks, shortcodes, chapter pages, FAQs, announcements | Can start before member API exists |
| Identity and authentication | OAuth/OIDC handoff and account linking | Requires authenticated AMMB identity service |
| Member profile | Hosted portal launcher | Requires profile API and authorization |
| Global search | Authorized search UI/launcher | Blocked on global search gateway, indexer and query-time eligibility |
| Matching and introductions | Deep links into AMMB | Never implement matching logic in WP |
| Wali/family | Hosted consent/delegation flow | Requires scoped authorization and audit |
| Verification | Secure hosted flow | No document upload to WP |
| Safety/moderation/appeals | Restricted case workflow launcher | Requires server-side staff authorization |
| Messaging/media | Hosted messaging/media UI | No private messages/media stored in WP |
| Chapters/events | Public content and approved event display | Requires chapter/event API and tenant mapping |
| Billing/entitlements | Optional WooCommerce adapter | AMMB remains entitlement authority |
| Privacy/data rights | Link to canonical request flow; export/erase local mappings | Must preserve legal holds and AMMB review |
| MAC | No secrets in plugin; server-side app registration and revocation | MAC vault/provisioning and OAuth client lifecycle |
| MAD | Synthetic demo mode only | Never mix demo records with production; use server-managed test tenant |
| AI agent/Telegram | Safe links and approved status display only | No embedded credentials or unscoped agent actions |
| Audit/outbox | Correlation references and server-side event handoff | AMMB server writes authoritative audit atomically |
| Accessibility/localization | WordPress UI layer and translation files | WCAG 2.2 AA and RTL testing |

## 11. Proposed repository structure

The first implementation should be isolated under integrations/wordpress/ammb-connect/ (subject to checking existing paths before creation):

- ammb-connect.php — plugin bootstrap and metadata
- readme.txt — WordPress.org readme
- uninstall.php — explicit cleanup/revocation policy
- src/Plugin.php
- src/Admin/
- src/Auth/
- src/Api/
- src/Blocks/
- src/Shortcodes/
- src/Privacy/
- src/Support/
- assets/
- languages/
- tests/unit/
- tests/integration/
- tests/security/
- phpunit.xml.dist
- phpcs.xml.dist
- README.md

Avoid a plugin framework or unnecessary dependency bundle. Keep the public PHP surface small, namespaced and independently testable. The plugin package must not require modifications to WordPress core, the theme or unrelated plugins.

## 12. Delivery roadmap and dependency gates

### WP0 — research and contract (now)
- Record this architecture and risk model.
- Inventory current AMMB API/auth/server readiness.
- Define API capability manifest, connection state, tenant/site binding and error contract.
- Confirm product name, slug, brand/trademark and license review.
- Create dedicated integration issue/workstream and acceptance checklist.

### WP1 — plugin shell and local-only settings
- Create plugin bootstrap, namespaced structure, readme, uninstall policy and admin settings.
- Implement no-op/health diagnostics that do not send data until configured.
- Add blocks/shortcodes for public static content and external AMMB links.
- Add PHP lint, PHPCS, Plugin Check and PHPUnit pipeline.
- No member login, profile, search or data mutation yet.

### WP2 — authenticated connection
- Implement OAuth/OIDC authorization code + PKCE, server callback, state handling and grant revocation.
- Requires AMMB identity endpoints and app registration lifecycle in MAC.
- Add connection status, capabilities and compatibility checks.
- No production connection until staging integration tests pass.

### WP3 — public chapter/event/content APIs
- Add allowlisted public content and event blocks.
- Add caching only for public content with TTL/invalidation.
- Verify site/tenant association and content publication permissions.

### WP4 — member portal
- Add authenticated portal handoff and safe account linking.
- Add member-specific no-store rendering and session revocation.
- No local profile mirror.

### WP5 — global discovery
- Wait for authenticated global search endpoint, indexer, regional routing, query-time eligibility/consent/visibility/block enforcement, deletion/revocation propagation and ranking evaluation.
- Plugin UI consumes the API; it does not duplicate discovery logic.

### WP6 — chapter operations and optional commerce
- Add chapter staff workflows only after authorization APIs are live.
- Add WooCommerce adapter only after billing webhooks, idempotency, entitlement reconciliation and refunds are tested.

### WP7 — advanced safety, privacy and agent links
- Integrate secure hosted workflows for verification, moderation, appeals and data rights.
- Add only narrowly scoped agent capabilities and audit visibility.
- Run independent security/privacy review and country launch reviews.

No public launch until the plugin is complete and independently tested; no member-facing live module until its AMMB backend API is operational and authenticated; no production launch until whole-platform production gates pass. WordPress.org submission is a separate review/distribution gate, not evidence of AMMB production readiness.

## 13. Acceptance criteria

- Plugin installs, activates, deactivates and uninstalls cleanly without modifying WordPress core or deleting unrelated data.
- No external call or telemetry before explicit configuration/consent as applicable.
- OAuth flow resists state/redirect/replay/code injection and supports revocation.
- Every AMMB operation is authorized server-side against the authenticated actor, site grant, tenant and action.
- No private member data appears in WordPress database content, public HTML, REST output, search, SEO metadata, shared cache or logs except explicitly approved minimal mapping fields.
- Search results, facets, snippets and ranking are already filtered by AMMB eligibility, consent, visibility, blocks and jurisdiction policy.
- Privacy export/erasure accurately covers plugin-local data and hands canonical AMMB data to AMMB's rights workflow.
- Works across tested WordPress/PHP versions, single-site and supported multisite modes.
- WCAG 2.2 AA manual acceptance for plugin UI, translation-ready strings and RTL support.
- Automated security, static analysis, dependency/license, integration and upgrade tests pass.
- A tested rollback and vulnerability response process exists.
- No claim that an unimplemented AMMB feature is live.

## 14. Current AMMB readiness assessment

Based on repository evidence reviewed for this research:
- Existing frontend is a React/Vite workspace with preview navigation and browser-local discovery preferences; it is not a live authenticated member portal.
- Existing discovery specification defines global search but explicitly records the global indexer, authenticated query gateway, query-time eligibility enforcement, regional routing, ranking evaluation, alert worker and live UI integration as not yet implemented.
- Existing backend includes selected policy/model/lifecycle foundations, but the root package manifest and integrated backend bootstrap/API composition were not evidenced by the fetched repository files.
- MAC deployment/secret-vault/provider contracts remain incomplete; no OAuth client registration and revocation service is established by this review.
- WordPress-specific plugin directory, plugin source, test suite and release workflow were not found in the repository search performed for this research.

Therefore:
- **WordPress plugin feasibility:** YES.
- **Research and architecture:** documented in this file.
- **Plugin source implementation:** not yet started.
- **Authenticated AMMB connection:** blocked on identity/API/MAC prerequisites.
- **Live member portal/search/transactions:** not ready; must not be simulated as operational.
- **Production readiness:** NO-GO, consistent with the whole AMMB platform gate.

## 15. Open research questions for later evidence gathering

These are investigation tasks, not blockers requiring the user to repeat the request:
1. Confirm the WordPress.org plugin slug and AMMB trademark ownership/registration strategy.
2. Define supported WordPress/PHP minimum versions from an actual CI compatibility matrix.
3. Determine whether the initial release should target chapter operators, AMMB marketing sites, partner organizations or all three.
4. Decide whether OAuth/OIDC should be shared with the main AMMB web app and how MAC provisions/revokes WordPress client registrations.
5. Map controller/processor roles and transfer safeguards for each deployment model and country.
6. Validate multisite/network-admin behavior and the threat posed by WordPress database administrators.
7. Benchmark BuddyBoss, MemberPress/ClubSuite and GeoDirectory in a controlled hands-on evaluation.
8. Confirm the public plugin's GPL-compatible assets and support/vulnerability disclosure processes.

## 16. Official and market research sources

### WordPress developer and directory sources
- Plugin guidelines: https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/
- Directory overview and requirements: https://developer.wordpress.org/plugins/wordpress-org/
- Submission and maintenance: https://developer.wordpress.org/plugins/wordpress-org/planning-submitting-and-maintaining-plugins/
- Plugin developer FAQ: https://developer.wordpress.org/plugins/wordpress-org/plugin-developer-faq/
- Plugin security common issues: https://developer.wordpress.org/plugins/wordpress-org/common-issues/
- Plugin Check helper: https://developer.wordpress.org/plugins/developer-tools/helper-plugins/
- Plugin readme and stable tag: https://developer.wordpress.org/plugins/wordpress-org/how-your-readme-txt-works/
- REST API: https://developer.wordpress.org/rest-api/
- REST authentication: https://developer.wordpress.org/rest-api/using-the-rest-api/authentication/
- Nonces: https://developer.wordpress.org/apis/security/nonces/
- REST route registration: https://developer.wordpress.org/reference/functions/register_rest_route/
- Safe HTTP request / SSRF protection: https://developer.wordpress.org/reference/functions/wp_safe_remote_request/
- Privacy handbook: https://developer.wordpress.org/plugins/privacy/
- Personal data exporter: https://developer.wordpress.org/plugins/privacy/adding-the-personal-data-exporter/
- Personal data eraser: https://developer.wordpress.org/plugins/privacy/adding-the-personal-data-eraser/
- Privacy hooks and capabilities: https://developer.wordpress.org/plugins/privacy/privacy-related-options-hooks-and-capabilities/
- Internationalization: https://developer.wordpress.org/plugins/internationalization/how-to-internationalize-your-plugin/
- WP-Cron limitations: https://developer.wordpress.org/plugins/cron/
- System scheduler integration: https://developer.wordpress.org/plugins/cron/hooking-wp-cron-into-the-system-task-scheduler/
- WordPress multisite (VIP reference): https://docs.wpvip.com/wordpress-on-vip/multisites/

### Market product sources
- BuddyBoss: https://buddyboss.com/ and https://buddyboss.com/features/
- MemberPress: https://memberpress.com/ and https://memberpress.com/docs/building-directories-and-communities-with-memberpress/
- GeoDirectory: https://wpgeodirectory.com/ and https://wordpress.org/plugins/geodirectory/
- WooCommerce Subscriptions developer documentation: https://woocommerce.com/document/subscriptions/develop/

## Final recommendation

Proceed with AMMB Connect as a separate, API-first integration workstream. Begin with a complete WordPress plugin shell, public content blocks, robust settings/diagnostics and a test pipeline; develop OAuth/MAC and API prerequisites in parallel. Do not build a local WordPress matchmaking directory or store sensitive member data. Connect profile, search, messaging, moderation and payments only when the corresponding AMMB services pass their own security and operational gates.

**Decision: APPROVE RESEARCH-LED DEVELOPMENT; DO NOT CLAIM A LIVE PLUGIN OR PRODUCTION INTEGRATION YET.**


---

## Round654 — Global WordPress ecosystem research refresh and implementation reconciliation — 26 December 2026

**Purpose:** Add current primary-source WordPress platform, security, distribution, privacy, authentication and adjacent-market evidence; reconcile this research against the actual merged AMMB Connect source after PRs #648, #649, #651 and #653. This addendum supersedes any earlier statement in this document that plugin source has not yet started.

### 1. Updated executive finding

The original architecture decision remains valid: build AMMB Connect as a modular, API-first WordPress connector; keep AMMB's authenticated backend as the sole authority for member identity, consent, eligibility, matching, introductions, Wali delegation, verification, safety, moderation, billing, entitlements and audit.

The WordPress platform has a strong fit for AMMB's publishing, chapter-site, community-education, acquisition and member-entry channels. It is not a suitable replacement for the canonical AMMB platform. WordPress plugin directory approval is a distribution review, not a security certification or proof that AMMB services are operational.

### 2. Updated market and competitor investigation

Adjacent WordPress products establish that community and membership building blocks are widely available:
- **BuddyPress** supplies profiles, member directories, connections, groups, private messages, activity and notifications.
- **Ultimate Member** supplies registration, login, profiles, directories, roles, membership and content restrictions.
- **PeepSo** offers community profiles, groups and real-time messaging, with optional extensions.
- **Rencontre** and **Polanger Dating System** demonstrate dedicated dating/matchmaking plugin alternatives, including profile/search/messaging functionality.
- **WooCommerce** provides commerce and REST/webhook infrastructure; it should be an optional adapter, not AMMB's entitlement authority.
- **Polylang** illustrates WordPress-native multilingual content and RTL support.

Implications:
1. Do not spend AMMB engineering effort rebuilding generic WordPress profiles, groups, feeds, generic chat or membership tiers.
2. Differentiate through AMMB's specialist marriage-introduction operating model, consent-led visibility, adult eligibility, Wali/family delegation, verification, safeguarding, moderation/appeals, tenant governance and jurisdiction-aware global discovery.
3. Do not install or depend on any of these products for core AMMB operation. Evaluate optional integrations only against a documented support/security matrix, licensing, data-flow review, compatibility and exit plan.
4. Do not copy their user/profile data into AMMB or copy AMMB sensitive records into WordPress. Integration means authorized API orchestration, not database federation.
5. This is a product-capability scan, not a hands-on penetration test, pricing study, market-share ranking or independent quality endorsement.

### 3. WordPress distribution and licensing requirements

WordPress.org's detailed plugin guidelines require GPL or GPL-compatible licensing, human-readable source, a complete stable plugin at submission, compliance with third-party API terms and transparent disclosure of external services. SaaS integrations are permitted, but the service must provide genuine functionality and be clearly documented; a plugin that is only a thin storefront/front-end for an external system is not an acceptable product proposition. External tracking requires explicit consent/authorization and documentation. Plugins must not silently inject unrelated external assets, arbitrary executable code or unapproved public-site credits.

AMMB consequence:
- A local-only information card is an acceptable development shell, not the finished product value proposition for directory submission.
- The complete product must provide meaningful WordPress-native capability (for example, accessible blocks, chapter/event publishing, authorized content synchronization and secure identity/member handoff) while the external AMMB service provides the real member functionality.
- Before submission: confirm final plugin slug/name and trademark rights; audit bundled assets/dependencies/licenses; provide complete readme, support/security contact and privacy disclosures; run Plugin Check and manual-review preparation. Never claim WordPress.org approval until granted.
- Keep GPL-compatible licensing aligned across source headers, readme, bundled code and media. Current plugin metadata declares GPL-2.0-or-later; verify every future dependency and asset independently.

### 4. Authentication decision — normative refinement

WordPress REST cookie authentication and wp_rest nonces are for requests made in the context of a logged-in WordPress user. Nonces mitigate CSRF; they are not user authentication, proof of AMMB identity or authorization to perform an AMMB operation. WordPress Application Passwords are per-user, revocable credentials for authenticating programmatic access to WordPress; they are not the mechanism for authenticating AMMB members to AMMB.

The AMMB connection must use a dedicated AMMB authorization server and a registered OAuth 2.0 / OpenID Connect client. The target flow remains Authorization Code with transaction-specific PKCE, exact registered redirect URI matching, state/nonce binding, issuer/audience/signature/expiry validation, one-time code redemption, narrow scopes, short access-token lifetime, refresh-token rotation/reuse detection where refresh tokens are used, revocation and disconnect. A server-side WordPress plugin is a confidential client, but PKCE is still recommended by RFC 9700. No implicit flow, password grant, tokens in URLs, shared static integration key or email-only account linking.

A WordPress site administrator/database operator can inspect local plugin state. The AMMB grant must therefore be least-privilege, site-bound, tenant-bound, audience-bound and revocable; do not assume a secret stored in wp_options is protected from the site owner. Avoid any grant capable of bulk profile export, cross-tenant access, verification evidence retrieval, safety-case access or unrestricted agent execution. MAC should manage AMMB client registration, secret/signing-key lifecycle and revocation; each WordPress site receives its own grant and scopes.

### 5. WordPress API, transport and server-side security findings

- REST endpoints must define a permission_callback; validate request schemas and argument domains before processing. Use capability checks for local WordPress administration and repeat all AMMB authorization server-side.
- Apply contextual output escaping; validate/reject untrusted inputs; use WordPress APIs and prepared SQL. Do not trust remote API content, database values, block attributes or site administrators as AMMB authorities.
- Use fixed AMMB endpoint hosts and a fixed path/operation allowlist. Do not accept arbitrary API base URLs from ordinary users. wp_safe_remote_request() validates URL and redirects against SSRF, but a fixed allowlist is still preferable for this connector.
- Bound request timeout, response bytes, pagination, retries and query complexity. Validate TLS, status code, JSON content type and response schema. Redact bearer tokens, authorization codes, profile fields, email addresses and personal data from logs.
- Private member responses must use no-store/no-cache policy and must not enter page caches, CDN shared caches, WordPress search, SEO metadata, HTML source, REST discovery or public feeds.
- Public content may be cached only with bounded TTL, explicit classification, invalidation and safe stale behavior. Never cache personalized data across users.
- Every mutation needs idempotency, correlation and authoritative AMMB audit. The plugin cannot assert payment success based on a browser redirect or local WordPress order state.
- WordPress scheduled tasks are page-load-triggered by default and may be delayed. Do not use WP-Cron as the sole engine for time-critical identity, safety, moderation, payment, webhook or erasure work. AMMB durable workers own critical jobs; the plugin may only refresh non-critical public caches or display job status.

### 6. Privacy, multisite, localization and operations

**Privacy:** WordPress provides personal-data exporter and eraser extension hooks. Register these only for personal data the plugin actually stores. A plugin eraser must not independently delete canonical AMMB records or bypass AMMB legal holds, review, retention, backup propagation and erasure evidence. It must hand off a verified subject request to the AMMB data-rights service and delete only its own local mappings/cache after the AMMB workflow authorizes it. Disclose all external services, processing purposes, destinations and privacy links.

**Multisite:** Network options are distinct from per-site options. Default AMMB connection grants and tenant/site mappings to per-site scope. A network administrator's WordPress capability must not grant AMMB member, chapter or safety permissions. If network-level provisioning is ever supported, it must create individually scoped site claims and explicit revocation on site deletion/uninstall. A WordPress network is not automatically an AMMB tenant tree.

**Localization and accessibility:** Use the plugin slug as the text domain; translate all user-visible strings; test locale switching, plural forms, keyboard operation, screen-reader announcements, focus management, reduced motion, color contrast, RTL and translated dynamic content. The plugin target remains WCAG 2.2 AA at the product level, with manual testing in addition to automated checks.

**Compatibility:** WordPress 7.0 documentation states PHP 7.4 is the minimum supported version while PHP 8.3 is recommended; WordPress hosting recommendations also specify HTTPS, PHP 8.3+, MariaDB 10.11+ or MySQL 8.4+. The plugin metadata currently declares WordPress 6.0 and PHP 7.4, but current CI only runs PHP 8.2 and does not boot real WordPress. Do not claim compatibility from metadata alone. Establish a tested WordPress/PHP matrix (including minimum declared versions and current supported versions), run actual WordPress integration tests, and revisit minimums before public release.

**Quality assurance:** Plugin Check runs static and runtime checks and is a useful directory-preparation gate, not a guarantee of acceptance. Add WordPress Coding Standards/PHPCS, PHP compatibility matrix, WordPress core integration tests, REST permission tests, multisite tests, accessibility checks, dependency/license/SBOM review, upgrade/deactivation/uninstall tests and manual security review. A passing syntax-only CI is not sufficient.

### 7. Current implementation evidence after PRs #648–#653

The repository now contains an initial implementation, contrary to the earlier pre-WP1 readiness snapshot:
- **PR #648** created the local-only plugin shell under integrations/wordpress/ammb-connect/: plugin bootstrap, settings page, strict exact HTTPS host allowlist, URL revalidation, public shortcode and uninstall limited to its own local option. It makes no external API calls and stores no member data.
- **PR #649** added a dynamic Gutenberg portal block with editable public heading/message/link label.
- **PR #651** corrected the smoke test so it explicitly invokes block registration, asserts the callable render callback and validates block metadata.
- **PR #653** expanded the smoke harness to execute the real block render callback, verify hostile content is escaped, verify an exact allowlisted HTTPS portal URL renders, and verify a non-allowlisted host is omitted.
- The dedicated WordPress workflow currently runs PHP lint on PHP 8.2, JavaScript syntax validation, block JSON parsing and the PHP bootstrap/render smoke test. Exact-head and post-merge runs passed for the cited PRs.
- The plugin remains version 0.1.0, local-only and not submitted to WordPress.org.

**Not implemented:** OAuth/OIDC, API transport/client, remote capability discovery, authenticated member portal, member registration, global search, profiles, messaging, verification, moderation, safety, privacy export/eraser integration, chapter/event APIs, WooCommerce adapter, webhook processing, telemetry, multisite provisioning, and production deployment.

**Important:** The current plugin is not yet a production integration. The README, readme.txt and this document must continue to label it as a local-only alpha. No approved AMMB portal hostname is hardcoded; the allowlist is intentionally empty until an AMMB-controlled endpoint is confirmed.

### 8. Revised delivery order and cross-workstream dependencies

1. **WP1.1 — Release-quality plugin foundation:** add PHP/WordPress compatibility matrix, WordPress Coding Standards/PHPCS, Plugin Check, real WordPress integration tests, activation/deactivation/uninstall and upgrade tests, translation/accessibility checks and packaged ZIP reproducibility.
2. **AMMB identity/API/MAC in parallel:** define and implement OAuth/OIDC issuer/client registration, PKCE callback/token/revocation contracts, per-site grants, capability manifest, API versioning, rate limits and MAC-owned client credential lifecycle.
3. **WP2 — Staging connection:** connect only to a disposable staging AMMB identity/API; test state/PKCE/issuer/audience/redirect/replay/revocation and site/tenant binding; use synthetic accounts and no production data.
4. **WP3 — Public chapter/event content:** implement read-only public APIs, cache classification, TTL/invalidation and chapter publication authorization.
5. **WP4 — Hosted member entry:** redirect/hosted portal handoff, account linking and no-store privacy tests; no WordPress profile mirroring.
6. **WP5 — Global discovery entry:** blocked until AMMB's authenticated global-search gateway, profile indexer, jurisdiction router, consent/eligibility/visibility/block pre-filters, deletion propagation and ranking tests are production-ready.
7. **WP6 — Chapter operations and commerce:** chapter staff actions only after AMMB server authorization; WooCommerce only as optional adapter after provider-signed webhook verification, idempotency, refunds and entitlement reconciliation.
8. **WP7 — Safety, privacy and agent handoffs:** hosted workflows only, narrow scopes and human oversight; no sensitive case/evidence duplication in WordPress.
9. **Public distribution:** complete feature, GPL/brand/legal review, security/privacy review, Plugin Check, compatibility and support process; then submit for WordPress.org manual review. Keep a separately signed/reproducible release channel for managed deployments if appropriate.

### 9. New official research sources

WordPress:
- Detailed plugin guidelines: https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/
- Plugin developer FAQ: https://developer.wordpress.org/plugins/wordpress-org/plugin-developer-faq/
- Plugin Check directory tool: https://wordpress.org/plugins/plugin-check/
- REST API authentication (cookies/nonces and Application Passwords): https://developer.wordpress.org/rest-api/using-the-rest-api/authentication/
- REST route registration and validation: https://developer.wordpress.org/plugins/rest-api/routes-endpoints/
- Security principles: https://developer.wordpress.org/apis/security/
- Safe HTTP request / SSRF validation: https://developer.wordpress.org/reference/functions/wp_safe_remote_request/
- Privacy exporter/eraser hooks: https://developer.wordpress.org/plugins/privacy/privacy-related-options-hooks-and-capabilities/
- Exporter: https://developer.wordpress.org/plugins/privacy/adding-the-personal-data-exporter/
- Eraser: https://developer.wordpress.org/plugins/privacy/adding-the-personal-data-eraser/
- Multisite network options: https://developer.wordpress.org/reference/functions/get_site_option/
- WP-Cron behavior: https://developer.wordpress.org/plugins/cron/
- Internationalization: https://developer.wordpress.org/plugins/internationalization/how-to-internationalize-your-plugin/
- PHP coding standards: https://developer.wordpress.org/coding-standards/wordpress-coding-standards/php/
- WordPress 7.0/PHP support clarification (22 May 2026): https://make.wordpress.org/core/2026/05/22/php-support-clarification-2026/
- WordPress hosting recommendations: https://wordpress.org/about/requirements/

Standards:
- OAuth 2.0 Security Best Current Practice, RFC 9700: https://www.rfc-editor.org/rfc/rfc9700.html
- OpenID Connect Core: https://openid.net/specs/openid-connect-core-1_0.html
- PKCE, RFC 7636: https://www.rfc-editor.org/rfc/rfc7636.html

Adjacent products:
- BuddyPress: https://wordpress.org/plugins/buddypress/
- Ultimate Member: https://wordpress.org/plugins/ultimate-member/
- PeepSo: https://peepso.com/
- Rencontre: https://wordpress.org/plugins/rencontre/
- Polanger Dating System: https://wordpress.org/plugins/polanger-dating-system/
- Polylang: https://wordpress.org/plugins/polylang/
- WooCommerce REST API: https://developer.woocommerce.com/docs/apis/rest-api/

### 10. Research conclusion and decision

- **Can AMMB create a WordPress plugin?** Yes.
- **Is the initial plugin source now implemented?** Yes — local-only alpha, public shortcode, Gutenberg block, safe rendering and exact host allowlist.
- **Is it a live AMMB client?** No.
- **Can WordPress become a meaningful AMMB distribution and chapter integration channel?** Yes, if the connector exposes meaningful WordPress-native publishing/entry capabilities and delegates member authority to AMMB.
- **Should AMMB rebuild its own generic dating/social platform inside WordPress?** No. That duplicates mature plugins and risks splitting sensitive member records and authorization.
- **Should AMMB submit the current alpha to WordPress.org?** No. It is not yet a complete integration product and lacks real WordPress runtime/Plugin Check/PHPCS/compatibility and privacy tests.
- **Can global discovery be exposed now?** No. The authenticated global-search service and query-time authorization are not operational.
- **Production decision:** NO-GO, consistent with the whole AMMB platform.

**Decision: continue AMMB Connect WP1.1 and AMMB identity/API/MAC foundations in parallel. Keep member-facing modules gated on verified backend readiness.**


## Round656 — WP1.1 CI implementation evidence — 26 December 2026

[PR #656](https://github.com/AMMBureau/ammbureau/pull/656) merged at commit `88790b7e4c73948f52bb9313931ca3c22f60fc8b`. The dedicated AMMB WordPress workflow now runs PHP syntax and the existing Gutenberg JS/JSON and executable rendering smoke checks on PHP 7.4, 8.3 and 8.5. It installs WordPress Coding Standards and runs PHPCS/WPCS against production plugin PHP. The smoke harness is PHP-linted but excluded from style scanning because it deliberately declares WordPress core function stubs and uses CLI fixture I/O; this exclusion does not hide production plugin source.

Exact-head PHP matrix and WPCS passed on all three PHP versions (run 52006371964). Exact-head recovery governance passed all three jobs (run 52006371991). Post-merge WordPress workflow passed all three PHP versions (run 52006477010). The workflow's initial Composer plugin permission and standards-path setup errors, followed by intentional test-harness PHPCS findings, were investigated and corrected before merge.

**Revised evidence:** PHP 7.4/8.3/8.5 syntax, Gutenberg syntax/metadata, render smoke tests and production PHP WPCS are now automated. The workflow still does not boot real WordPress core, test actual WP hooks/REST/capabilities/database behavior, run Plugin Check, test multisite, or establish WordPress.org compatibility/approval. Those remain WP1.1 release gates. The compatibility matrix is a tested syntax/smoke matrix, not a claim that every WordPress/PHP combination is fully supported.
