# AMMB Connect — WordPress integration

This is an early local-only plugin shell. It provides:
- A WordPress settings page for an HTTPS portal URL.
- An explicit host allowlist filter: ammb_connect_allowed_portal_hosts.
- A public [ammb_connect] shortcode.
- An uninstall routine that removes only the plugin's own local option.

It intentionally makes no network requests and stores no AMMB member data. Authentication, API clients, member portal, discovery, chapter operations, billing and safety workflows are not implemented. See the canonical architecture document at ../../../../docs/AMMB_WORDPRESS_PLUGIN_GLOBAL_RESEARCH_AND_ARCHITECTURE_2026-12-26.md.

## Allow a portal host

Add an exact host allowlist in trusted site code (for example a site-specific mu-plugin), not in user-submitted page content:

    add_filter(
        'ammb_connect_allowed_portal_hosts',
        function ( $hosts ) {
            $hosts[] = 'portal.your-approved-ammb-domain.example';
            return $hosts;
        }
    );

Replace the example with an AMMB-controlled HTTPS hostname only after it has been confirmed. No host is allowed by default.

## Current limitations

- No OAuth/OIDC, API transport or AMMB account connection.
- No live profile, global search, messaging, verification or payments.
- No remote calls, analytics or telemetry.
- The portal link is only a navigation affordance, not authentication.
- Not yet submitted to WordPress.org and not production-certified.
