# Round20 ↔ Iteration16 exact source inventory comparison

Generated: 2026-12-21. This report is based on freshly materialized source archives, ZIP CRC checks and per-file SHA-256 comparison after normalizing archive root directories.

## Archive identity

- Round20: `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip`
  - SHA-256: `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`
  - 233 files
- Iteration16: `AMMBureau_iteration16_recovery_2026-11-29.zip`
  - SHA-256: `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`
  - 163 files

## Reproduced counts

| Measure | Count |
|---|---:|
| Shared normalized paths | 114 |
| Byte-different shared paths | 66 |
| Round20-only paths | 119 |
| Iteration16-only paths | 49 |

## The 66 byte-different shared paths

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

## Interpretation and promotion boundary

- These are byte-level differences, not proof that one file is semantically better.
- The exact conflicting file versions require contextual review against parent commits, later patches, security decisions and associated tests.
- Do not overlay Iteration16 onto Round20 wholesale.
- Preserve unique files from both archives pending lineage review.
- The Round23 patch is a separate candidate. Its three manifest-listed changed files matched their recorded hashes and sizes when independently checked against the archive.
- Round23's source manifest lists 234 paths, while the Round20 ZIP inventory has 233; `RECOVERY_CANDIDATE_NOTICE.md` is listed in the manifest but absent from the Round20 ZIP inventory. This discrepancy remains open.
- ZIP integrity and inventory checks do not prove a reproducible dependency install, full-stack build, authenticated runtime or production readiness.

## Required next actions

1. Reconcile the Round23 manifest/inventory discrepancy.
2. Trace the exact parent and patch lineage for each candidate, including later security changes.
3. Review all 66 conflicts semantically, prioritizing auth, tenant context, authorization, CSRF, privacy, erasure and deployment configuration.
4. Reconcile the 119 Round20-only and 49 Iteration16-only paths for completeness and supersession.
5. Run offline tests, clean dependency installation, full builds, browser E2E and two-tenant negative authorization tests on the resulting candidate.
6. Promote only after provenance and acceptance evidence are complete.

This report is an evidence artifact, not a source merge or release approval.
