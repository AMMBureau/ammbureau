# Round453 — fail-closed member discovery field visibility — 24 December 2026

## Finding

The server-side discovery projection supports a structured `discoveryFieldVisibility` map and legacy per-field opt-in flags. If the structured setting existed but was malformed (for example null, a scalar, an array, or an accessor-backed property), the projection treated it as absent and could fall back to legacy flags. A corrupted structured consent record must not be interpreted as permission.

## Change

- Distinguish an absent structured visibility setting from a present-but-invalid setting.
- When the setting is present but malformed, use an empty deny-all visibility map; do not fall back to legacy flags.
- Preserve legacy field flags only when the structured visibility setting is genuinely absent.
- Add regression tests for explicit opt-in, hidden fields, malformed values, accessor-backed settings, legacy compatibility, private profiles and Mongoose-like documents.
- Add the tests to Tenant Query Safety CI.

## Privacy boundary

The projection remains a server-side allowlist and is not an authenticated discovery endpoint. Callers must still enforce tenant, consent, age, safety, block, visibility and country-service gates using trusted server-derived context. This change does not make browser-supplied preferences authoritative.

## Validation boundary

CI tests exercise the pure projection helper and source changes. They do not prove a live MongoDB-backed API or end-to-end member discovery. Production remains NO-GO pending authenticated route integration and adversarial acceptance.
