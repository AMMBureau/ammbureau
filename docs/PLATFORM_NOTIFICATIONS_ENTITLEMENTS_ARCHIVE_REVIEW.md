# Platform Lifecycle, Notifications, Entitlements and Privacy Archive Review

**Audit date:** 2 December 2026  
**Scope:** Five focused packages covering platform lifecycle/authorization, notification and tenant entitlements, entitlement enforcement/analytics, privacy/consent/notifications, and privacy/saved-search foundations.

## ZIP integrity and manifests

| Package | SHA-256 | Files | Uncompressed bytes | ZIP integrity |
|---|---|---:|---:|---|
| Platform lifecycle and authorization | `9fa1f242686c4a5831c4d0bcaf8187cb61851ffc439a75ad8ae2f2d359648c17` | 113 | 1,478,028 | PASS |
| Notification, tenant and entitlements | `7e3525dccc39a79c0cc6ec9b4775e84ebf58f4a7ce99ef7efdeff6e6696261c9` | 103 | 1,315,850 | PASS |
| Entitlement enforcement and analytics | `712e809bc60c8887284daaaa4244e611ae4bb2318d898129cdedb8612c8b7112` | 107 | 1,377,509 | PASS |
| Privacy, consent and notifications | `6b3a697a37c188407a445fa4b06bcac663c2b44d46cdb24e770c7c5565467841` | 95 | 1,191,766 | PASS |
| Privacy and saved searches | `6da7864baeae2d04b1096d185ad522e99f460b5a9e64d51452a9676eadf44b44` | 79 | 817,665 | PASS |

All five passed `ZipFile.testzip()`. These are focused historical packages, not five additive portions of a single canonical tree.

## Independent offline test reproduction

Selected the platform lifecycle/authorization package and ran `npm run test:offline` using Node.js v22.16.0 and npm 10.9.2.

**Result: 68 passed, 0 failed, 0 skipped.**

This is a package-specific source/contract suite, not a combined count and not a live runtime or release build.

## Source areas present

- Central authorization and platform lifecycle controls.
- Tenant entitlements, plan feature catalog and server-side enforcement.
- Aggregate-only analytics contracts and chapter-scoped aggregation tests.
- Notification preference and outbox models, dispatcher contract tests.
- Privacy consent ledger, export-related contracts and saved-search ownership.
- Documentation for tenant configuration, entitlements, notification preferences, consent and privacy.

## Reconciliation cautions

1. Package roots differ: some use archive root and others `AMMBureau_app/`; normalize before comparing paths.
2. Focused packages overlap in server models, authorization, notification dispatcher, privacy endpoints and tests; reconcile exact file hashes and behavior against full-project rounds and later remediation snapshots.
3. Feature gates must never block safety/privacy endpoints; source contracts explicitly preserve this boundary.
4. Analytics should remain aggregate-only and chapter-scoped; never infer that analytics data collection is active merely because the module exists.
5. Consent is purpose-limited and withdrawable; a model or test does not prove a connected marketing/analytics processor is deployed.
6. Notification outbox/dispatcher source does not prove provider delivery, retry behavior under live failure, or tenant-safe operational queues.
7. Preserve unique files and original archive provenance; do not overlay packages or select a canonical source from names/timestamps alone.

## Release decision

These focused archives and 68 passing offline checks improve source-level confidence, but do not prove clean dependency installation, full frontend/backend build, MongoDB/API runtime, live tenant isolation, notification delivery, browser E2E, backup/restore, deployment or operations. Production remains **NO-GO**.
