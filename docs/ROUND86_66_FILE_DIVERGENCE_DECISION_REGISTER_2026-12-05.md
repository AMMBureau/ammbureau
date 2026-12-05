# Round20 / Iteration16 — 66-file divergence decision register

**Date:** 2026-12-05  
**Status:** Inventory and targeted first-pass review complete; file selection remains pending.  
**Round20 Source Recovery Candidate:** 1,311,792 bytes; SHA-256 `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`.  
**Iteration16 recovery archive:** 1,700,529 bytes; SHA-256 `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`.

## Scope

This register covers all 66 byte-divergent paths in the normalized 114-path intersection (48 identical, 66 divergent; Round20-only 121; Iteration16-only 49). Both archives passed CRC validation. No whole-file winner is selected. The SHA-256 of every individual divergent file and its byte size were recomputed from the archive payloads during this audit; archive-level hashes above identify the exact source artifacts. Per-file selections remain pending until dependent modules, call sites, security invariants and tests have been reviewed.

## Decision inventory

| Path | Class | Risk | Decision |
|---|---|---|---|
| `.env.example` | Config | High | Pending |
| `.gitignore` | Config | High | Pending |
| `README.md` | Docs | Low | Pending |
| `compose.yml` | Config | High | Pending |
| `docs/AMMB_Project_Master_Documentation.docx` | Docs | Low | Pending |
| `docs/API.docx` | Docs | Low | Pending |
| `docs/API.md` | Docs | Low | Pending |
| `docs/AUTHENTICATION_SECURITY_IMPLEMENTATION.docx` | Docs | Low | Pending |
| `docs/AUTHORIZATION_PERMISSIONS_IMPLEMENTATION.docx` | Docs | Low | Pending |
| `docs/AUTONOMOUS_INVESTIGATION_IMPLEMENTATION_HANDOFF.docx` | Docs | Low | Pending |
| `docs/DEMO_DATA_AND_AUTONOMOUS_TESTING.docx` | Docs | Low | Pending |
| `docs/DEPLOYMENT.docx` | Docs | Low | Pending |
| `docs/DEPLOYMENT.md` | Docs | Low | Pending |
| `docs/ENTITLEMENT_ENFORCEMENT.docx` | Docs | Low | Pending |
| `docs/GLOBAL_RESEARCH_AND_ECOSYSTEM_SCAN.docx` | Docs | Low | Pending |
| `docs/IMPLEMENTATION_BACKLOG.docx` | Docs | Low | Pending |
| `docs/IMPLEMENTATION_BACKLOG.md` | Docs | Low | Pending |
| `docs/IMPLEMENTATION_STATUS.docx` | Docs | Low | Pending |
| `docs/IMPLEMENTATION_STATUS.md` | Docs | Low | Pending |
| `docs/INDEX.docx` | Docs | Low | Pending |
| `docs/INDEX.md` | Docs | Low | Pending |
| `docs/MULTI_TENANCY_ARCHITECTURE.docx` | Docs | Low | Pending |
| `docs/MULTI_TENANCY_ARCHITECTURE.md` | Docs | Low | Pending |
| `docs/NOTIFICATION_DISPATCHER.docx` | Docs | Low | Pending |
| `docs/NOTIFICATION_PREFERENCES.docx` | Docs | Low | Pending |
| `docs/OFFLINE_VERIFICATION_REPORT.docx` | Docs | Low | Pending |
| `docs/OFFLINE_VERIFICATION_REPORT.md` | Docs | Low | Pending |
| `docs/PLATFORM_LIFECYCLE_AUTHORIZATION.docx` | Docs | Low | Pending |
| `docs/PRIVACY_CONSENT_LEDGER.docx` | Docs | Low | Pending |
| `docs/PRIVACY_DATA_RIGHTS_IMPLEMENTATION.docx` | Docs | Low | Pending |
| `docs/PRIVACY_DATA_RIGHTS_IMPLEMENTATION.md` | Docs | Low | Pending |
| `docs/REUSABLE_ECOSYSTEM_CATALOG.docx` | Docs | Low | Pending |
| `docs/ROLES.docx` | Docs | Low | Pending |
| `docs/SECURITY_AND_PRIVACY.docx` | Docs | Low | Pending |
| `docs/SECURITY_AND_PRIVACY.md` | Docs | Low | Pending |
| `docs/SECURITY_AUDIT_FINDINGS.docx` | Docs | Low | Pending |
| `docs/SECURITY_AUDIT_FINDINGS.md` | Docs | Low | Pending |
| `docs/TENANT_CONFIGURATION_ENTITLEMENTS.docx` | Docs | Low | Pending |
| `nginx.conf` | Config | High | Pending |
| `package.json` | Config | High | Pending |
| `scripts/authorization-contract-tests.mjs` | Tests | Medium | Pending |
| `scripts/demo-data-safety-tests.mjs` | Tests | Medium | Pending |
| `scripts/notification-dispatcher-contract-tests.mjs` | Tests | Medium | Pending |
| `scripts/offline-contract-tests.mjs` | Tests | Medium | Pending |
| `scripts/privacy-consent-contract-tests.mjs` | Tests | Medium | Pending |
| `scripts/privacy-export-contract-tests.mjs` | Tests | Medium | Pending |
| `scripts/tenant-entitlements-contract-tests.mjs` | Tests | Medium | Pending |
| `scripts/tenant-isolation-smoke.mjs` | Tests | Medium | Pending |
| `server/authorization.ts` | App | High | Pending |
| `server/email.ts` | App | High | Pending |
| `server/index.ts` | App | Critical | Pending |
| `server/models/Account.ts` | App | High | Pending |
| `server/models/DataRightsRequest.ts` | App | High | Pending |
| `server/models/Member.ts` | App | High | Pending |
| `server/models/NotificationOutbox.ts` | App | High | Pending |
| `server/models/Report.ts` | App | High | Pending |
| `server/models/VerificationCase.ts` | App | High | Pending |
| `server/models/WaliRelationship.ts` | App | High | Pending |
| `server/notificationService.ts` | App | High | Pending |
| `server/security.d.mts` | App | High | Pending |
| `server/security.mjs` | App | Critical | Pending |
| `server/tenantContext.ts` | App | Critical | Pending |
| `server/validation.ts` | App | High | Pending |
| `src/App.tsx` | App | High | Pending |
| `src/lib/api.ts` | App | High | Pending |
| `src/styles.css` | App | Medium | Pending |

## Targeted diff findings

- **`server/security.mjs`:** Round20 adds TOTP and AES-256-GCM MFA-secret helpers plus optional session claims. Verify key derivation/rotation, enrollment and disable flows, replay prevention, rate limiting, session compatibility and tamper handling before adoption.
- **`server/index.ts`:** Round20 adds moderation/evidence/erasure modules and MFA routes, but the inspected diff also removes the earlier cookie-session CSRF middleware and restrictive CSP, changes proxy trust from opt-in to unconditional one-hop trust, and changes throttling behavior. These are release-blocking differences pending full middleware/deployment review. Do not merge this file wholesale.
- **`server/authorization.ts`:** Round20 expands moderation, notification-delivery and privacy-deletion permissions. Verify least privilege, route-level enforcement and tenant scope; broader permission names must not grant unintended evidence or deletion access.
- **`server/tenantContext.ts`:** Round20 changes aggregation/query safety imports and demo metadata stamping semantics. Review both guard implementations, all Mongoose query operations, replacement/update pipelines and tenant-owned metadata protection.
- **`src/lib/api.ts`:** Round20 adds abort/timeout handling and richer error normalization. Verify cleanup on all code paths, caller-signal propagation, cookie/CSRF behavior and server response compatibility.
- **`package.json`, `compose.yml`, `nginx.conf`, `.env.example`:** Do not choose by recency or size. Validate dependency provenance, proxy topology, exposed ports, runtime environment contract, secret handling and lockfile reproducibility.

## Required decision workflow

1. Review every application/configuration file against imports, call sites, route inventory and model ownership.
2. Compare test scripts and assertions; add missing negative tests for unauthenticated, wrong-role, cross-tenant, stale-session, CSRF, step-up bypass, replay, malformed payload and failure-injection paths.
3. Record per-file selected archive/hash, reviewer rationale, dependent files, tests and results. Keep unresolved files pending.
4. Reconcile Markdown/DOCX pairs from one canonical source. Update roadmap/module counts only from verified implementation evidence.
5. Do not integrate application source until repository protection is active and required CI checks are enforced.
6. Production remains NO-GO until reproducible dependency installation, clean backend/frontend builds, disposable MongoDB verification, browser E2E and operational security gates pass.

## Explicit non-claims

This inventory does not declare either archive production-ready, prove a runtime build, verify MongoDB connectivity, evidence storage, malware scanning, erasure execution or browser behavior, or recover exact Round72–Round76 patch payloads. No credentials, secrets, customer data or production data are included.
