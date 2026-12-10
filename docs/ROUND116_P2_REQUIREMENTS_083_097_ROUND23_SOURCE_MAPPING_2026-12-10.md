# Round116 — P2 Requirements 083–097 Candidate Source Mapping (Round23)

**Date:** 10 December 2026  
**Candidate:** Round23 archive SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`  
**Scope:** row-level mapping for all 15 P2 requirements in the original 97-row backlog.  
**Disposition:** candidate-only. No Round23 application source is integrated into canonical `main`.

## P2 requirement-to-source crosswalk

| Requirement | Candidate source evidence | Candidate test evidence | Assessment and remaining gap |
|---|---|---|---|
| AMMB-083 Tenant billing plans | entitlements.ts; Tenant.ts; server/index.ts:136; App.tsx | tenant-entitlements-contract-tests.mjs; entitlement-enforcement-contract-tests.mjs | Foundation: plan catalog and server feature gates exist; pricing, tax, invoices, receipts, refunds and exhaustive route/plan review remain. |
| AMMB-084 Subscriptions | Tenant.ts plan field; server/index.ts plan mutation route | No subscription lifecycle tests | Planned: upgrade/downgrade, renewal, cancellation, grace period and payment state machine absent. |
| AMMB-085 Service payment | No payment provider adapter or payment model identified | No payment tests | Planned: country methods, webhook validation, refunds and reconciliation absent. |
| AMMB-086 Usage/quotas | No usage meter, quota ledger or resource counter identified | No quota tests | Planned: tenant metering, fair-use, warnings and resource protection absent. |
| AMMB-087 Notification center | NotificationOutbox.ts; NotificationPreference.ts; notificationService.ts; notificationLease.mjs; server/index.ts:243-248 | notification-dispatcher-contract-tests.mjs; notification-preferences-contract-tests.mjs; notification-lease-tests.mjs | Foundation: tenant inbox/read state, selected workflow notices, preferences and email retries exist; SMS/push, callbacks, reminders, broadcasts and dedicated worker remain. |
| AMMB-088 MAC global controls | Tenant.ts; Account.ts; server/index.ts:137-202; App.tsx | demo-data-safety-tests.mjs; production-compose-safety-tests.mjs | Partial: tenant/roles/settings/feature flags and demo seed/count/batch cleanup exist. Demo enable is environment-only; persisted MAC enable/disable and reversible hide/unhide are absent in this candidate; cleanup coverage/audit receipts need runtime proof. |
| AMMB-089 MAD tenant analytics | server/index.ts:366-383; Tenant.ts; App.tsx | No complete analytics privacy/threshold test identified | Partial: tenant-scoped overview metrics exist; complete service/safety metrics, privacy thresholds and verified analytics governance remain. |
| AMMB-090 MAD platform analytics | No cross-tenant aggregate analytics engine identified | No platform analytics tests | Planned: privacy-thresholded tenant cohorts, usage and platform health aggregates absent. |
| AMMB-091 Audit search/export | AuditLog.ts; server/index.ts:388; App.tsx | holistic-audit-safety-tests.mjs | Partial: audit records and a latest-record list exist; filters, export, retention, tamper evidence and durable audit guarantees absent. |
| AMMB-092 Support | No support ticket/knowledge-base model or route identified | No support tests | Planned: tenant-aware tickets, knowledge base, escalation and privacy controls absent. |
| AMMB-093 Monitoring | server/index.ts:224-225 health/ready routes; compose.yml; nginx.conf | production-compose-safety-tests.mjs | Planned/foundation health endpoints only; metrics, traces, correlation, alerting, dashboards and incident runbooks absent. |
| AMMB-094 Backup/restore | backupPropagation.mjs and retentionLifecycle.mjs are read-only preview contracts | erasure-lifecycle-safety-tests.mjs; disposable-erasure-executor-tests.mjs | Planned: no backup API/provider, scheduled backups, restore drills or tenant-specific restore. backupPropagation explicitly sets mutationAvailable=false. |
| AMMB-095 Data rights | DataRightsRequest.ts; ConsentRecord.ts; ErasurePlan.ts; ErasureLegalHold.ts; ErasureReceipt.ts; server/index.ts:249-265; erasure helpers | privacy-export-contract-tests.mjs; erasure-governance-contract-tests.mjs; erasure-lifecycle-safety-tests.mjs; disposable-erasure-executor-tests.mjs | Foundation: JSON export, consent ledger, deletion request/review/legal hold and disposable executor scaffolding exist; correction, production erasure, retention automation, backup propagation and deletion proof remain. |
| AMMB-096 Custom domains | No domain verification, TLS binding or tenant-host mapping source identified | No custom-domain tests | Planned: DNS verification, TLS, tenant mapping and abuse controls absent. |
| AMMB-097 Dedicated data region | Tenant.ts dataRegion metadata field; architecture/deployment docs | No data-region routing tests | Planned: metadata only; database/object/log/backup residency routing, transfer safeguards and regional restore absent. |

## Candidate file hash manifest

Hashes are for exact extracted Round23 archive files. Files already covered in [Round113](./ROUND113_P0_REQUIREMENTS_001_026_ROUND23_SOURCE_MAPPING_2026-12-10.md) and [Round115](./ROUND115_P1_REQUIREMENTS_027_082_ROUND23_SOURCE_MAPPING_2026-12-10.md) are referenced there.

| Candidate path | Bytes | SHA-256 |
|---|---:|---|
| `server/entitlements.ts` | 1738 | `e96ecc52308baa4c87abfdf8d0e16c0052d7dbd7cef0bf2ee0747d078e4fd2ce` |
| `server/models/NotificationOutbox.ts` | 1609 | `fbe5179cacf0e25827027be15fd889f54c3121e980f59588cad879e89a1cf867` |
| `server/models/NotificationPreference.ts` | 858 | `8f866a8986415a8dfd54e9a2a3f27b9f63c7617c28e07f7d3985598fafb363c6` |
| `server/notificationService.ts` | 5789 | `5742c7ba2ea4a6eb074d1204ee72f95b42387dfeafe8be2ff97324c4a173c32d` |
| `server/notificationLease.mjs` | 522 | `6d4cecbe0092040301c20f7285c54236db83d23836d2117c8fd2feff2c2f2fff` |
| `server/models/DataRightsRequest.ts` | 966 | `856b0d5ffc8b6a2ce356446949f8622f29ddbc6168ad8da25be8b469a55c79db` |
| `server/models/ErasurePlan.ts` | 2372 | `61c9bd0ee54f535e072ecda3f20851b875b080f2f2b7bfa3658131f3a8369a4a` |
| `server/models/ErasureReceipt.ts` | 1562 | `4f768fd345abdbe3aeeda19871bcc42490c01879b68a7249349e5c797cda7703` |
| `server/models/ErasureLegalHold.ts` | 1090 | `c58166a28082d6358138d96f6e0267473ad50cac1628aa9fcf2851bc92e32072` |
| `server/backupPropagation.mjs` | 957 | `91bad962b523cfe18436ac74eae3a2592d2c9a0ac85667cb3783250f7d15a3fa` |
| `server/retentionLifecycle.mjs` | 2029 | `8a321da25568857ac98bc8570b69f73c8650cfb261d8b5c9646975d7465fe9f2` |
| `scripts/tenant-entitlements-contract-tests.mjs` | 2564 | `8368a4ac9c9a4296a45efb3191d98ae4d52704936b9bc24d1e16c9ec8f865274` |
| `scripts/entitlement-enforcement-contract-tests.mjs` | 5304 | `7af9638fd913043bbf0749e9a9584740c6de558f7620025ae8226d1008347e7a` |
| `scripts/notification-dispatcher-contract-tests.mjs` | 3494 | `e5382c8f2eb2e56fcf4e68c963a10aca44ca9dc1e278ac41fe0ace7771903faf` |
| `scripts/notification-preferences-contract-tests.mjs` | 2472 | `6a7cb3200ac24e173bb7e95bbb5657d4bdefe22b91225b6eae95893193b14e64` |
| `scripts/notification-lease-tests.mjs` | 1175 | `a2efb9f9b370d625b0e4269c7a76da2e9a8852113a2403800261b130ca18b5df` |
| `scripts/privacy-export-contract-tests.mjs` | 1278 | `df6a84f476c3bcfb140e4031670f32fca2bb95736542e8e559260f1876d592fb` |
| `scripts/erasure-governance-contract-tests.mjs` | 3250 | `f400b89f3313b9b634142d640dbdbe2670a64966e6c438564f62041ff1bd28d8` |
| `scripts/erasure-lifecycle-safety-tests.mjs` | 6488 | `a929ff939d36243271410f4645fda0206761499950f5e2620e50cae65e7af20c` |
| `scripts/disposable-erasure-executor-tests.mjs` | 5501 | `920f5abea99c778f4ebaaa8125f426089ba6889cb2186b311b9fcb8374857d90` |
| `scripts/holistic-audit-safety-tests.mjs` | 8319 | `8d1b0690a7318c53bd593c7e37f22dd03383df3fd3f66043cab8daa5721c2cbe` |
| `scripts/production-compose-safety-tests.mjs` | 1798 | `eeaccd5bfc834404e084d2670b53ccd79a32bcd9b488339c11f7c15739f8c07d` |

## P2 gap summary

- **No source implementation:** subscription lifecycle, service payments, usage/quotas, platform-wide privacy-thresholded analytics, support tickets/knowledge base, custom domains and dedicated data-region routing.
- **Partial foundations:** plan/feature entitlements, notification inbox/email worker, tenant analytics, MAC seed/count/cleanup, audit log list and personal data-rights workflow.
- **Important controls absent:** MAC tenant-persisted enable/disable and reversible hide/unhide; SMS/push; analytics privacy thresholds; audit filters/export/tamper evidence; metrics/tracing/alerting; actual backup/restore and backup deletion propagation; production erasure/correction and retention automation.
- `backupPropagation.mjs` and `retentionLifecycle.mjs` are read-only preview functions; they do not mutate backup or retention state. A preview contract is not a backup/restore implementation.
- `Tenant.dataRegion` is a metadata field only; it does not route database, object, log or backup storage.

## Full register mapping status

Together, Round113 (26 P0 rows), Round115 (56 P1 rows) and this Round116 report provide an initial source/test crosswalk for **all 97 requirement IDs**. This is not acceptance: each row remains UNVERIFIED — NOT ACCEPTED until implementation completeness, exact tests, clean build and runtime evidence are satisfied. Some rows are explicitly mapped to no source because the capability is absent in Round23.

## Verification boundary

- Round23 offline suite: 246 passed, 0 failed, 0 skipped.
- Corrected isolated Round23 candidate after Round114: 246 passed, 0 failed, 0 skipped; 71 syntax checks pass; zero undefined-symbol diagnostics.
- Runtime preflight 0/15; build blocked by TS2688 missing `vite/client`; npm registry ECONNREFUSED.
- No live MongoDB/API, payment provider, messaging provider, backup/restore, monitoring or production runtime was tested.
- Production remains **NO-GO**.
