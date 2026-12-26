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
