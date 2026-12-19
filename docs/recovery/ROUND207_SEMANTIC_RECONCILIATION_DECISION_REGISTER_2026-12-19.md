# Round207 — semantic reconciliation decision register (19 December 2026)

## Result

A fresh byte-level comparison was performed against the preserved Round20, Round23 and Iteration16 workspaces. This is a provenance and integration decision record, not a claim that the recovered application has been integrated.

| Comparison | Shared paths | Byte-identical | Divergent | Unique to left/right |
|---|---:|---:|---:|---:|
| Round20 vs Round23 | 233 | 231 | 2 | 0 / 6 |
| Round20 vs Iteration16 | 114 | 48 | 66 | 119 / 49 |
| Round23 vs Iteration16 | 114 | 48 | 66 | 125 / 49 |

Archive SHA-256 values independently recorded in the Round194 verification report:
- Round20: `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`
- Round23: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`
- Iteration16: `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`

## Confirmed decisions — do not perform a wholesale overlay

Round20 and Round23 are near-identical application snapshots: only `.env.example` and `package.json` differ among their 233 common paths, and Round23 contributes six additional paths (including its patch/source manifests and erasure environment remediation).

Iteration16 is not a drop-in replacement. The 66 divergent shared paths span application bootstrap, frontend, tenant middleware, authorization, security helpers, models, deployment, configuration and tests. The 119 Round20-only and 49 Iteration16-only paths also carry distinct product and security behavior.

High-risk semantic conflicts verified directly:
- `server/authorization.ts`: Round20 includes moderation case/evidence/appeal/enforcement, notification-delivery and privacy-deletion permissions; Iteration16 removes those permission identifiers and role grants. Preserve the broader product permission surface, but review every grant against least privilege and route policy before integration.
- `server/security.mjs`: Round20 contains additional MFA/TOTP helpers and session-claim support absent from Iteration16. Do not lose MFA functionality; reconcile session claims and cryptographic behavior with current security requirements and tests.
- `server/tenantContext.ts`: Iteration16 adds stricter server-owned demo metadata stamping, rejects update pipelines and replacement operations, and blocks nested protected metadata mutation. Round20 uses a different aggregation/update guard and contains additional query-safety logic. Combine the strongest compatible controls; do not replace one guard with the other without proving equivalent or stronger coverage.
- `server/models/DataRightsRequest.ts`: Iteration16 adds an active-request partial unique index. It requires a duplicate-data preflight/migration and application lifecycle wiring before enabling against an existing database.
- `server/models/Report.ts`: Round20 retains a moderation `caseId` reference removed in Iteration16; retain product workflow fields unless the full route/model contract proves them obsolete.
- `package.json`: the two snapshots define materially different build and offline-test scripts. Build/test scripts must enumerate all retained test groups and shipped runtime assets; do not copy either manifest blindly.
- `src/App.tsx`, `src/lib/api.ts`, `src/styles.css`: both frontends differ materially. Round20 is the broader product UI lineage; Iteration16 carries security and lifecycle deltas. Reconcile page coverage, API contracts, consent/privacy, authorization, accessibility and tenant context as one coherent frontend/backend change.

Other divergent shared paths (complete list):
`.env.example`, `.gitignore`, `README.md`, `compose.yml`, `docs/AMMB_Project_Master_Documentation.docx`, `docs/API.docx`, `docs/API.md`, `docs/AUTHENTICATION_SECURITY_IMPLEMENTATION.docx`, `docs/AUTHORIZATION_PERMISSIONS_IMPLEMENTATION.docx`, `docs/AUTONOMOUS_INVESTIGATION_IMPLEMENTATION_HANDOFF.docx`, `docs/DEMO_DATA_AND_AUTONOMOUS_TESTING.docx`, `docs/DEPLOYMENT.docx`, `docs/DEPLOYMENT.md`, `docs/ENTITLEMENT_ENFORCEMENT.docx`, `docs/GLOBAL_RESEARCH_AND_ECOSYSTEM_SCAN.docx`, `docs/IMPLEMENTATION_BACKLOG.docx`, `docs/IMPLEMENTATION_BACKLOG.md`, `docs/IMPLEMENTATION_STATUS.docx`, `docs/IMPLEMENTATION_STATUS.md`, `docs/INDEX.docx`, `docs/INDEX.md`, `docs/MULTI_TENANCY_ARCHITECTURE.docx`, `docs/MULTI_TENANCY_ARCHITECTURE.md`, `docs/NOTIFICATION_DISPATCHER.docx`, `docs/NOTIFICATION_PREFERENCES.docx`, `docs/OFFLINE_VERIFICATION_REPORT.docx`, `docs/OFFLINE_VERIFICATION_REPORT.md`, `docs/PLATFORM_LIFECYCLE_AUTHORIZATION.docx`, `docs/PRIVACY_CONSENT_LEDGER.docx`, `docs/PRIVACY_DATA_RIGHTS_IMPLEMENTATION.docx`, `docs/PRIVACY_DATA_RIGHTS_IMPLEMENTATION.md`, `docs/REUSABLE_ECOSYSTEM_CATALOG.docx`, `docs/ROLES.docx`, `docs/SECURITY_AND_PRIVACY.docx`, `docs/SECURITY_AND_PRIVACY.md`, `docs/SECURITY_AUDIT_FINDINGS.docx`, `docs/SECURITY_AUDIT_FINDINGS.md`, `docs/TENANT_CONFIGURATION_ENTITLEMENTS.docx`, `nginx.conf`, `package.json`, `scripts/authorization-contract-tests.mjs`, `scripts/demo-data-safety-tests.mjs`, `scripts/notification-dispatcher-contract-tests.mjs`, `scripts/offline-contract-tests.mjs`, `scripts/privacy-consent-contract-tests.mjs`, `scripts/privacy-export-contract-tests.mjs`, `scripts/tenant-entitlements-contract-tests.mjs`, `scripts/tenant-isolation-smoke.mjs`, `server/authorization.ts`, `server/email.ts`, `server/index.ts`, `server/models/Account.ts`, `server/models/DataRightsRequest.ts`, `server/models/Member.ts`, `server/models/NotificationOutbox.ts`, `server/models/Report.ts`, `server/models/VerificationCase.ts`, `server/models/WaliRelationship.ts`, `server/notificationService.ts`, `server/security.d.mts`, `server/security.mjs`, `server/tenantContext.ts`, `server/validation.ts`, `src/App.tsx`, `src/lib/api.ts`, `src/styles.css`.

## Integration order and acceptance rules

1. Use Round20/Round23 as the product-feature baseline, after verifying the exact Round23 six-file delta and retaining its erasure environment remediation.
2. Port Iteration16 security controls by behavior, not by file replacement. Preserve Round20 moderation/privacy/MFA capabilities while enforcing deny-by-default authorization and tenant-scoped ownership.
3. For each of the 66 divergent paths, record the selected implementation, preserved behavior, rejected behavior and test evidence in the source integration PR. Do not mark a path reconciled solely because it compiles.
4. Before enabling the active data-rights unique index, run its preflight against representative existing data and document the remediation/rollback procedure.
5. Keep dependency manifests, lockfiles, compose files and deployment configuration consistent with the final selected source. Generate lockfiles only from a successful trusted dependency install.
6. Import source into a dedicated integration branch, preserve archive provenance and hashes, run the complete offline suite, clean dependency install, production builds, disposable MongoDB/API tests and authenticated browser E2E before merging.
7. Do not deploy or enable destructive erasure, moderation enforcement, secrets provisioning or production release until the applicable approval, audit, backup and rollback gates pass.

## Validation boundary and current status

The archive-level offline tests previously rerun independently were Round23 246/246 and Iteration16 117/117; JavaScript syntax sweeps passed. These are isolated candidate results, not tests of canonical `main`. Round23 production build remains blocked by missing `vite/client` definitions; runtime preflight was 0/15 because dependencies/services were unavailable. No candidate source is imported by this report.

Canonical `main` at this work's starting point was `e003fd5a5c692ab752370afe53ac97b2f9f93d97`. Its `frontend/` workspace remains a preview shell: role selection is not authentication/authorization, module pages are not connected to live APIs, and no live member data is loaded. The root recovered application is not integrated. Production remains **NO-GO**.

This register intentionally makes no claim that all issues are fixed. It makes the remaining integration safe, traceable and testable without sacrificing either product functionality or Iteration16 security controls.
