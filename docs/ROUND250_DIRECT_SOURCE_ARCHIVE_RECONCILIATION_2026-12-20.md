# Round250 — direct source archive reconciliation revalidation

Date: 20 December 2026  
Canonical repository: `AMMBureau/ammbureau`  
Review base: `2f6adc0c7fbe956d2ea0bcf75e92f320169a9969`  
Release decision: **PRODUCTION NO-GO**

## Purpose

This report records fresh, byte-level inspection of the original Round20, Round23 and Iteration16 ZIPs materialised from the project Library. It is an evidence update, not a declaration that these snapshots are reconciled or integrated into canonical `main`.

## Archive integrity and provenance

| Artifact | Size | SHA-256 | ZIP entries | CRC |
|---|---:|---|---:|---|
| `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip` | 1,317,096 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 244 | PASS |
| `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip` | 1,342,554 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | 250 | PASS |
| `AMMBureau_iteration16_recovery_2026-11-29.zip` | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 176 | PASS |

Round20 SHA-256 matches the archive manifest. Round23 SHA-256 matches the Round23 checksum register. Iteration16 checksum is calculated from the materialised archive; no independent prior checksum entry was located in the inspected records, so this is an integrity fingerprint, not an independently corroborated source identity.

## Round23 overlay verification

The Round23 `SOURCE_FILE_MANIFEST.json` declares the Round20 source archive hash above. All 233 actual Round20 files were present in the Round23 candidate and matched their original byte sizes and SHA-256 hashes. The manifest contains one additional `RECOVERY_CANDIDATE_NOTICE.md` entry, which is an added recovery notice rather than a Round20 source file.

All three entries in `ROUND23_PATCH_MANIFEST.json` were independently verified:

| Path | Size | SHA-256 |
|---|---:|---|
| `.env.example` | 2,282 | `056964bd1b3681ceb28d65342ab7f618d9c17d6248e371e3438a35e306d83887` |
| `package.json` | 5,639 | `c4f2e5cfe6db76febd08e7997fcd0f68a4c850efe7785e254eb151c8bcbdd500` |
| `scripts/erasure-env-config-tests.mjs` | 1,003 | `5cf77d67d8373171d7893e3706cee2e72fddd873a65f878d5d77a1f64fba7872` |

This establishes an exact Round20 base plus a verified three-file Round23 overlay. It does not imply that the Round23 candidate is the complete latest application source.

## Round20 versus Iteration16 path comparison

After normalising each archive's single wrapper directory, the comparison found:

- Round20 files: **233**
- Iteration16 files: **163**
- Shared normalized paths: **114**
- Shared paths byte-identical: **48**
- Shared paths with divergent bytes: **66**
- Round20-only paths: **119**
- Iteration16-only paths: **49**

The 66 divergent paths are not safely resolved by archive date or by choosing one snapshot wholesale. They include documentation, dependency/runtime configuration, API/server implementation, security, tenancy, privacy, models, UI and tests.

Examples requiring explicit decisions:

- `server/index.ts` differs materially in size and content; it contains the application route surface and cannot be replaced without route/authorization parity review.
- `server/tenantContext.ts`, `server/security.mjs`, `server/authorization.ts`, `server/validation.ts`, `server/models/Member.ts`, `server/models/WaliRelationship.ts`, `server/models/NotificationOutbox.ts`, `server/models/Account.ts`, `server/models/Report.ts`, `server/models/VerificationCase.ts` and `server/models/DataRightsRequest.ts` all diverge.
- `package.json`, `compose.yml`, `nginx.conf` and `.env.example` diverge and must be treated as a coherent dependency/deployment/security set.
- `src/App.tsx` and `src/lib/api.ts` diverge; neither frontend snapshot can be declared canonical from file size or archive recency alone.

### Test command coverage finding

The Round20 offline command runs a broad set of suites, including tenant boundary/query safety, MFA crypto, route authorization audit, moderation workflow/evidence, live HTTP security contracts, erasure governance/lifecycle and many later atomicity/compensation contracts.

Iteration16's `test:offline` script is materially different: it chains a smaller set of contract groups (126 total test cases across the invoked suites in this execution). It adds specific proxy-hardening, tenant-aggregation-guard, bootstrap-registration-security and member-discovery privacy suites, but no longer invokes a number of Round20 suites by their previous names. A lower total alone is not a quality verdict; the exact missing/renamed test coverage must be mapped before any suite is removed or declared superseded.

The Iteration16 package build script also copies only three named `.mjs` files into `dist-server`, while Round20 copies `server/*.mjs`. This is a packaging difference requiring a complete import/reference audit before adoption.

## Fresh offline verification

Executed `npm run test:offline` from each extracted candidate using Node v22.16.0, without installing dependencies or accessing the network:

| Candidate | Result | Scope |
|---|---:|---|
| Round20 | **244 passed, 0 failed, 0 skipped** | Round20 archive only |
| Round23 | **246 passed, 0 failed, 0 skipped** | Exact Round20 base plus verified Round23 patch |
| Iteration16 | **126 passed, 0 failed, 0 skipped** | Iteration16 archive only; sum across its chained test commands |

These are offline contract/unit tests. They do not prove a full TypeScript/Vite build, MongoDB/API runtime, tenant isolation in a running system, authenticated browser flows, deployment or staging acceptance.

## Reconciliation decision

1. **Use Round20 as a reproducible broad baseline for review only**, because its original archive hash is independently anchored and its complete offline suite reproduces.
2. **Apply Round23 only as its exact three-file overlay** to that Round20 baseline; the source and patch manifests validate.
3. **Do not wholesale overlay Iteration16.** Its 66 divergent shared paths include core security and application files, and its offline command does not preserve the full Round20 suite invocation.
4. Create a per-path decision register for all 66 divergent paths. Each decision must record selected source, rationale, before/after hashes, dependent files, tests retained/added, reviewer and status. Port security hardening selectively only after its full call graph, API contract and negative tests are understood.
5. Keep the 119 Round20-only and 49 Iteration16-only paths inventoried. One-sided presence is not automatic evidence that a file should be copied; check its feature ownership and dependencies.
6. Reconcile package/deployment manifests as one coherent unit, then generate a lockfile only after a successful clean dependency install.
7. Import the reviewed candidate on a dedicated integration branch; do not overwrite `main` or claim production readiness before build, runtime, browser and security acceptance.

## Outstanding acceptance gates

- Full semantic reconciliation of the 66 divergent shared paths and classification of one-sided paths.
- Complete recovered frontend and backend integration on a review branch.
- Reproducible dependency install, lockfile, typechecks and client/server build.
- Live disposable MongoDB/API tests, including two-tenant negative tests for database, storage, jobs, exports and audit.
- Route-by-route authentication, MFA/step-up, RBAC, CSRF, privacy/consent, moderation and erasure lifecycle tests.
- All 97 requirement rows linked to exact integrated source and passing acceptance evidence.
- MAC/MAD secure provisioning, autonomous agent lifecycle, Telegram integration.
- Authenticated browser E2E, staging, backup/restore and deployment security verification.

**Production remains NO-GO.** No archive snapshot, candidate-only test suite or documentation PR is a substitute for these acceptance gates.
