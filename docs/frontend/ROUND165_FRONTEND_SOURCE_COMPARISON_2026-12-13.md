# AMMB Frontend Source Comparison — Round165

**Date:** 13 December 2026  
**Branch:** `frontend/round165-source-comparison`  
**Purpose:** Establish a reproducible, path-level comparison of the two directly recovered frontend source snapshots before any source integration.

## Evidence inspected

Two ZIP artifacts were independently materialized from the AMMB Library and inspected locally:

| Snapshot | Archive | App source | Bytes | SHA-256 |
|---|---|---|---:|---|
| Iteration16 | `AMMBureau_iteration16_recovery_2026-11-29.zip` | `AMMBureau_iteration16_workspace/src/App.tsx` | 80,969 | `50351a39d68451fefea83a5696edf5a0c8dd45ef45cf1e2fb0e32ab189d6afc6` |
| Round20 | `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip` | `src/App.tsx` | 101,960 | `e55c5dd16207d0d931abd635fd2d25c27200d5b0d79a2bb7a682205dafa82c3f` |

Both archives passed ZIP central-directory inspection and file extraction. The SHA-256 values above are for the exact extracted UTF-8 `App.tsx` byte contents, not the ZIP containers.

## Directly observed frontend page identifiers

The page identifiers below were extracted from literal `page === '...'` checks in each `App.tsx`. They are source-level page branches, not proof that each page is fully implemented, API-connected, permission-protected or runtime-tested.

| Page identifier | Iteration16 | Round20 |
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

**Observed delta:** Round20 adds the `moderation` page branch relative to the Iteration16 page-identifier set. Round20 App.tsx is 20,991 bytes larger. Size alone is not a measure of completeness or correctness.

## Shared application structure observed

Both App.tsx files import React `useEffect`/`useState`, a local `./lib/api` client, tenant slug helpers from `./lib/tenant`, and Lucide icons. The Round20 file adds `ShieldAlert` and `Gavel` to its icon imports, consistent with the additional moderation surface but not sufficient to certify its workflows.

Round20 archive contains these directly observed frontend files:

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

This is a focused source listing, not a claim that the archive contains every UI asset or all frontend dependencies.

## Integration decision

1. **Do not import either App.tsx directly into canonical `main`.** The snapshots differ materially and have not been reconciled against every later patch, API contract or authorization rule.
2. Use Round20 as the later of these two inspected snapshots for further comparative review, not as an automatically approved canonical baseline.
3. Reconcile every frontend file—not just App.tsx—against Round23 and subsequent verified candidate increments. Preserve patch order and reject blind archive overlays.
4. Map every page to its API endpoints, DTOs, server permissions, consent gates, tenant/chapter scope, error states and browser acceptance tests.
5. Keep visual role selectors as previews only. Real navigation visibility must derive from authenticated server-issued permissions; frontend hiding is not authorization.
6. Do not enable destructive privacy-erasure controls or external payment, messaging, call, media or provider actions unless their server-side safeguards and integrations are verified.
7. Transfer reconciled source to a dedicated integration branch and run clean lockfile-based dependency installation, TypeScript/Vite build, component tests, browser E2E and tenant-boundary negative tests.

## Known release blockers

The latest repository README and PR #85 description report that the canonical application source is not integrated, the full dependency-backed build is blocked by missing dependencies/`vite/client`, a lockfile is unavailable, and live API/MongoDB/browser E2E verification has not passed. The local candidate offline-test counts are not canonical-repository or production acceptance evidence.

**Release status: NO-GO.** This report is a source comparison and integration decision record only. It does not claim application code has been integrated, built, deployed or production-verified.

## Next implementation checkpoint

Create a machine-readable per-file manifest for Iteration16, Round20 and each recoverable later candidate; classify exact duplicates, superseded files, additive files and conflicting edits. Then build the authoritative frontend source tree on an integration branch with a test attached to every route and workflow.
