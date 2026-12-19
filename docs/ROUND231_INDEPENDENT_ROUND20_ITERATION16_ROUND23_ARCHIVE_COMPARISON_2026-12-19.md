# Round231 — Independent Round20 / Iteration16 / Round23 archive comparison

**Date:** 19 December 2026  
**Purpose:** Record a fresh byte-level comparison of preserved candidate ZIPs. This is a provenance and reconciliation report, not authorization to import either candidate into canonical `main`.

## Exact archive inputs and integrity

| Candidate | Preserved Library archive | Files inspected | SHA-256 | ZIP CRC |
|---|---|---:|---|---|
| Round20 extracted source candidate | `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip` | 235 entries (233 source files + 2 recovery metadata files) | `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e` | PASS |
| Iteration16 recovery | `AMMBureau_iteration16_recovery_2026-11-29.zip` | 163 files | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | PASS |
| Round23 candidate overlay | `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip` | 239 files | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | PASS |

All three ZIPs were independently opened, fully CRC-tested (`ZipFile.testzip()` returned no corrupt entry), and SHA-256 hashed in this run. The Round20 ZIP hash matches the nested source archive hash recorded in its manifest provenance. The Round23 ZIP is an overlay on the Round20 base, not an independent replacement baseline.

## Round20 versus Iteration16 — normalized source comparison

Round20 recovery metadata (`SOURCE_FILE_MANIFEST.json` and `RECOVERY_CANDIDATE_NOTICE.md`) is excluded from source-path counts. Iteration16's archive-root prefix is normalized before comparison.

| Measure | Result |
|---|---:|
| Round20 source files | 233 |
| Iteration16 source files | 163 |
| Shared normalized paths | 114 |
| Shared paths byte-identical | 48 |
| Shared paths byte-divergent | 66 |
| Round20-only paths | 119 |
| Iteration16-only paths | 49 |

**Decision:** no whole-tree overlay, no timestamp-based winner, and no direct canonical integration. Each divergent path requires semantic review, security-control comparison, and focused tests. Unique-path inventories must also be considered so that Iteration16-only controls are not silently omitted.

### High-priority divergent files

The following shared application files are byte-different between the two candidates and require source-level review before integration.

| Path | Round20 SHA-256 | Iteration16 SHA-256 |
|---|---|---|
| `server/index.ts` | `0e00d003725faf2ef461b97b289eb599cade47aba7988dfc9dd16d2eb32eeda0` | `4f89acd9d068ba6387f8b16af0d38dabfa1f91f1e6dd81be770a129c130d3522` |
| `server/security.mjs` | `35b960fd9c1150567b577c96c2cebe7584c03f1db4a86e4fe389a01e2d521aef` | `00664d7ea9e0905a3d31542fcc8ec388ce35161001fe2f10cfa631901a8196d3` |
| `server/authorization.ts` | `fadab0457e1310f82bf71fa28fd9a518389fbc502102733f525153dfd9ff67ff` | `0e83b554290f8217d40845a11b2ebf87fd52c16cc824a5457667c3211c59c742` |
| `server/tenantContext.ts` | `4275596bf8cf7712251e19e2739daeeb8a82246934e4f5f76fe8761035ed552b` | `332717aba74c8c8d38f37bc53bc9517aafe75c94d1e5c6a91893a57c6283d122` |
| `server/validation.ts` | `2843f92580bb32b5a1555bc13e717ff139f8ef99637d46380e355bc2aee6142b` | `ab2f5f5d6814e77a740661aabcd1990c9363f55739e732280b0fe7aabd0bcbc5` |
| `src/App.tsx` | `e55c5dd16207d0d931abd635fd2d25c27200d5b0d79a2bb7a682205dafa82c3f` | `50351a39d68451fefea83a5696edf5a0c8dd45ef45cf1e2fb0e32ab189d6afc6` |
| `src/lib/api.ts` | `344cc0472fdf12d8dfa893fb0a7e691c92915b0b6a0e802da8f28d5dbfafce17` | `291338400f1b9f814f21c4e6ccd36e51c07a40608054ca6a7198fb74957bd7fb` |
| `package.json` | `c7e174233111d3342ee8dac83200e2b5976f4562146d9762c3f5136ee93e77f5` | `ebd5805892356ba205c3a19926a7cfa46bdd7d53119bb71e0503275faddcfb76` |
| `.env.example` | `01494b157821921610535145cf5555ed1096385f8e10dd0e504957ad243d0a83` | `4fc058fb4f80a8bfe83322611eac6f74a5b906526f6b56fe139a512dccc6d670` |

This is a priority subset, not a substitute for the full 66-path comparison. The complete candidate archives remain the byte-level source of truth for every path and hash.

## Iteration16-only security and runtime additions

The 49 Iteration16-only paths include security controls and regression assets not present in the Round20 source snapshot, including:

- CSRF contract tests.
- Proxy-hardening and security-header contract tests.
- Rate-limit contract tests.
- Public-discovery projection and member-privacy modules/tests.
- Tenant-aggregation guard modules/tests.
- Active data-rights, verification and Wali relationship index preflights.
- Registration security tests and source-audit tooling.
- Iteration16 CI workflow and release-readiness evidence.

These are source paths and test assets, not proof that all runtime controls are complete. They must be mapped into the selected candidate with their dependencies and tests before source integration.

## Round23 overlay delta against Round20 base

Fresh file-by-file comparison of the extracted Round23 candidate against the Round20 candidate found:

- 2 changed existing files: `.env.example` and `package.json`.
- 4 added files: `ROUND23_PATCH_MANIFEST.json`, `docs/ROUND22_DOCUMENTATION_ROADMAP_MODULE_RECONCILIATION_2026-12-02.md`, `docs/ROUND23_ERASURE_ENV_DEFAULTS_REMEDIATION_2026-12-02.md`, and `scripts/erasure-env-config-tests.mjs`.
- 0 removed files.

| Changed file | Round20 SHA-256 | Round23 SHA-256 |
|---|---|---|
| `.env.example` | `01494b157821921610535145cf5555ed1096385f8e10dd0e504957ad243d0a83` | `056964bd1b3681ceb28d65342ab7f618d9c17d6248e371e3438a35e306d83887` |
| `package.json` | `c7e174233111d3342ee8dac83200e2b5976f4562146d9762c3f5136ee93e77f5` | `c4f2e5cfe6db76febd08e7997fcd0f68a4c850efe7785e254eb151c8bcbdd500` |

The Round23 patch manifest records the intended three-file patch (`.env.example`, `package.json`, and `scripts/erasure-env-config-tests.mjs`) while preserving the original Round20 source manifest. The additional Round22/23 documentation files are also present in the extracted candidate archive.

## Static security and feature drift observations

A targeted source read of the shared divergent files and Iteration16-only modules shows why neither candidate can safely replace the other wholesale. These are static source observations, not live security verification.

| Area | Round20 candidate | Iteration16 candidate | Reconciliation implication |
|---|---|---|---|
| Reverse-proxy trust | `server/index.ts` sets Express trust proxy to one hop unconditionally. | Trust proxy is enabled only when `TRUST_PROXY === '1'`. | Prefer explicit deployment opt-in only after confirming the actual proxy topology and trusted-hop count. |
| Browser-cookie CSRF | Cross-origin Origin rejection exists, but no CSRF middleware was found in the inspected `server/index.ts`. | Adds a CSRF check for cookie-authenticated POST/PUT/PATCH/DELETE requests, validating request Origin. | Preserve and test the Iteration16 CSRF behavior; verify origin, missing-Origin and bearer-token cases with browser/API integration tests. |
| Request throttling | Imports and configures a fixed-window limiter for authentication, appeal, report and Wali invitation routes. | No corresponding route limiter import was found in the inspected entrypoint. | Preserve the Round20 limiter coverage while reconciling proxy-aware client-IP trust and per-tenant keys. |
| MFA | Imports TOTP generation/verification and exposes MFA setup route(s). | Those TOTP imports/routes were not present in the inspected entrypoint. | Do not lose Round20 MFA flows while restoring Iteration16 hardening. |
| Member discovery privacy | The inspected Round20 entrypoint did not import the Iteration16 projection helpers. | Imports `projectDiscoverableMember` and `escapeDiscoveryFilter` for member discovery. | Carry the privacy projection and filter escaping into the integrated discovery route and test field-level disclosure. |
| Moderation and erasure lifecycle | Includes later moderation appeal workflows and erasure policy/preview foundations. | The inspected Iteration16 entrypoint predates those imports/routes. | Preserve later workflow capabilities while reapplying Iteration16 security controls. |
| Audit persistence | Both inspected entrypoints use an audit helper that catches `AuditLog.create` failures. | Same fail-open pattern is visible. | Neither candidate alone resolves the fail-closed audit / transactional outbox issue; keep that separate P1 remediation. |
| Tenant demo metadata | Round20 stamps demo metadata on newly saved docs only when a demo batch is present; its insertMany hook stamps when a demo batch exists. | Iteration16 explicitly overwrites demo metadata from trusted context for new saves and insertMany rows, preventing caller-supplied synthetic tags. | Reconcile server-owned demo metadata semantics without weakening tenant aggregation/update guards. |

### Focused reconciliation order

1. Start from the later Round20-derived functional baseline only as a candidate, not as an approved canonical tree.
2. Port Iteration16's opt-in proxy trust, cookie-CSRF middleware, member privacy projection/filter escaping, tenant aggregation guard and related tests with dependency-aware review.
3. Retain Round20's rate limiting, MFA, moderation/appeal and erasure lifecycle capabilities; adapt them to the hardened request and tenant context.
4. Replace fail-open audit persistence with an independently reviewed fail-closed/outbox design; do not assume either historical version is safe.
5. Resolve demo-data tagging semantics and add tests for caller-supplied metadata, save, insertMany, bulk operations and cleanup completeness.
6. Run focused candidate tests plus disposable API/MongoDB security tests before any import to canonical source.

## Required next integration sequence

1. Freeze these three input archives by their recorded SHA-256 values; do not mutate originals.
2. Resolve all 66 shared-file divergences path by path, prioritizing server entrypoint, security, authorization, tenant context/query controls, models and frontend.
3. Review all 49 Iteration16-only files and map each required security/runtime control to the selected source tree; preserve historical audit documents separately.
4. Replay the Round23 overlay only against its declared Round20 base and verify every file against `ROUND23_PATCH_MANIFEST.json`.
5. Run the full offline suite and clean dependency installation/build on an isolated integration branch; then run disposable MongoDB/API, tenant-isolation, CSRF, authorization, privacy and browser tests.
6. Keep canonical `main` unchanged until branch protection is enabled and integration review/tests pass.

## Scope and release gate

This report does not merge application source, prove live API/database behavior, or resolve all semantic conflicts. The current GitHub repository still does not contain the complete recovered application tree. `main` branch protection is currently disabled. **Production remains NO-GO.**
