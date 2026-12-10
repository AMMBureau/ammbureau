# Round113 — P0 Requirements 001–026 Candidate Source Mapping (Round23)

**Date:** 10 December 2026  
**Candidate:** `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip`  
**Archive SHA-256:** `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`  
**Scope:** first row-level source-path and test-evidence mapping for the 26 P0 requirements in the original 97-row backlog.  
**Disposition:** candidate-only. No Round23 application source is integrated into canonical `main`.

## Interpretation

This report records exact candidate paths and content hashes, identifies tests that are relevant to each requirement, and states material gaps. A file being present is not proof that the full acceptance criteria are met. Offline tests are source-contract evidence only. All 26 rows remain **UNVERIFIED — NOT ACCEPTED** pending clean build, live MongoDB/API, tenant-boundary runtime, browser E2E and security acceptance.

## P0 requirement-to-source crosswalk

| Requirement | Candidate source evidence | Candidate test evidence | Assessment and remaining gap |
|---|---|---|---|
| AMMB-001 Tenant registry and slug | `server/models/Tenant.ts`; `server/index.ts` | `scripts/tenant-boundary-contract-tests.mjs` | Candidate schema includes unique validated slug, tenant type/status and settings. Runtime uniqueness/concurrency and provisioning integration are unverified. |
| AMMB-002 Tenant selection/context | `server/tenantContext.ts`; `src/lib/tenant.ts`; `server/index.ts` | `scripts/tenant-boundary-contract-tests.mjs`; `scripts/tenant-isolation-smoke.mjs` | Candidate resolves tenant slug, uses AsyncLocalStorage and rejects session/tenant mismatch. Live multi-tenant request tests are blocked. |
| AMMB-003 Tenant query/write isolation | `server/tenantContext.ts`; `server/tenantQuerySafety.mjs`; tenant-owned models under `server/models/` | `scripts/tenant-boundary-contract-tests.mjs`; `scripts/tenant-query-safety-tests.mjs`; `scripts/tenant-isolation-smoke.mjs` | Candidate query/write/aggregation guards and negative contracts exist. Must verify every model, route, raw collection path, worker and cross-tenant failure against live MongoDB. |
| AMMB-004 Tenant provisioning | `server/index.ts`; `server/models/Tenant.ts`; `server/models/Account.ts` | `scripts/authorization-contract-tests.mjs`; `scripts/tenant-boundary-contract-tests.mjs` | Candidate creates tenant and initial admin with compensating cleanup. Code explicitly states this is not a MongoDB transaction on standalone deployments. Dedicated transaction/failure-injection integration tests remain. |
| AMMB-005 Tenant lifecycle | `server/models/Tenant.ts`; `server/index.ts` | `scripts/authorization-contract-tests.mjs` | Active/suspended/pending/archived schema and status route exist. Tenant deletion request, export, retention, deletion executor and restore lifecycle remain incomplete. |
| AMMB-006 Tenant administrator | `server/index.ts`; `server/models/Account.ts`; `server/authorization.ts` | `scripts/authorization-contract-tests.mjs` | Initial administrator bootstrap/provisioning exists. Tenant-admin invitation, independent verification, onboarding, MFA completion and governed role grants remain incomplete. |
| AMMB-007 Tenant settings/branding | `server/models/Tenant.ts`; `server/index.ts`; `src/App.tsx` | `scripts/tenant-entitlements-contract-tests.mjs` | Settings endpoint and branding fields (display name, colors, HTTPS logo URL, locale/region/currency/time zone) exist. Full policy governance, accessibility and runtime authorization tests remain. |
| AMMB-008 Tenant plan/entitlements | `server/entitlements.ts`; `server/models/Tenant.ts`; `server/index.ts` | `scripts/tenant-entitlements-contract-tests.mjs`; `scripts/entitlement-enforcement-contract-tests.mjs` | Plan catalog and feature overrides exist. Billing, invoices, usage metering, quotas, payment reconciliation and subscription lifecycle are not implemented. |
| AMMB-009 Dedicated tenant data tier | `server/models/Tenant.ts` has a `dataRegion` metadata field; architecture/deployment docs | No dedicated routing/restore test found | **Planned.** A metadata field is not database/cluster/region routing, isolated storage, migration or tenant-specific restore. |
| AMMB-010 Tenant identity federation | No federation implementation path identified in Round23 | No federation test identified | **Planned / no source evidence.** Secure account linking across tenants remains unimplemented. |
| AMMB-011 Tenant export/delete | `server/disposableErasureExecutor.mjs`; `server/backupPropagation.mjs`; `server/erasurePolicy.mjs`; `server/erasureReceipt.mjs`; `server/retentionLifecycle.mjs`; `server/models/DataRightsRequest.ts`, `ErasurePlan.ts`, `ErasureReceipt.ts`, `ErasureLegalHold.ts`; `server/index.ts` | `scripts/privacy-export-contract-tests.mjs`; `scripts/erasure-governance-contract-tests.mjs`; `scripts/erasure-lifecycle-safety-tests.mjs`; `scripts/disposable-erasure-executor-tests.mjs` | Account-level privacy/export/erasure foundations exist. They do not establish complete tenant offboarding, provider/backup deletion propagation or live deletion receipts. Backup provider integration is not connected. |
| AMMB-012 Platform Admin Console | `src/App.tsx`; `server/index.ts`; `server/authorization.ts`; `server/models/Tenant.ts` | `scripts/authorization-contract-tests.mjs` | Tenant listing, provisioning, status/plan routes and admin UI foundations exist. Full staff governance, MFA enforcement, separation of duties and support tooling remain. |
| AMMB-013 Platform Admin Dashboard | `src/App.tsx`; `server/index.ts` admin overview/analytics routes | No complete platform analytics acceptance suite identified | **Partial/planned.** Some dashboard/analytics endpoints exist; privacy-thresholded cross-tenant metrics, billing analytics, alerting and operational dashboards remain. |
| AMMB-014 Registration/login/logout | `server/index.ts`; `server/security.mjs`; `server/models/Account.ts`; `server/models/AuthToken.ts` | `scripts/security-tests.mjs`; `scripts/account-access-change-session-revocation-tests.mjs` | Candidate registration/login/logout and session-version controls exist. Provider delivery, abuse controls and live auth/session tests remain. |
| AMMB-015 Email verification | `server/index.ts`; `server/email.ts`; `server/models/AuthToken.ts` | `scripts/security-tests.mjs`; `scripts/mfa-crypto-tests.mjs` (token primitives only) | Hashed single-use token flow and email adapter exist. Real provider delivery, retry/observability and runtime expiry/replay tests remain. |
| AMMB-016 Password reset/recovery | `server/index.ts`; `server/security.mjs`; `server/email.ts`; `server/models/AuthToken.ts` | `scripts/security-tests.mjs` | Hashed single-use reset token and session-version revocation exist. Live email delivery, replay/expiry and recovery abuse tests remain. |
| AMMB-017 Password change | `server/index.ts`; `server/security.mjs`; `server/models/Account.ts` | `scripts/security-tests.mjs`; `scripts/account-access-change-session-revocation-tests.mjs` | Current-password check, password hashing and session-version invalidation exist. Live auth/session acceptance remains. |
| AMMB-018 MFA for platform/tenant admins | `server/security.mjs`; `server/index.ts`; `server/models/Account.ts` | `scripts/mfa-crypto-tests.mjs`; `scripts/mfa-enrollment-ui-tests.mjs` | TOTP setup/confirm/disable and recovery-code foundations exist. Passkeys/WebAuthn are absent; privileged MFA enforcement and recovery need runtime verification. **Release gate remains open.** |
| AMMB-019 Session/device management | `server/security.mjs`; `server/models/Account.ts`; `server/models/AuthToken.ts`; `server/index.ts` | `scripts/account-access-change-session-revocation-tests.mjs` | Session version invalidates existing sessions after logout/password changes. Device inventory, targeted session revoke and inactivity policy remain. |
| AMMB-020 RBAC/permission grants | `server/authorization.ts`; `server/index.ts` | `scripts/authorization-contract-tests.mjs`; `scripts/route-authorization-audit-tests.mjs` | Explicit deny-by-default permission catalog and role restrictions exist. Complete route migration, resource attributes, custom grants and runtime negative tests remain. |
| AMMB-021 Chapter scope | `server/authorization.ts`; `server/tenantContext.ts`; `server/models/Chapter.ts`; `server/index.ts` | `scripts/account-role-chapter-commit-tests.mjs`; `scripts/tenant-boundary-contract-tests.mjs` | Chapter role and assignment foundations exist. Every chapter-scoped route and cross-chapter access path still needs live negative tests. |
| AMMB-022 CSRF/XSS/CSP | `nginx.conf`; `server/index.ts`; `server/security.mjs` | `scripts/security-tests.mjs`; `scripts/nginx-security-header-contract-tests.mjs` | Nginx CSP/security headers exist. Static scan of this Round23 source found no CSRF implementation marker; CSRF defense and comprehensive XSS/sanitization acceptance are not established. **Release gate remains open.** |
| AMMB-023 Rate limits | `server/routeRateLimiter.mjs`; `server/index.ts` | `scripts/route-rate-limiter-tests.mjs` | Fixed-window in-memory throttles exist on selected routes. Shared/distributed storage, global/user/tenant coverage and multi-instance behavior remain. |
| AMMB-024 Audit | `server/models/AuditLog.ts`; `server/index.ts` | `scripts/holistic-audit-safety-tests.mjs` | Audit model and calls exist, but the shared helper catches persistence errors and returns normally. This can silently lose mandatory audit evidence; transaction/outbox, tamper evidence and failure-injection remain. |
| AMMB-025 Secret management | `.env.example`; `compose.yml`; `Dockerfile.api`; `Dockerfile.web`; `mongo-init/01-create-app-user.sh`; `docs/DEPLOYMENT.md` | `scripts/production-compose-safety-tests.mjs` | Environment-based configuration and a least-privilege MongoDB app user are documented/configured. Secret-manager integration, rotation, production secret delivery and deployment verification remain. |
| AMMB-026 Secure migration | `server/index.ts` (`migrateLegacyRecords`); `server/tenantContext.ts`; `server/tenantQuerySafety.mjs` | `scripts/tenant-boundary-contract-tests.mjs`; `scripts/tenant-query-safety-tests.mjs` | Startup migration counts missing-`tenantId` rows, requires explicit opt-in and fails startup if modified count differs. It does not itself provide backup/dry-run/owner validation, malformed/null/empty ID inventory, duplicate/index review or rollback. **Release gate remains open.** |

## Candidate file hash manifest

Hashes are SHA-256 of the exact extracted Round23 candidate files, not GitHub-main files.

| Candidate path | Bytes | SHA-256 |
|---|---:|---|
| `server/index.ts` | 160340 | `0e00d003725faf2ef461b97b289eb599cade47aba7988dfc9dd16d2eb32eeda0` |
| `server/models/Tenant.ts` | 1146 | `c076643682ba5ba9a21d6a5e7df9cf957da1c5ff550e285137af10e2737f7782` |
| `server/tenantContext.ts` | 5734 | `4275596bf8cf7712251e19e2739daeeb8a82246934e4f5f76fe8761035ed552b` |
| `server/tenantQuerySafety.mjs` | 1317 | `708d11de82f91925bea25d5aa93b87bd950dfb8c62cd7db53ee87765e8d57acf` |
| `src/lib/tenant.ts` | 555 | `1a13b2a28ed7cf4745cd1fd02076e734fa48add73af0ef2d70b1e59729549e35` |
| `server/authorization.ts` | 4768 | `fadab0457e1310f82bf71fa28fd9a518389fbc502102733f525153dfd9ff67ff` |
| `server/entitlements.ts` | 1738 | `e96ecc52308baa4c87abfdf8d0e16c0052d7dbd7cef0bf2ee0747d078e4fd2ce` |
| `server/security.mjs` | 7354 | `35b960fd9c1150567b577c96c2cebe7584c03f1db4a86e4fe389a01e2d521aef` |
| `server/email.ts` | 1016 | `b94d4313fa797b0090e40d569ddd10ec2ca617a6e9cd7afd66a5bb1106eb3bd6` |
| `server/models/Account.ts` | 1856 | `aeea62f615d3eafc38c0cce1a7633a1429aecb120870fc60e579cc0e362ef221` |
| `server/models/AuthToken.ts` | 731 | `0b4f8bc0d2ee7fd9c71d52bdf95192b22ffd84253aa7ee1d78c7290d4b0a6a27` |
| `server/models/AuditLog.ts` | 466 | `1f2dd77ca308b3e9fb7da7509dc3cda2a182e71aaf545731704ec980d00c5988` |
| `server/disposableErasureExecutor.mjs` | 6214 | `970d28bfa7143d60d1f6cc3d2065c00187334ed6827f2ef75c9388bc95dfa391` |
| `server/backupPropagation.mjs` | 957 | `91bad962b523cfe18436ac74eae3a2592d2c9a0ac85667cb3783250f7d15a3fa` |
| `server/erasurePolicy.mjs` | 7103 | `89efee7f48fc7fc6840300e2020848ed2c8b3033f3a5b92abc4774e4934d3da8` |
| `server/erasureReceipt.mjs` | 1292 | `b51a8f7b9f1e8e1cf8529922bf439de9fdb644215278508ded8789a8fe3df3e3` |
| `server/retentionLifecycle.mjs` | 2029 | `8a321da25568857ac98bc8570b69f73c8650cfb261d8b5c9646975d7465fe9f2` |
| `server/routeRateLimiter.mjs` | 1494 | `b80241737803afa99c3a60e64369a38f9455fcf0c498d6f243ddf9e76680353a` |
| `src/App.tsx` | 101960 | `e55c5dd16207d0d931abd635fd2d25c27200d5b0d79a2bb7a682205dafa82c3f` |
| `nginx.conf` | 1010 | `4879447d1c7ed6fd388e7ba0c125f19608582a56d0aad19ed81bd5d3b581b760` |
| `compose.yml` | 2470 | `7b3a0130dff2ca11453e921908f51baf60499b00306df6c5bc0b7c6f1257e1b6` |
| `mongo-init/01-create-app-user.sh` | 791 | `7ac4e895cc635564a7396172a8d21ea3b7c924a34c75098ee283457b89f73989` |
| `scripts/tenant-boundary-contract-tests.mjs` | 2685 | `02531d1d39da0fa82374058109e972aec32c8a06ec4ed80ee7515131d5425eaf` |
| `scripts/tenant-query-safety-tests.mjs` | 2281 | `21f21162bc95692e99d6a887087cf9ef2cfa737199fddeda46732e8235242ed3` |
| `scripts/tenant-isolation-smoke.mjs` | 7356 | `2bc9ebc153ded4c2881d87bc47da31be2237d576cad7467c2d886bf00838387a` |
| `scripts/authorization-contract-tests.mjs` | 5206 | `8ebd5eb4a8712fedf35f0ceb60fc5020e025c545ac51c897e61b66ce23cecfe6` |
| `scripts/route-authorization-audit-tests.mjs` | 5031 | `501825b7e934e940cdd5edb79b388ab6e6360cea03884186d5de66d8d177ddcf` |
| `scripts/account-role-chapter-commit-tests.mjs` | 4134 | `1d4b1219c53e82fc540a267c55f977e1d848e84f70a1426548e60871ebe18f83` |
| `scripts/mfa-crypto-tests.mjs` | 2885 | `e0fcbb6ac17040b82e5417f98cccefa98cee7d28c2795f75bd7b8f7979fb67b3` |
| `scripts/mfa-enrollment-ui-tests.mjs` | 1286 | `bfca9f5ac3c80e98f66733892571955288c43e4b1901fcf525831ff16d842805` |
| `scripts/account-access-change-session-revocation-tests.mjs` | 1451 | `5fa36d641d4282d61ec8b45708a2fcc57618b21888862a830ed6548d75e0e7c9` |
| `scripts/privacy-export-contract-tests.mjs` | 1278 | `df6a84f476c3bcfb140e4031670f32fca2bb95736542e8e559260f1876d592fb` |
| `scripts/erasure-governance-contract-tests.mjs` | 3250 | `f400b89f3313b9b634142d640dbdbe2670a64966e6c438564f62041ff1bd28d8` |
| `scripts/erasure-lifecycle-safety-tests.mjs` | 6488 | `a929ff939d36243271410f4645fda0206761499950f5e2620e50cae65e7af20c` |
| `scripts/disposable-erasure-executor-tests.mjs` | 5501 | `920f5abea99c778f4ebaaa8125f426089ba6889cb2186b311b9fcb8374857d90` |
| `scripts/tenant-entitlements-contract-tests.mjs` | 2564 | `8368a4ac9c9a4296a45efb3191d98ae4d52704936b9bc24d1e16c9ec8f865274` |
| `scripts/entitlement-enforcement-contract-tests.mjs` | 5304 | `7af9638fd913043bbf0749e9a9584740c6de558f7620025ae8226d1008347e7a` |
| `scripts/route-rate-limiter-tests.mjs` | 2869 | `3ca8bd056d11bf14515f85d4f30aabf0d8ed85238c86607b8535ff5e0ce91a35` |
| `scripts/security-tests.mjs` | 2494 | `ad2b71c5b8687a949881d8264fa92d4ef270a6a3fd8e6f69b8f0a0b31b98d7c1` |
| `scripts/nginx-security-header-contract-tests.mjs` | 759 | `e1cd9f43494316f432360724f62f0509a9ec35ebfbcb7f042e0be7522e975c51` |
| `scripts/production-compose-safety-tests.mjs` | 1798 | `eeaccd5bfc834404e084d2670b53ccd79a32bcd9b488339c11f7c15739f8c07d` |
| `scripts/holistic-audit-safety-tests.mjs` | 8319 | `8d1b0690a7318c53bd593c7e37f22dd03383df3fd3f66043cab8daa5721c2cbe` |

## Important interpretation of this P0 mapping

- The mappings above are to the exact isolated Round23 candidate archive, not canonical `main`.
- Several source files cover multiple requirements; several requirements have no implementation source or only metadata/documentation.
- Some tests assert source contracts, not live runtime behavior. The 246-test result does not make the P0 rows accepted.
- Round23's audit helper at `server/index.ts` catches and logs `AuditLog.create` failures; AMMB-024 is therefore partial and remains a high-priority security integrity issue.
- The Round23 `migrateLegacyRecords` startup path only inventories records with missing `tenantId`; it requires explicit `ALLOW_LEGACY_TENANT_BACKFILL`, but does not implement the full backup/dry-run/owner/index/rollback controls required by AMMB-026.
- A source scan found no CSRF implementation marker in this Round23 candidate; nginx CSP/security headers do not replace CSRF protection. AMMB-022 remains a release gate.
- AMMB-009 and AMMB-010 have no complete implementation source in this candidate.
- Dependency installation/build and live runtime are blocked as documented in Round112.

## Verification record

- Candidate archive SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.
- Offline suite: 246 passed, 0 failed, 0 skipped.
- JS/MJS/CJS syntax: 71 files, 0 failures.
- Runtime preflight: 0/15 passed, 15 blocked.
- Build: TS2688, missing `vite/client` type definitions.
- No application source imported to `main`; production remains **NO-GO**.
