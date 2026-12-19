# Round39 and Round23 frontend historical checkpoints — 19 December 2026

**Sources:** historical documentation from PRs #93, #95 and #98.  
**Imported documents:** 5.  
**Scope:** candidate comparison and verification evidence only; no application source imported.

## Preserved historical checkpoints

- PR #93: archive inventory, Round23 patch reconciliation and Round165 frontend source comparison.
- PR #95: Round23 candidate verification checkpoint.
- PR #98: Round39 whole-frontend source reconciliation.

A machine-readable manifest records each exact imported path, original Git blob SHA, byte length and source PR.

## Important source-lineage distinction

The 13–14 December reports describe more than one candidate:
- The original Round23 archive is a small patch against its declared Round20 parent. The 19 December Round192 revalidation records 233 shared paths with 231 byte-identical and two differing shared paths (.env.example, package.json), plus six Round23-only recovery/manifest/erasure-default files.
- The Round39 report separately compares a later local Round23/Round38 working candidate (249 files) against a Round20 snapshot and records 14 candidate-only paths and five differing shared paths, including App.tsx, notification dispatch tests and styles.
- The Round23 checkpoint records 246/246 offline candidate tests and the then-current TS2688 build blocker.
- The Round39 report records 260/260 offline candidate tests for its later working candidate, with the same missing vite/client build blocker.

These are different source snapshots and must not be collapsed into one linear history. The Round192 exact-archive revalidation is the authoritative 19 December comparison for the preserved Round20, original Round23 and Iteration16 ZIPs. The older reports remain valuable as historical candidate-delta evidence, not as proof that their later local candidate is canonical or integrated.

## Current repository status

Canonical main now includes the tenant source foundation, member-discovery privacy primitives, preview frontend shell, frontend package lockfile/build workflow, and fail-closed profile-visibility hardening. The complete recovered frontend/backend application is still not integrated. The preview shell is not the product frontend; offline candidate tests do not establish live API/database/browser behavior.

## Remaining work

1. Recover exact later source patch payloads and verify parent hashes; do not treat reports/checksums as source payloads.
2. Reconcile all candidate deltas against Round20/Round23/Iteration16 and subsequent tenant/security/MAC changes.
3. Integrate the complete frontend/backend on a dedicated branch and establish the canonical root dependency graph.
4. Run clean full-project builds, API/database tests, browser E2E, accessibility/localization and authenticated staging.
5. Keep production NO-GO until all acceptance gates pass.
