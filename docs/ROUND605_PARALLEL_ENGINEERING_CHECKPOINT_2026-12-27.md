# Round605 — parallel engineering checkpoint (27 December 2026)

## Canonical update

- Base `main`: `175c65f009e9244d75e14e67bb18d0be8cd35f54`.
- PR #764 merged: Mongoose's deprecated `update` query operation is now denied on append-only `ErasureReceipt` records. Source-contract tests require the legacy update guard on both `ConsentRecord` and `ErasureReceipt`; lifecycle CI executes the registration test and watches the relevant paths.
- Exact-head and post-merge checks passed for lifecycle model guards, tenant query safety, frontend build/tests and recovery governance.
- Scope boundary: Mongoose model-layer protection only. Direct database/driver writes, DB least privilege, transactional mutation/audit coupling and live replica-set acceptance remain unverified.

## Parallel workstream register

| Workstream | Verified implementation boundary | Next acceptance gate |
|---|---|---|
| Full frontend/source recovery (#91, #160) | Isolated React/Vite preview exists; root application manifest, integrated server bootstrap and complete authenticated product remain absent. | Recover/hash exact archives; provenance manifest; reconcile Round20 with Iteration16; map routes/components to APIs, models and permissions; full build. |
| Dependency/build recovery (#6) | Preview build CI passes; full root dependency graph is not established. | Reproducible install, typecheck and production build from verified source/lockfile. |
| Authentication/account security | Selected policy/model helpers exist. | Authenticated routes, sessions, MFA/passkeys, recovery, rate limits and live authorization tests. |
| Member/discovery/matching | 249-entry country/territory catalogue and preview selector exist. | Authenticated tenant/chapter-scoped APIs, privacy-filtered discovery and cross-tenant negative tests. |
| Wali/family/introductions/communications | Partial policy and UI candidate evidence. | Authentic routes; consent/expiry/revocation; supervised communications; safe media lifecycle. |
| Verification/safety/moderation | Selected lifecycle and evidence policy/model guards exist. | Authenticated case workflows, evidence storage, reviewer authorization, appeals and runtime tests. |
| Data rights/erasure (#420, #4) | Reviewer/input policies and append-only receipt model guards exist. | Independent authenticated review, legal holds, durable receipts, backup propagation, complete cleanup inventory and replica-set tests. |
| Audit integrity (#32) | Append-only AuditLog model protections and immutable payload fields exist. | Full mutation inventory; atomic mutation + audit/outbox; fail-closed behavior; idempotent delivery; failure injection and tenant isolation. |
| Demo data/MAD/MAC (#3, #110) | Historical candidates are isolated/unverified; current application control plane is not recovered. | Recover MAC source/vault contract; enumerate every demo-generated model/object; durable fail-closed cleanup receipt; two-tenant DB/storage tests. |
| Cross-border transfers (#453) | Tenant-scoped assessment model, strict policy/adapter, consent and onward-edge helpers exist. | Authenticated registry, independent approval, revocation/expiry workers, transactional audit and universal egress enforcement. |
| Developer Platform (#728) | Application-registration policy is only a partial foundation. | App principals, scoped credentials, sandbox, APIs/SDKs, webhook lifecycle, portal, monitoring and security review. |
| WooCommerce (#729) | Webhook signature policy exists; no complete installable AMMB extension/live store integration. | Authenticated APIs, Developer Platform, MAC vault, tenant permissions, consent, audit/outbox, billing and privacy dependencies. |
| WordPress / AMMB Connect | Disposable WordPress runtime and Plugin Check CI cover the alpha plugin. | Directory readiness, auth/OIDC, API-backed journeys, WooCommerce integration and production compatibility. |
| Shared AI agent / Telegram (#90, #103) | Requirements/design recorded; no secret provisioning or production webhook activation. | MAC vault-backed write-only provisioning, webhook auth/replay/idempotency, human escalation and staging tests. |
| Billing/entitlements | Product scope recorded; integrated billing runtime unverified. | Server-authoritative entitlements, provider adapters, reconciliation, refunds and tenant-scoped tests. |
| Chapters/events/Nikah/services/marketplace | Product scope and partial frontend candidates exist. | Route/API/permission reconciliation, moderation, payments, scheduling and localization. |
| Operations/release (#1) | Recovery governance CI exists; main branch protection remains administrator-controlled and open. | Enable branch protection/ruleset; full build/security, backup/restore, monitoring, rollback and staging acceptance. |
| Requirements/provenance (#47, #30, #160) | 97-requirement register and partial recovery evidence exist; exact archives/patches remain missing. | Map every requirement to source hash/tests/acceptance; recover exact artifacts or create newly named candidates. |

## Recovery candidates on hold

Do not merge, cherry-pick or promote these without exact parent provenance, exact artifact bytes and independent replay:

- #60 — partial Round131 audit-integrity lineage evidence.
- #59 — partial Round130 audit-intent candidate.
- #43 — incomplete Round29 two-file preservation.
- #37 — transactional-outbox design only.
- #149 — draft Round221 CSRF test candidate with unresolved exact-byte mismatch.

## Parallel execution rules

1. Advance independent source-backed fixes concurrently; do not serialize unrelated work behind one module.
2. Keep recovered candidates separate until parent hashes, exact bytes, dependencies and replay evidence are verified.
3. Require focused regression tests, exact-head CI and post-merge verification for code changes.
4. Never invent missing application source, API routes, provider integrations, secret values or live runtime evidence.
5. Keep secret values in an approved vault; repository records may contain secret names, purposes and handling procedures only.
6. Block external integrations, destructive cleanup, migrations and production releases until their security prerequisites and operational gates pass.
7. Report implemented, partial, planned, blocked and runtime-unverified states separately.

## Release decision

**Production: NO-GO.** This checkpoint does not claim complete product integration, satisfaction of all 97 requirements, or live MongoDB/API/browser acceptance.
