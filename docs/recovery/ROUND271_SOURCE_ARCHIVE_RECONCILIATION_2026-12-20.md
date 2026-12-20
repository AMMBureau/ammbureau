# Round271 — independently reproduced source archive reconciliation

**Date:** 20 December 2026  
**Repository base:** `3495907da8a2658b3aedadc78cd54f2df661bf31`  
**Scope:** Round20, Round23 overlay and Iteration16 preserved candidate ZIPs. No candidate source was overlaid into canonical `main`.

## 1. Archive identity and integrity

The three Library archives were materialised to an isolated workspace. Their byte lengths, SHA-256 values and ZIP CRC checks were independently recomputed.

| Candidate | Bytes | SHA-256 | ZIP CRC |
|---|---:|---|---|
| Round20 | 1,317,096 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | pass |
| Round23 | 1,342,554 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | pass |
| Iteration16 | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | pass |

Normalized file counts: Round20 **233**, Round23 **239**, Iteration16 **163**.

## 2. Round20 / Iteration16 reconciliation

Path-level comparison produced:
- Shared paths: **114**
- Byte-identical shared paths: **48**
- Divergent shared paths: **66**
- Round20-only paths: **119**
- Iteration16-only paths: **49**

The 66 divergent paths include security-critical and product-critical files such as `src/App.tsx`, `server/index.ts`, `server/tenantContext.ts`, `server/security.mjs`, `server/authorization.ts`, `server/validation.ts`, member/account/request models, notification services and package/config files. These are not safe to resolve by timestamp or whole-tree overlay. The accompanying CSV records SHA-256 and byte size for every normalized path in all three candidates and explicit identical/divergent/only classifications.

## 3. Round23 overlay verification and correction

Round23 contains all **233** Round20 paths. Of those, **231** are byte-identical; two differ:
- `.env.example`: Round20 SHA-256 `01494b157821921610535145cf5555ed1096385f8e10dd0e504957ad243d0a83`; Round23 SHA-256 `056964bd1b3681ceb28d65342ab7f618d9c17d6248e371e3438a35e306d83887`.
- `package.json`: Round20 SHA-256 `c7e174233111d3342ee8dac83200e2b5976f4562146d9762c3f5136ee93e77f5`; Round23 SHA-256 `c4f2e5cfe6db76febd08e7997fcd0f68a4c850efe7785e254eb151c8bcbdd500`.

Round23 has six additional paths: `RECOVERY_CANDIDATE_NOTICE.md`, `ROUND23_PATCH_MANIFEST.json`, `SOURCE_FILE_MANIFEST.json`, `docs/ROUND22_DOCUMENTATION_ROADMAP_MODULE_RECONCILIATION_2026-12-02.md`, `docs/ROUND23_ERASURE_ENV_DEFAULTS_REMEDIATION_2026-12-02.md`, and `scripts/erasure-env-config-tests.mjs`. The Round23 patch manifest identifies three code/config changes (.env.example, package.json, test); the other three are candidate notice/manifests/documentation. The original source manifest remains preserved unchanged. The six-file count is an archive inventory observation, not a change to the declared three-file patch payload.

## 4. Offline test reproduction

Executed with Node v22.16.0 and npm 10.9.2 in the isolated extracted candidates:
- Round20: `npm run test:offline` — **244 passed, 0 failed**.
- Round23: `npm run test:offline` — **246 passed, 0 failed**.
- Iteration16: `npm run test:offline` — **126 passed, 0 failed** across its four sequential Node test invocations (102 + 9 + 6 + 9).

These are candidate-specific offline contract tests. They are not integrated application tests, browser E2E, live database/API tests or production acceptance.

## 5. Build verification

Executed `npm run build` separately in all three extracted candidate trees. All three stopped at TypeScript error **TS2688: Cannot find type definition file for 'vite/client'**. No dependency install or lockfile generation was attempted; no authentic root lockfile was present in the candidate archives. The prior build blocker is therefore reproduced, not resolved.

## 6. Integration decision

**No source overlay was applied to main.** The 66 divergent Round20/Iteration16 paths include bootstrap, auth, tenant isolation, consent/privacy, request concurrency, notifications and the monolithic frontend. The candidates require function/contract-level review, route/API mapping, dependency reconciliation and a clean build/runtime harness before selecting code. Existing canonical tenant/privacy foundations must be reconciled with candidate versions rather than replaced wholesale.

Next safe sequence:
1. Build a per-path keep/port/adapt/reject decision register for the 66 divergent paths, beginning with auth, tenant context, consent/privacy, concurrency and audit/outbox.
2. Reconcile Round20 + Round23 overlay with Iteration16 and every available later security patch.
3. Independently validate Round129–131 and Round161–163 payloads; do not infer payload existence from summaries.
4. Recover the distinct Round68 322-file archive or record exact unavailable evidence; a Round68 summary is not the archive.
5. Assemble an isolated candidate with a complete provenance manifest; restore authentic dependencies and a lockfile only through a trusted reproducible install.
6. Run full unit/contract/build, disposable MongoDB/API, tenant-negative, security, browser E2E and backup/restore acceptance before a source integration PR.

## 7. Release status

**PRODUCTION: NO-GO.** This round materially advances archive identity and source-lineage evidence but does not integrate the application or certify a live runtime. Keep secrets and real member data out of Git.
