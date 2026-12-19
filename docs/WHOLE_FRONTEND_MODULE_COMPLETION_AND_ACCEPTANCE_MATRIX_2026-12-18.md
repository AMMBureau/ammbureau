# AMMB Whole Frontend — Module Completion and Acceptance Matrix
> Historical module baseline as of 18 December 2026. Later source and preview-scaffold merges are recorded in the 19 December engineering continuity record; they do not automatically change any module to integrated, runtime-tested or operational.


**Date:** 2026-12-18  
**Evidence baseline:** Round181 / Round181A / Round171 frontend audits and current GitHub tree recheck  
**Disposition:** implementation backlog and acceptance contract; not a claim of completed integration.

## Completion-state vocabulary

Every feature must be tracked separately as:

1. Candidate-present — source exists in a recovered candidate.
2. Integrated — reviewed source is in the canonical application branch.
3. Built — clean dependency installation, typecheck and production build pass.
4. Runtime-tested — authenticated browser/API/database workflows pass in a disposable deployment.
5. Operational — monitoring, authorization, tenant isolation, support, backup/restore and rollback are proven.

A feature cannot be marked complete by an offline contract test alone.

## Frontend module matrix

| Module | Candidate evidence | Required operational completion |
|---|---|---|
| Authentication | Candidate auth screens and API helpers | Registration, email verification, login, reset, session renewal/expiry/revocation, logout, rate limiting, secure error states |
| MFA and recovery | TOTP flow candidate; QR flow explicitly absent | QR enrollment, URI/secret protection, step-up enforcement, one-time recovery codes, lost-device recovery, audit trail |
| Dashboard | Overview and role-aware shortcuts | Tenant/role-scoped live metrics, loading/empty/error/retry/stale states |
| Member profile | Profile and privacy controls | Profile edit, consent history, notification preferences, export, deletion request, access audit |
| Discovery | Filters and saved-search UI | Server-enforced privacy and tenant filters, pagination, stale-request cancellation, no sensitive data leakage |
| Introductions | Request/accept/decline UI | Uniqueness and concurrency guarantees, consent, expiry, notification and audit lifecycle |
| Wali and family | Relationship/review candidate UI | Invitation, verification, permissions, supervised workflow, revocation and privacy boundaries |
| Verification | Manual request/review UI | Secure evidence intake only after encrypted storage, malware quarantine, access logging, retention and deletion are operational |
| Safety and blocking | Reports/blocks candidate UI | Immediate enforcement, escalation, evidence controls, appeal and audit lifecycle |
| Private messaging | Explicitly not implemented in audited candidate | Consent-based conversations, Wali/supervision rules where required, block/report, rate limits, retention, notification privacy, abuse controls |
| Private media | Explicitly not implemented in audited candidate | Encrypted private storage, scoped signed access, malware quarantine, consent/revocation, retention and backup deletion |
| Services and appointments | Candidate service UI | Availability, booking, authorization, cancellation, concurrency and notification lifecycle |
| Chapters and events | Candidate directory/event workspaces | Chapter-scoped roles, event creation, registration, capacity concurrency, moderation and cancellation |
| Moderation | Candidate workspace | Case assignment, evidence access, status/escalation, enforcement, appeals, immutable audit and tenant isolation |
| MAC | Candidate management controls | Provider-independent deployment registry, secret-vault references, environment sync, approval, release orchestration, rollback and health status |
| MAD | Candidate analytics/administration surface | Tenant-scoped metrics, validated demo-data lifecycle (enable/disable/hide/remove), audit and safe failure behavior |
| Platform administration | Candidate tenant provisioning UI; UI warns writes are separate | Server-side atomic tenant + initial-admin provisioning, duplicate/concurrency protection, suspension and lifecycle controls |
| Audit | Candidate listing | Transactional outbox/integrity guarantees, append-only evidence, failure injection, retention and access controls |
| Billing and entitlements | Incomplete candidate scope | Plans, subscriptions, invoices, payment provider events, refunds, entitlement enforcement and reconciliation |
| Notifications | Partial candidate scope | In-app/email/SMS/push provider adapters, consent, retries, suppression, delivery receipts and operational dashboard |
| Support and knowledge base | Not established as complete | Ticket lifecycle, assignment, escalation, tenant-scoped access and knowledge content |
| SSO and custom domains | Not established as complete | Verified domain ownership, secure SSO onboarding, tenant routing and rollback |
| Localization | Tenant language setting exists; complete catalog workflow not established | Locale catalogs, language selection, date/number formatting, RTL readiness where applicable and untranslated-string checks |
| Accessibility | Some shell keyboard improvements in candidate | Keyboard-only journeys, semantic landmarks, focus management, screen-reader labels, contrast, reduced motion and automated browser audit |
| Responsive and low bandwidth | Responsive CSS candidate; no full viewport proof | Mobile/tablet/desktop, zoom/reflow, low-bandwidth behavior, offline/retry handling and browser matrix |
| Autonomous chat agent | Multi-dimensional agent is a product requirement; full lifecycle not verified | Authenticated identity, tenant scope, consent, tool permissions, audit, human escalation, safety boundaries, retries, memory/data controls and production monitoring |

## Cross-cutting acceptance gates

### Source and build
- Recover and hash-verify the exact Round68 tenant-lifecycle archive.
- Reconcile Round20, Round23, Iteration16, Round68 and later security patches path by path.
- Preserve all source variants and record a decision for each divergent path.
- Integrate the reviewed source into a dedicated application branch.
- Restore registry/cache access; generate a real lockfile from the reviewed manifest; install from a clean environment.
- Pass TypeScript, frontend bundle, backend build, lint and all offline tests on the exact commit.

### Identity, permissions and tenant boundaries
- Enforce authorization in APIs and data access, not only in frontend navigation.
- Test role matrix and direct unauthorized API calls.
- Test cross-tenant slug/header changes, stale sessions, deep links, cached responses, exports, files, queues, billing and observability.
- Ensure all tenant provisioning and high-risk state transitions are atomic or safely compensated.

### Privacy and safeguarding
- Keep erasure disabled/preview-only until legal/policy approval, processor inventory, backup propagation and independently tested executor exist.
- Do not expose identity-document upload until encrypted storage, malware quarantine, access audit, retention and deletion are proven.
- Ensure messaging/media consent, blocking, reporting and Wali/safeguarding rules are enforceable server-side.

### Live lifecycle and deployment
- Use disposable MongoDB/API and tenant fixtures for integration tests.
- Run browser E2E for each role and every critical lifecycle.
- Test notifications, payment webhooks, moderation, demo-data operations, export and erasure preview.
- Deploy to staging with TLS, secret-vault references, health checks, logs/metrics/alerts and provider-specific rollback.
- Prove backup restoration and disaster recovery before production authorization.

## Immediate sequencing

1. Recover Round68 archive and reconcile source lineage.
2. Build the canonical app tree and restore reproducible build.
3. Establish authenticated API/database runtime and tenant isolation.
4. Complete core member journeys: auth/MFA, profile/consent, discovery, introductions, Wali, verification and safety.
5. Complete admin journeys: moderation, chapters/events, audit, MAC/MAD, tenant administration and billing.
6. Implement messaging/media and autonomous-agent lifecycle under safeguarding and privacy constraints.
7. Complete accessibility, localization, responsive, browser E2E and deployment operations.
8. Release only after all applicable acceptance evidence is attached to the exact release commit.

## Current release decision

The source audits show substantial candidate UI, but the live GitHub repository still lacks the integrated application source tree. No dependency-backed build, browser E2E, authenticated live API/database lifecycle or deployment has been demonstrated. **Production remains NO-GO.**
