# AMMB Frontend Source Comparison — Round165

**Date:** 13 December 2026  
**Purpose:** Establish a reproducible, path-level comparison of two directly recovered frontend source snapshots before source integration.

## Evidence inspected

| Snapshot | Archive | App source | Bytes | SHA-256 |
|---|---|---|---:|---|
| Iteration16 | `AMMBureau_iteration16_recovery_2026-11-29.zip` | `AMMBureau_iteration16_workspace/src/App.tsx` | 80,969 | `50351a39d68451fefea83a5696edf5a0c8dd45ef45cf1e2fb0e32ab189d6afc6` |
| Round20 | `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip` | `src/App.tsx` | 101,960 | `e55c5dd16207d0d931abd635fd2d25c27200d5b0d79a2bb7a682205dafa82c3f` |

Both ZIPs were extracted and their exact App.tsx UTF-8 bytes hashed. These hashes are for the extracted source files, not the ZIP containers.

## Directly observed page identifiers

Extracted from literal `page === '...'` checks. These are source-level branches, not proof of complete functionality or runtime acceptance.

| Page | Iteration16 | Round20 |
|---|:---:|:---:|
| audit | Yes | Yes |
| chapters | Yes | Yes |
| discovery | Yes | Yes |
| events | Yes | Yes |
| introductions | Yes | Yes |
| mac | Yes | Yes |
| mad | Yes | Yes |
| moderation | No | Yes |
| overview | Yes | Yes |
| platform | Yes | Yes |
| profile | Yes | Yes |
| reports | Yes | Yes |
| services | Yes | Yes |
| verification | Yes | Yes |
| wali | Yes | Yes |

Round20 adds the `moderation` page branch relative to the Iteration16 page-identifier set. Its App.tsx is 20,991 bytes larger. File size is not a completeness or quality metric.

## Shared frontend structure

Both App.tsx files import React `useEffect`/`useState`, a local `./lib/api` client, tenant slug helpers from `./lib/tenant`, and Lucide icons. Round20 additionally imports `ShieldAlert` and `Gavel`; this is consistent with the added moderation surface but does not certify its workflows.

Round20 archive contains:
- `src/App.tsx`
- `src/main.tsx`
- `src/styles.css`
- `src/styles/tokens.css`
- `src/lib/api.ts`
- `src/lib/apiPathSafety.mjs`
- `src/lib/apiPathSafety.d.mts`
- `src/lib/tenant.ts`
- `src/components/EmptyState.tsx`
- `src/components/StatCard.tsx`
- `src/components/StatusBadge.tsx`

This is a focused file listing, not a claim that all UI assets or dependencies are present.

## Round20 candidate verification performed in this turn

The exact Round20 archive was extracted into an isolated temporary workspace using Node v22.16.0.

- `npm run test:offline`: **244 passed, 0 failed, 0 skipped** (Node test runner; no npm dependencies required by this command).
- `npm run build`: **blocked** at TypeScript with `TS2688: Cannot find type definition file for 'vite/client'`.
- No project lockfile was present in the extracted candidate.
- No dependency install was attempted; no lockfile was fabricated.

These are candidate-local offline contract results. They do not establish a Vite production build, browser behavior, API/database runtime, or production acceptance.

## Integration decision

1. Do not import either App.tsx directly into canonical `main`. The snapshots differ materially and have not been reconciled against every later patch, API contract or authorization rule.
2. Treat Round20 as the later of these two inspected snapshots for further review, not as an automatically approved canonical baseline.
3. Reconcile every frontend file against Round23 and subsequent verified increments. Preserve patch order and reject blind archive overlays.
4. Map each page to API endpoints, DTOs, server permissions, consent gates, tenant/chapter scope, error states and browser acceptance tests.
5. Role selectors are previews only. Real navigation visibility must derive from authenticated server-issued permissions; frontend hiding is not authorization.
6. Do not enable destructive erasure or external payment, messaging, call, media or provider actions until server-side safeguards and integrations are verified.
7. Transfer reconciled source to a dedicated integration branch and run clean lockfile-based installation, TypeScript/Vite build, component tests, browser E2E and tenant-boundary negative tests.

## Known release blockers

The latest repository recovery status records that canonical application source is not integrated, the dependency-backed build is blocked by missing dependencies/ `vite/client`, a lockfile is unavailable, and live API/MongoDB/browser E2E verification has not passed. Local candidate offline-test counts are not canonical-repository or production acceptance evidence.

**Release status: NO-GO.** This report is a source comparison and integration decision record only. It does not claim application code has been integrated, built, deployed or production-verified.

## Next checkpoint

Create a machine-readable per-file manifest for Iteration16, Round20 and each recoverable later candidate; classify exact duplicates, superseded files, additive files and conflicting edits. Then construct the authoritative frontend source tree on an integration branch with a test attached to every route and workflow.
