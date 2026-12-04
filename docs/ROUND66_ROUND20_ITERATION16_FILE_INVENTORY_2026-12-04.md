# AMMB Round66 — Round20 / Iteration16 file inventory matrix

**Date:** 4 December 2026  
**Inputs:** the exact Round20 and Iteration16 ZIPs identified in [Round65](./ROUND65_SEMANTIC_SOURCE_LINEAGE_COMPARISON_2026-12-04.md).  
**Purpose:** establish a reproducible path-level reconciliation baseline before any selective source integration.

## 1. Inventory totals

| Measure | Count |
|---|---:|
| Round20 ZIP file entries | 235 |
| Iteration16 ZIP file entries | 163 |
| Shared normalized paths | 114 |
| Shared paths with byte-identical contents | 48 |
| Shared paths with different contents | 66 |
| Round20-only source/project paths | 119 |
| Iteration16-only source/project paths | 49 |
| Round20 archive metadata-only paths excluded from source count | 2 |

The Round20-only 119 excludes `RECOVERY_CANDIDATE_NOTICE.md` and `SOURCE_FILE_MANIFEST.json`, which are candidate/archive metadata. The other Round20-only root path, `mongo-init/01-create-app-user.sh`, is counted as a project file.

This is a pairwise comparison of these two ZIPs. It does not replace the broader archive-family finding of 143 normalized paths with divergent contents across the 85-archive recovery inventory.

## 2. Category counts

### Shared-but-different paths (66)

| Category | Count |
|---|---:|
| Documentation | 34 |
| Server | 15 |
| Tests/scripts | 8 |
| Frontend | 3 |
| Deployment/configuration | 3 |
| Root metadata/configuration | 3 |
| **Total** | **66** |

### Round20-only paths (119 source/project paths)

| Category | Count |
|---|---:|
| Server | 40 |
| Documentation | 38 |
| Tests/scripts | 38 |
| Frontend | 2 |
| Mongo initialization | 1 |
| **Total** | **119** |

### Iteration16-only paths (49 source/project paths)

| Category | Count |
|---|---:|
| Documentation | 29 |
| Tests/scripts | 15 |
| Server | 4 |
| GitHub workflow | 1 |
| **Total** | **49** |

## 3. Complete list of the 66 shared paths with divergent contents

```text
.env.example
.gitignore
README.md
compose.yml
docs/AMMB_Project_Master_Documentation.docx
docs/API.docx
docs/API.md
docs/AUTHENTICATION_SECURITY_IMPLEMENTATION.docx
docs/AUTHORIZATION_PERMISSIONS_IMPLEMENTATION.docx
docs/AUTONOMOUS_INVESTIGATION_IMPLEMENTATION_HANDOFF.docx
docs/DEMO_DATA_AND_AUTONOMOUS_TESTING.docx
docs/DEPLOYMENT.docx
docs/DEPLOYMENT.md
docs/ENTITLEMENT_ENFORCEMENT.docx
docs/GLOBAL_RESEARCH_AND_ECOSYSTEM_SCAN.docx
docs/IMPLEMENTATION_BACKLOG.docx
docs/IMPLEMENTATION_BACKLOG.md
docs/IMPLEMENTATION_STATUS.docx
docs/IMPLEMENTATION_STATUS.md
docs/INDEX.docx
docs/INDEX.md
docs/MULTI_TENANCY_ARCHITECTURE.docx
docs/MULTI_TENANCY_ARCHITECTURE.md
docs/NOTIFICATION_DISPATCHER.docx
docs/NOTIFICATION_PREFERENCES.docx
docs/OFFLINE_VERIFICATION_REPORT.docx
docs/OFFLINE_VERIFICATION_REPORT.md
docs/PLATFORM_LIFECYCLE_AUTHORIZATION.docx
docs/PRIVACY_CONSENT_LEDGER.docx
docs/PRIVACY_DATA_RIGHTS_IMPLEMENTATION.docx
docs/PRIVACY_DATA_RIGHTS_IMPLEMENTATION.md
docs/REUSABLE_ECOSYSTEM_CATALOG.docx
docs/ROLES.docx
docs/SECURITY_AND_PRIVACY.docx
docs/SECURITY_AND_PRIVACY.md
docs/SECURITY_AUDIT_FINDINGS.docx
docs/SECURITY_AUDIT_FINDINGS.md
docs/TENANT_CONFIGURATION_ENTITLEMENTS.docx
nginx.conf
package.json
scripts/authorization-contract-tests.mjs
scripts/demo-data-safety-tests.mjs
scripts/notification-dispatcher-contract-tests.mjs
scripts/offline-contract-tests.mjs
scripts/privacy-consent-contract-tests.mjs
scripts/privacy-export-contract-tests.mjs
scripts/tenant-entitlements-contract-tests.mjs
scripts/tenant-isolation-smoke.mjs
server/authorization.ts
server/email.ts
server/index.ts
server/models/Account.ts
server/models/DataRightsRequest.ts
server/models/Member.ts
server/models/NotificationOutbox.ts
server/models/Report.ts
server/models/VerificationCase.ts
server/models/WaliRelationship.ts
server/notificationService.ts
server/security.d.mts
server/security.mjs
server/tenantContext.ts
server/validation.ts
src/App.tsx
src/lib/api.ts
src/styles.css
```

## 4. High-risk one-sided source paths

### Round20-only server files (40)

```text
server/accountRoleChapterCommit.d.mts
server/accountRoleChapterCommit.mjs
server/backupPropagation.mjs
server/blockLimit.d.mts
server/blockLimit.mjs
server/disposableErasureExecutor.mjs
server/erasurePolicy.d.mts
server/erasurePolicy.mjs
server/erasureReceipt.mjs
server/evidenceStorage.d.mts
server/evidenceStorage.mjs
server/models/ErasureLegalHold.ts
server/models/ErasurePlan.ts
server/models/ErasureReceipt.ts
server/models/ModerationAppeal.ts
server/models/ModerationCase.ts
server/models/ModerationEvidence.ts
server/moderationAppealClaim.d.mts
server/moderationAppealClaim.mjs
server/moderationAppealDecision.d.mts
server/moderationAppealDecision.mjs
server/moderationAppealDecisionCommit.d.mts
server/moderationAppealDecisionCommit.mjs
server/moderationAppealSubmission.d.mts
server/moderationAppealSubmission.mjs
server/moderationEnforcementCompensation.d.mts
server/moderationEnforcementCompensation.mjs
server/moderationEvidenceUploadCompensation.d.mts
server/moderationEvidenceUploadCompensation.mjs
server/moderationReportCaseCreation.d.mts
server/moderationReportCaseCreation.mjs
server/moderationSuspensionExpiry.d.mts
server/moderationSuspensionExpiry.mjs
server/notificationLease.d.mts
server/notificationLease.mjs
server/retentionLifecycle.mjs
server/routeRateLimiter.d.mts
server/routeRateLimiter.mjs
server/tenantQuerySafety.d.mts
server/tenantQuerySafety.mjs
```

### Iteration16-only server files (4)

```text
server/memberPrivacy.d.mts
server/memberPrivacy.mjs
server/tenantAggregationGuard.d.mts
server/tenantAggregationGuard.mjs
```

## 5. Test coverage differences

### Round20-only test/support scripts (38)

```text
scripts/account-access-change-session-revocation-tests.mjs
scripts/account-role-chapter-commit-tests.mjs
scripts/api-client-contract-tests.mjs
scripts/block-list-atomic-limit-tests.mjs
scripts/discovery-pagination-boundary-tests.mjs
scripts/disposable-erasure-executor-tests.mjs
scripts/erasure-governance-contract-tests.mjs
scripts/erasure-lifecycle-safety-tests.mjs
scripts/evidence-storage-tests.mjs
scripts/holistic-audit-safety-tests.mjs
scripts/live-http-security-contract-tests.mjs
scripts/live-http-security-smoke.mjs
scripts/local-env-setup-contract-tests.mjs
scripts/mfa-crypto-tests.mjs
scripts/mfa-enrollment-ui-tests.mjs
scripts/moderation-appeal-claim-tests.mjs
scripts/moderation-appeal-decision-commit-tests.mjs
scripts/moderation-appeal-decision-tests.mjs
scripts/moderation-appeal-submission-tests.mjs
scripts/moderation-enforcement-compensation-tests.mjs
scripts/moderation-evidence-upload-compensation-contract-tests.mjs
scripts/moderation-evidence-upload-compensation-tests.mjs
scripts/moderation-report-case-creation-contract-tests.mjs
scripts/moderation-report-case-creation-tests.mjs
scripts/moderation-suspension-expiry-contract-tests.mjs
scripts/moderation-suspension-expiry-tests.mjs
scripts/moderation-workflow-contract-tests.mjs
scripts/nginx-security-header-contract-tests.mjs
scripts/notification-lease-tests.mjs
scripts/production-compose-safety-tests.mjs
scripts/route-authorization-audit-tests.mjs
scripts/route-rate-limiter-tests.mjs
scripts/runtime-artifact-contract-tests.mjs
scripts/runtime-preflight-contract-tests.mjs
scripts/runtime-preflight.mjs
scripts/setup-local-env.mjs
scripts/tenant-boundary-contract-tests.mjs
scripts/tenant-query-safety-tests.mjs
```

### Iteration16-only test/support scripts (15)

```text
scripts/bootstrap-registration-security-contract-tests.mjs
scripts/csrf-contract-tests.mjs
scripts/data-rights-active-request-contract-tests.mjs
scripts/data-rights-active-request-index-preflight.mjs
scripts/frontend-security-headers-contract-tests.mjs
scripts/member-discovery-privacy-tests.mjs
scripts/proxy-hardening-contract-tests.mjs
scripts/public-discovery-projection-contract-tests.mjs
scripts/rate-limit-contract-tests.mjs
scripts/security-headers-contract-tests.mjs
scripts/source-audit-contract-tests.mjs
scripts/source-audit.mjs
scripts/tenant-aggregation-guard-tests.mjs
scripts/verification-active-requests-index-preflight.mjs
scripts/wali-active-relationship-index-preflight.mjs
```

## 6. Reconciliation priorities

1. **P0 — tenant isolation:** compare Round20 `tenantQuerySafety` against Iteration16 `tenantAggregationGuard` and `tenantContext`; preserve fail-closed behavior, protected metadata ownership, safe update semantics, aggregation restrictions and negative tests.
2. **P0 — authentication/security:** retain MFA/TOTP and session-revocation behavior while applying Round63's allowlisted session-claim hardening; review CSRF and proxy trust as separate controls.
3. **P0 — authorization:** preserve all moderation/evidence/appeal/enforcement, notification and privacy-deletion permissions, then verify every route and negative case.
4. **P0 — data lifecycle:** preserve erasure plans/receipts/legal holds/backup propagation and moderation evidence storage/scan lifecycle; compare with Iteration16 member privacy/data-rights work.
5. **P1 — API/UI:** restore API path safety, timeout/cancellation behavior and all user/admin/MAC workflows; review member discovery privacy and projection changes.
6. **P1 — deployment:** retain least-privilege MongoDB app credentials, production defaults, malware scanning and encrypted evidence storage; independently integrate trusted proxy and CSP improvements.
7. **P1 — test suite:** reconcile all 53 one-sided test/support scripts and 8 divergent shared scripts into a single test plan, retaining tests from both lineages where they protect distinct requirements.

## 7. Disposition

The matrix is an audit aid, not an instruction to merge all files. Unique files may be obsolete, duplicated, experimental or dependent on absent contracts. Each selected file still requires caller/dependency review and focused tests.

No source files were changed or imported in Round66. Canonical `main` remains documentation-only; the 97-row requirement inventory and NO-GO production decision are unchanged.
