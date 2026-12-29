# Round20 / Round23 / Iteration16 reconciliation ledger

Date: 2026-12-28  
Status: evidence captured; semantic integration remains open  
Canonical baseline: Round20 with the exact declared Round23 patch  
Security/concurrency comparison candidate: Iteration16

## Verified archive evidence

| Candidate | Archive bytes | SHA-256 | ZIP integrity | Offline tests |
|---|---:|---|---|---:|
| Round20 | 1,317,096 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | Pass | Not rerun in this comparison |
| Round23 | 1,342,554 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | Pass | 246 passed |
| Iteration16 | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | Pass | 126 passed |

Round23's manifest declares the exact Round20 archive hash as its parent. Round23 contains all 233 Round20 source paths; 231 are byte-identical, with only `.env.example` and `package.json` changed plus the declared erasure environment test payload.

## Path comparison

The extracted candidate trees contain 233 Round20 files, 239 Round23 files and 163 Iteration16 files. The Round20/Iteration16 comparison found 114 shared paths: 48 identical and 66 divergent; 119 Round20-only and 49 Iteration16-only.

The 66 divergent shared paths are:

### Configuration and repository metadata
- `.env.example`
- `.gitignore`
- `compose.yml`
- `nginx.conf`

### Application frontend
- `src/App.tsx`
- `src/lib/api.ts`
- `src/styles.css`

### Backend authorization, runtime and validation
- `server/authorization.ts`
- `server/email.ts`
- `server/index.ts`
- `server/notificationService.ts`
- `server/security.d.mts`
- `server/security.mjs`
- `server/tenantContext.ts`
- `server/validation.ts`

### Backend models
- `server/models/Account.ts`
- `server/models/DataRightsRequest.ts`
- `server/models/Member.ts`
- `server/models/NotificationOutbox.ts`
- `server/models/Report.ts`
- `server/models/VerificationCase.ts`
- `server/models/WaliRelationship.ts`

### Dependency and test tooling
- `package.json`
- `scripts/authorization-contract-tests.mjs`
- `scripts/demo-data-safety-tests.mjs`
- `scripts/notification-dispatcher-contract-tests.mjs`
- `scripts/offline-contract-tests.mjs`
- `scripts/privacy-consent-contract-tests.mjs`
- `scripts/privacy-export-contract-tests.mjs`
- `scripts/tenant-entitlements-contract-tests.mjs`
- `scripts/tenant-isolation-smoke.mjs`

### Documentation and specifications (review before selecting a canonical copy)
- `README.md`
- `docs/AMMB_Project_Master_Documentation.docx`
- `docs/API.docx`
- `docs/API.md`
- `docs/AUTHENTICATION_SECURITY_IMPLEMENTATION.docx`
- `docs/AUTHORIZATION_PERMISSIONS_IMPLEMENTATION.docx`
- `docs/AUTONOMOUS_INVESTIGATION_IMPLEMENTATION_HANDOFF.docx`
- `docs/DEMO_DATA_AND_AUTONOMOUS_TESTING.docx`
- `docs/DEPLOYMENT.docx`
- `docs/DEPLOYMENT.md`
- `docs/ENTITLEMENT_ENFORCEMENT.docx`
- `docs/GLOBAL_RESEARCH_AND_ECOSYSTEM_SCAN.docx`
- `docs/IMPLEMENTATION_BACKLOG.docx`
- `docs/IMPLEMENTATION_BACKLOG.md`
- `docs/IMPLEMENTATION_STATUS.docx`
- `docs/IMPLEMENTATION_STATUS.md`
- `docs/INDEX.docx`
- `docs/INDEX.md`
- `docs/MULTI_TENANCY_ARCHITECTURE.docx`
- `docs/MULTI_TENANCY_ARCHITECTURE.md`
- `docs/NOTIFICATION_DISPATCHER.docx`
- `docs/NOTIFICATION_PREFERENCES.docx`
- `docs/OFFLINE_VERIFICATION_REPORT.docx`
- `docs/OFFLINE_VERIFICATION_REPORT.md`
- `docs/PLATFORM_LIFECYCLE_AUTHORIZATION.docx`
- `docs/PRIVACY_CONSENT_LEDGER.docx`
- `docs/PRIVACY_DATA_RIGHTS_IMPLEMENTATION.docx`
- `docs/PRIVACY_DATA_RIGHTS_IMPLEMENTATION.md`
- `docs/REUSABLE_ECOSYSTEM_CATALOG.docx`
- `docs/ROLES.docx`
- `docs/SECURITY_AND_PRIVACY.docx`
- `docs/SECURITY_AND_PRIVACY.md`
- `docs/SECURITY_AUDIT_FINDINGS.docx`
- `docs/SECURITY_AUDIT_FINDINGS.md`
- `docs/TENANT_CONFIGURATION_ENTITLEMENTS.docx`

## Mandatory reconciliation method

Do not overlay Iteration16 wholesale. For each divergent executable path, review the actual diff and record:
1. user-visible route/screen/workflow behavior retained from Round20/Round23;
2. authentication, authorization and role/permission requirements;
3. tenant context propagation and cross-tenant negative tests;
4. consent, privacy, export/erasure and retention behavior;
5. audit/outbox atomicity and idempotency;
6. concurrency behavior, indexes and real MongoDB race-test evidence;
7. validation, encoding and output-safety requirements;
8. test additions, regressions and build evidence.

Documentation files are not runtime code. Reconcile their requirements against executable behavior and keep a single current canonical document set; do not bulk-copy stale DOCX/MD artifacts.

## Release gates

- Reproducible dependency installation and committed lockfile.
- Complete frontend and backend production builds.
- Full route-level UI implementation, not a preview-only shell.
- Authenticated API integration with real persistence.
- Live MongoDB tenant-isolation, authorization, concurrency and privacy tests.
- Browser E2E for member, Wali/family, chapter, administrator, moderator and developer journeys.
- Accessibility, responsive layouts and localization checks.
- MAC/MAD provider/secret/demo-data lifecycle checks.
- Billing, messaging, notifications, verification, moderation, Developer Platform, WooCommerce and WordPress integration checks.
- Staging acceptance, monitoring, backup/restore and rollback drills.

**Release decision: Production NO-GO** until all applicable gates have passed. Archive integrity and offline test success are candidate evidence, not proof of integrated runtime operation.
