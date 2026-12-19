# MAC Source Lineage and Reconciliation Register

**Recorded:** 2026-12-19  
**Status:** partial application foundations recovered; complete integrated MAC and real vault remain unverified.  
**Canonical release decision:** NO-GO.

## Purpose

This register prevents earlier MAC work from being lost or incorrectly represented as a complete operational console. It connects the recovered branch evidence to the provider-independent deployment-control-plane architecture. It is an evidence index and reconciliation decision, not an assertion that the candidate code is deployed.

## Verified Git branch lineage

The following public repository branches and commit trees were fetched directly from GitHub:

| Branch | Head commit | Evidence |
|---|---|---|
| `docs/mac-source-audit-round119-20261218` | `93e57e7ff76346097eff297bce5f434cd3a8dd28` | Round119 source audit, reconciliation and recovery reports; 85-archive audit; recovery patch payload fragments |
| `recovery/round118-mac-demo-lifecycle` | `5601e420c19ae7d5458a70fe3be61c5d14e7a9d4` | Round118 demo lifecycle manifest and reconstruction record; Round67 hardening diff; five Round118 patch payload parts |
| `docs/round74-mac-demo-data-lifecycle-hardening` | `da5c8f68ec1b8481b45bcef9b8ef7bfef3f1e3a6` | Round74 demo-data lifecycle remediation evidence |
| `docs/round76-mac-settings-audit-order` | `e247f39e98d29fc7e93b17165576af34b8a81bce` | Round76 audit-before-mutation ordering evidence |
| `docs/round84-mac-atlas-connection-governance` | `dd053cbe021896acce6383f5d2ac47fb062d9b8a` | Round84 MAC-managed Atlas configuration and secret governance |

The Round119 tree contains, among other items:

- `docs/MAC_SOURCE_RECOVERY_AUDIT_2026-12-18.md`
- `docs/recovery/MAC_SOURCE_RECONCILIATION_ROUND119_2026-12-18.md`
- `docs/recovery/MAC_SOURCE_RECOVERY_ROUND119_2026-12-18.md`
- `docs/MAC_MAD_AND_ENVIRONMENT_GOVERNANCE.md`
- `docs/ROUND118_MAC_DEMO_DATA_LIFECYCLE_RECONSTRUCTION_2026-12-09.md`
- `docs/ROUND74_MAC_DEMO_DATA_LIFECYCLE_HARDENING_2026-12-05.md`
- `docs/ROUND76_MAC_SETTINGS_AUDIT_ORDER_2026-12-04.md`
- `docs/ROUND84_MAC_ATLAS_CONNECTION_GOVERNANCE_2026-12-05.md`
- `docs/TELEGRAM_MAC_SECRET_PROVISIONING.md`
- `recovery/evidence/AMMB_Round118_MAC_Lifecycle_Manifest_2026-12-09.json`
- `recovery/patches/ROUND67_TENANT_DEMO_METADATA_HARDENING.diff`
- five segmented Round118 lifecycle patch payloads under `recovery/patches/round23/`.

## What is actually recovered

The Round20/Round23 candidates contain partial MAC application foundations:

- MAC demo-data generation, inventory and batch deletion UI in `src/App.tsx`.
- Platform/tenant administration routes and demo-data inventory, seed and cleanup endpoints in `server/index.ts`.
- Tenant and demo-data metadata controls, role/permission foundations and audit-related behavior.
- Later candidate work records stricter demo-data cleanup ordering, evidence-object deletion, settings audit-before-mutation and tenant metadata protections.

Round42 governance records describe an allowlisted environment-variable catalog, write-only values, encryption at rest and Vercel synchronization as a candidate design. Round84 further specifies that Atlas connection details and credential replacement belong in MAC, with bootstrap secrets held outside the vault they unlock. These are architecture/source-candidate records, not proof of an integrated production vault or live provider synchronization.

## Reconciliation decisions that must be preserved

1. Keep Round20 and Round23 as one provenance group for the selected MAC core files where hashes are identical; do not count them as independent implementations.
2. Do not wholesale replace Round20/Round23 with Iteration16. The inspected Iteration16 frontend/server variants omit corresponding MFA, moderation appeal, step-up and worker/migration flows.
3. Do not discard Iteration16 tenant-context hardening. Explicitly reconcile nested metadata protection, replacement-operation denial, update-pipeline restrictions, insert/upsert stamping and aggregation-stage controls with regression tests.
4. Preserve Round74 demo-data cleanup semantics and Round76 durable audit intent before settings mutation. Destructive cleanup must fail closed if the start audit cannot be persisted and must verify cleanup completion.
5. Preserve Round84 separation between non-secret connection metadata and write-only credentials. Bootstrap secrets must not be stored in the vault they unlock.
6. Replay historical patch chains only against their exact declared parent/source lineage. A later round number or passing offline test count is not sufficient provenance.
7. Do not confuse the preview-shell branch `frontend/recovery-integration-bootstrap` with the Round23 product frontend or MAC implementation.

## Remaining implementation gaps

The inspected candidates and the 85-archive preservation bundle did not establish:

- a complete integrated MAC source module on canonical `main`;
- a verified designated encrypted secret-vault service/API and key lifecycle;
- a durable deployment registry and provider-adapter runtime;
- real Vercel, Namecheap, Bluehost or other provider connections/adapters;
- verified environment/secret synchronization and drift reconciliation;
- an authenticated release orchestration runtime;
- a UI-independent owner provisioning route backed by the real vault;
- Telegram secret provisioning, webhook adapter or shared-agent live routing.

The archive audit is bounded to the preserved evidence set; it does not prove that no separately held deliverable exists elsewhere.

## Required delivery order

| Priority | Work | Acceptance evidence |
|---|---|---|
| P0 | Recover exact MAC source, Round118 payloads and remaining Round72–Round76 lineage | Parent/hash verification, patch replay on clean copies, complete file-level manifest |
| P0 | Complete Round20/Iteration16/security reconciliation | Route, permission, tenant-query/write, MFA, audit and worker regression suite |
| P1 | Integrate the recovered application into a dedicated branch | Full source tree, clean dependency lockfile, reproducible install and build |
| P1 | Implement MAC vault and bootstrap lifecycle | Encryption/key separation, write-only API, MFA step-up, audit failure injection, rotation/revocation |
| P1 | Implement provider-neutral registry and capability contracts | Offline/disconnected planning and deterministic dry-run tests |
| P2 | Implement Vercel, Namecheap and Bluehost adapters by actual capabilities | Mock contract tests, then authorized non-production provider acceptance |
| P2 | Implement scoped configuration sync and release orchestration | Drift, approvals, idempotency, rollback and health verification |
| P2 | Implement UI-independent secure provisioning and Telegram adapter | Test-bot staging, webhook authentication, rotation/revocation and shared-agent E2E |
| P3 | Live authenticated staging and operational drills | Browser/API E2E, tenant isolation, backup/restore, observability and signed release evidence |

## Disconnected-provider contract

MAC must remain useful before a provider account is connected. It may create environments and deployment targets, store non-secret desired configuration, validate workload/provider compatibility, produce deterministic dry-run plans and export redacted checklists. It must not claim connection, readiness or successful deployment. Remote discovery, provisioning, DNS changes, secret synchronization, deployment, rollback and deletion remain blocked until the relevant provider connection and capability are verified.

Provider roles must be modeled separately: a registrar/DNS capability does not imply compute/runtime hosting. Bluehost capabilities must be validated against the selected plan/product; Namecheap domain/DNS support must not be presented as app-hosting support unless independently verified.

## Security invariants

- No credential values in Git, issues, PRs, logs, audit metadata, browser storage or exports.
- Vault values are write-only; reads return metadata only.
- Bootstrap root keys and initial host credentials stay outside the vault they unlock.
- Every privileged mutation uses server-side authorization, MFA step-up, CSRF/origin protection where cookie-authenticated, rate limits, durable audit intent and completion/failure reconciliation.
- Unknown provider capabilities fail closed.
- Dry runs have no remote side effects.
- Tenant and environment scoping is enforced server-side, never trusted from browser-supplied identifiers.
- Production remains NO-GO until the complete runtime and deployment acceptance gates pass.

## Current verified boundary

This register is documentation-only. It does not integrate candidate application source, provision secrets, connect provider accounts, change DNS, deploy workloads, register Telegram webhooks or modify production data. The rebuilt Round186 Round20-derived recovery candidate has 266 offline tests passing; its production build remains blocked by missing `vite/client` type definitions. The candidate ZIP binary itself has not been transferred into GitHub, and the complete application remains unintegrated on canonical `main`. These facts do not constitute live runtime acceptance.
