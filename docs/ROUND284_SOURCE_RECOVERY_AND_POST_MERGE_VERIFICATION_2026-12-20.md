# Round284 — source recovery revalidation and post-merge verification

**Date:** 20 December 2026  
**Repository:** AMMBureau/ammbureau  
**Audited main commit:** `bc43531c34128e83b76d005ab99f37b15f46f4ad` (PR #219 merge)  
**Release decision:** **PRODUCTION NO-GO**

## PR #219 post-merge verification correction

PR [#219](https://github.com/AMMBureau/ammbureau/pull/219) merged the tab-scoped Discover preference persistence change. A subsequent fresh lookup found the completed push workflows:

| Workflow | Run | Result |
|---|---:|---|
| Frontend build and tests | [50602590473](https://github.com/AMMBureau/ammbureau/actions/runs/50602590473) | PASS |
| Recovery governance, including tenant/privacy contracts | [50602590434](https://github.com/AMMBureau/ammbureau/actions/runs/50602590434) | PASS |

The frontend job installed from the committed lockfile, type-checked and built the preview, and ran frontend contract tests. Governance validated release-gate/module inventory invariants and tenant query/discovery privacy contracts. Round283's post-merge paragraph is corrected on this branch.

## Duplicate PR #221 disposition

PR [#221](https://github.com/AMMBureau/ammbureau/pull/221) was closed as a duplicate of merged PR #219; it was not merged. It had the same five changed paths. Four files were byte-identical to main; the only difference was wording in the accessibility contract test name. Functional implementation and preference tests already match main. Its frontend build/contract and navigation workflows passed, but no additional runtime source change was needed.

## Fresh archive integrity and offline test rerun

| Candidate | ZIP size | SHA-256 | ZIP entries | CRC | Offline tests |
|---|---:|---|---:|---|---:|
| Round20 | 1,317,096 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 244 | PASS | 244/244 |
| Round23 | 1,342,554 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | 250 | PASS | 246/246 |
| Iteration16 | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 176 | PASS | 126/126 |

Total: **616 passed, 0 failed, 0 skipped** across three separate archive-specific suites. These are not one integrated suite and do not prove live runtime behavior.

All three candidate `npm run build` commands were attempted again and stopped before application compilation with `TS2688: Cannot find type definition file for 'vite/client'.` No dependencies were installed and no lockfile was fabricated.

## Round20 / Round23 / Iteration16 path matrix

| Pair | Shared paths | Byte-identical | Divergent | Left-only | Right-only |
|---|---:|---:|---:|---:|---:|
| Round20 vs Round23 | 233 | 231 | 2 | 0 | 6 |
| Round20 vs Iteration16 | 114 | 48 | 66 | 119 | 49 |
| Round23 vs Iteration16 | 114 | 48 | 66 | 125 | 49 |

The normalized union contains 288 paths. The Round23 patch manifest declares exactly three changes: `.env.example`, `package.json`, and new `scripts/erasure-env-config-tests.mjs`. Their sizes and SHA-256 values were independently checked. The Round20 archive hash matches the Round23 manifest's declared parent hash.

This reproduces the Round207/Round244 decision: Round20/Round23 form a close baseline, while Iteration16 is a materially different, smaller application snapshot. Preserve the Round20/Round23 product baseline and port Iteration16 security changes selectively. Do not wholesale overlay Iteration16. The 66 divergent shared paths, 49 Iteration16-only paths and 119 Round20-only paths still require behavior-level integration and tests.

A companion 288-row path/hash matrix was generated. SHA-256: `7bb4cf0b0c23c6925a97f82d80864ed6e2f754fc1e666257fae05cdfc9ec4e76`. It is an audit artifact, not canonical application source.

## Complete 85-archive handoff recheck

The preserved `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip` was materialized and independently inspected:

- Outer size: 88,704,592 bytes.
- Outer SHA-256: `86a89c83fd876396d5eadb708fc816469b84731081b740684976225f20d29171`.
- Internal manifest: 85 nested ZIP archives; total nested archive bytes 90,086,297.
- All 85 nested archives matched their recorded sizes and SHA-256 values and passed ZIP CRC validation; **0 integrity errors**.

This is an earlier archive collection and contains none of the exact later Round68, Round72–76, Round129–131 or Round161–163 payloads. The separate exhaustive 348-entry Library inventory likewise did not locate the distinct Round68 322-file target with SHA-256 `6c8f5c590530de712af8a65976239d2bee12c3a19946a701eb2e8a0961774ad4`. A verification summary and older similarly named archive are not substitutes. Round24–30 verification evidence and Round31–38 patch archives remain distinct lineage items; a missing earlier patch parent prevents assuming sequential replay.

## Remaining integration and release gates

1. Recover exact Round68 322-file archive and Round72–76, Round129–131, Round161–163 payloads.
2. Complete provenance-aware source integration on a dedicated branch; retain Round20 MFA, permissions, moderation, erasure, evidence and notification lease/idempotency behavior, and port only compatible Iteration16 tenant/CSRF/CSP/proxy hardening.
3. Recover and replay the exact Round221 patch bytes; PR #149 remains held because the repository artifact hash differs from the locally replay-tested patch hash.
4. Restore the complete root dependency graph and authentic lockfile, then pass clean install, type-check, frontend/server builds and complete test suites.
5. Run disposable MongoDB/API, authenticated browser E2E and two-tenant negative tests across auth, MFA/session revocation, consent/discovery, audit/outbox, erasure, moderation/evidence, notifications and Wali/introductions.
6. Complete the autonomous-agent lifecycle and MAC/MAD deployment control plane in authenticated staging, including secret vault, provider adapters, environment sync, release orchestration, rollback and backup/restore.

**PRODUCTION: NO-GO.** The 97-requirement register remains **0/97 production-certified**. Never commit credentials, private member data, database connection strings or secret values.
