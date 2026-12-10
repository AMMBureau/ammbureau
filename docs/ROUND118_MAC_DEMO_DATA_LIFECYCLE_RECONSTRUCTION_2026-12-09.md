# AMMB Round118 — MAC Demo-Data Lifecycle Reconstruction

Date: 2026-12-09  
Parent: verified Round23 candidate archive  
Status: **CANDIDATE-ONLY — NOT INTEGRATED INTO CANONICAL MAIN**  
Production decision: **NO-GO**

## Executive summary

Round118 is a newly authored reconstruction from the verified Round23 source candidate. It does not claim to replay the missing historical Round72–Round76 patch chain. The patch adds persisted tenant-level MAC controls for demo generation and visibility, query/aggregation filtering for hidden demo records, stricter audit ordering for MAC changes, schema-driven cleanup discovery, encrypted evidence-object deletion before metadata deletion, cleanup verification and UI step-up handling.

The isolated patch replays cleanly onto a fresh Round23 extraction. Offline contract tests and JavaScript syntax checks pass. Full build and runtime acceptance remain blocked by missing dependencies and infrastructure. This work is **not production-ready** and is **not present in canonical `main`**.

## Operational classification

| Component | Status | Evidence / boundary |
|---|---|---|
| Round118 patch artifact and manifest | FULLY OPERATIONAL as recovery artifacts | Exact parent, patch, candidate archive and changed-file SHA-256 values recorded. Clean replay verified. |
| MAC generation enable/disable control | PARTIALLY OPERATIONAL — CANDIDATE ONLY | Tenant-persisted setting, API, deployment kill-switch combination and UI control implemented; live MongoDB/API/browser behavior not tested. |
| MAC hide/show control | PARTIALLY OPERATIONAL — CANDIDATE ONLY | Tenant visibility flag filters tenant queries and aggregations; authorized MAC routes bypass visibility; runtime/negative tests pending. |
| MAC cleanup inventory | PARTIALLY OPERATIONAL — CANDIDATE ONLY | Schema-driven model discovery; authentication-token inventory includes batch-tagged and account-linked tokens. |
| MAC cleanup evidence handling | PARTIALLY OPERATIONAL — CANDIDATE ONLY | Validates 48-hex storage keys, deletes encrypted evidence objects before metadata, checks remaining records. Requires private-storage runtime tests. |
| MAC audit ordering | PARTIALLY OPERATIONAL — CANDIDATE ONLY | Strict intent and completion audit writes for settings, seed and cleanup. Not transactionally coupled to every mutation; partial-failure reconciliation remains required. |
| Nikah checklist schema identifier | FULLY OPERATIONAL in isolated candidate only | Corrected `NikahChecklistSchema` reference to declared `ChecklistSchema`; not integrated into canonical app source. |
| Canonical AMMB application | NOT OPERATIONAL | `main` still lacks application source tree and dependency lockfile. |
| Build/runtime/browser acceptance | BLOCKED / NOT VERIFIED | Build blocked by missing `vite/client`; runtime preflight 0/15; no MongoDB or browser E2E. |

## Implementation details

1. Added `Tenant.demoDataEnabled` (default `false`) and `Tenant.demoDataVisible` (default `true`).
2. Demo generation now requires both the tenant setting and the existing deployment-level `DEMO_DATA_ENABLED` gate. Production still requires `DEMO_DATA_ENABLED=true` and the explicit `SEED_SYNTHETIC_DEMO_DATA` confirmation.
3. Added a step-up-protected `PATCH /api/platform/demo-data/settings` endpoint. It validates strict boolean inputs and persists intent/completion audit records around the settings mutation.
4. Added MAC UI controls to enable/disable generation and reversibly hide/show demo records. Seed, cleanup and setting changes use the existing step-up challenge flow.
5. Extended tenant AsyncLocalStorage context with demo visibility. Tenant query middleware and aggregation middleware exclude demo records when hidden. Only authenticated/authorized MAC inventory, seed and cleanup routes receive the explicit hidden-data bypass.
6. Authentication and token recovery lookups explicitly retain access to identity records while ordinary application data queries honor hidden visibility.
7. Replaced the manually maintained cleanup list with schema-driven discovery of tenant-owned models carrying `tenantId`, `demoBatchId` and `isDemoData`. Audit logs and erasure legal-hold/plan/receipt records are explicitly excluded and retained; AuthToken is handled separately.
8. Cleanup includes moderation cases, appeals and evidence. It validates evidence storage keys, deletes encrypted evidence objects before metadata, deletes batch-tagged and account-linked auth tokens, and returns `DEMO_CLEANUP_INCOMPLETE` if tagged records remain.
9. Seed and cleanup write strict intent/completion audit events. A failed intent write prevents the corresponding mutation. A failed completion write leaves the prior intent event for reconciliation and does not report success.
10. Corrected the Round23 Nikah checklist schema identifier and fixed an invalid `ErrorOptions.cleanupError` property discovered by the TypeScript-focused scan.
11. Updated contract tests for schema-driven demo-model discovery and the new visibility/audit/cleanup rules.

## Exact artifacts and provenance

- Parent Round23 archive SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`
- Round118 patch SHA-256: `75231d450d2f0e3b20fbdaf6c25662369e29cdd68e22b0ee4e067295bcd98163`
- GitHub-friendly compressed patch representation: `round118-mac-demo-lifecycle.patch.gz.b64.part01` through `.part05` (concatenate in numeric order, then base64-decode and gzip-decompress); SHA-256 `f34f1aa3b7960d8596e9aee7b7d1a5757d316588c1273cf8e64330c1f8d78229`. Decode base64, decompress gzip, then apply with `git apply`.
- Round118 candidate ZIP SHA-256: `1d251dcaa08adce71c715c0e5cac9a8ac78905c2f99071c7be91609526e723c5`
- Changed files: 11, with parent and candidate SHA-256 values in `AMMB_Round118_MAC_Lifecycle_Manifest_2026-12-09.json`.
- Patch was applied with `git apply --check` and `git apply` to a fresh extraction of the Round23 archive; replay succeeded.

## Verification results

| Check | Result | Interpretation |
|---|---:|---|
| Offline contract suite | **254 passed, 0 failed, 0 skipped** | Static/offline contracts only; not live application tests. |
| JavaScript syntax | **71 passed, 0 failed** | All `.mjs`/`.js` files passed `node --check`. |
| TypeScript syntax/undefined-focused scan | **0 matching parse/undefined diagnostics** | 252 total diagnostics remain due unavailable packages and type declarations; this is not a full typecheck. |
| Patch replay | **Passed** | Cleanly applied to a fresh Round23 extraction; replayed candidate passed 254 tests and 71 syntax checks. |
| Full build | **Blocked** | `TS2688`: missing `vite/client` type definitions. |
| Runtime preflight | **0/15 passed; 15 blocked** | Dependencies, lockfile, Docker/Podman, MongoDB tools, ClamAV and npm registry connectivity unavailable. |
| MongoDB/API runtime and browser E2E | **Not verified** | No disposable database or browser acceptance environment. |

## Remaining limitations and release gates

- The historical Round72–Round76 patch bytes were not recovered. Round118 is a newly named reconstruction from Round23, not historical replay.
- The patch remains isolated and must not be treated as integrated into `main` or deployed.
- Full TypeScript typecheck/build cannot pass until dependencies and `vite/client` definitions are available.
- Hide/show must be tested against every tenant-owned query, aggregation, background worker, raw collection access and API route in a live disposable MongoDB environment.
- MAC settings, step-up, tenant boundaries, seed idempotency, cleanup crash/retry, malformed evidence keys, missing evidence objects, auth-token cleanup, retained governance records and preservation of non-demo data require live integration and browser tests.
- Strict audit writes are not yet a transactional outbox for all data changes. A mid-cleanup failure may leave partial deletion; the start audit remains, and retry/reconciliation is required.
- Branch protection and production deployment remain unverified.

## Next execution order

1. Preserve this patch and manifest as an immutable Round118 candidate.
2. Restore a trusted dependency install and lockfile, then run full TypeScript checks and build.
3. Provision disposable MongoDB and private evidence storage; run two-tenant MAC/API/browser tests including hidden visibility, enable/disable, cleanup, retries and non-demo preservation.
4. Reconcile audit intent/completion with a durable transactional outbox or equivalent recoverable state machine.
5. Only after independent review, integrate the selected full application source through a dedicated PR. Do not cherry-pick this patch onto `main` while the canonical app source is absent.

**Release decision: PRODUCTION NO-GO.** This is a candidate-only improvement, not a live operational release.