# Round266 — current main and frontend CI reconciliation

**Date:** 20 December 2026  
**Canonical main at audit start:** `5ce87d198462e27ff9448911c0a4b05fe99496a3`  
**Scope:** Reconcile recent merges, frontend verification, outstanding PR holds and release gates.

## Recent merged changes and verification

| PR | Change | Merge commit | Verification |
|---|---|---|---|
| #192 | Accessible individually removable Discover country/territory selections | `830084265530b751b74b7c3b1397bff4f3b26104` | PR-head frontend build/contracts `50586499736`, navigation `50586499757`, governance `50586499731`; post-merge frontend build `50586563574` and governance `50586563564` passed. |
| #193 | Preserve Discover selections while navigating between workspace areas | `34c027092ceb27c35a7b10c84fd820dec3009a7c` | PR-head frontend build/contracts `50586686030`, navigation `50586686040`, governance `50586686063`; post-merge frontend build `50586729499` and governance `50586729545` passed. |
| #178 | Round249 whole-project frontend/ecosystem gate revalidation report | `8d2ec325d77ddc5e2b11c4bb2736f554dc547b10` | Post-merge recovery-governance run `50586711983` passed. Documentation/evidence only; no application runtime added. |
| #169 | Round234 autonomous execution/remediation register | `5ce87d198462e27ff9448911c0a4b05fe99496a3` | Post-merge recovery-governance run `50586734892` passed. Documentation/evidence only; no application runtime added. |
| #191 | Round263 recovery search and PR revalidation | `fd5ab233950b753d2786b48b00188315df0c874e` | PR-head and post-merge recovery governance `50586117859` and `50586148960` passed. |

PRs #178 and #169 were merged after the Round263 snapshot and are included here to reconcile the current canonical history. Their merge does not waive the source-artifact, integration or production acceptance gates described below.

## Round264/265 frontend behavior now verified

- Discover uses the 249-entry assigned ISO alpha-2 country/territory dataset.
- Users can search, select multiple countries/territories, clear all, and remove an individual selected item with a keyboard-operable control and country-specific accessible name.
- The selection state is now owned by the root App component. Navigating away from Discover and returning preserves selections during the current app session.
- The choices remain memory-only. Reloading the app clears them. No browser storage, authenticated API, backend persistence or live member-discovery filtering is implemented.
- Preview role selection changes navigation visibility only and grants no permissions.
- The frontend preview CI has clean-install, TypeScript/Vite build, contract and navigation coverage. This is not a full product build or authenticated runtime verification.

## Remaining open recovery PRs

| PR | Hold |
|---|---|
| #149 | Round221 Express CSRF middleware patch has unresolved byte-level provenance mismatch; exact archive/patch hash replay required. |
| #60 | Round131 audit-integrity lineage evidence is partial; complete source payload is missing. |
| #59 | Round130 durable audit-intent candidate is partial and is not a complete transactional outbox implementation. |
| #43 | Round29 evidence remains incomplete: manifest lists eight changed files while the PR preserves only four. |
| #37 | Transactional-outbox design document only; implementation and persistence/failure/concurrency tests are absent. |

No partial candidate or mismatched artifact is merged on the basis of documentation alone.

## Repository controls and release gates

- Main branch protection remains disabled (`protected=false)); repository-administrator action is required to enable protection and required checks.
- Full recovered product frontend and authenticated API integration remain outstanding.
- Complete backend HTTP entry point, routes, services, workers and bootstrap remain outstanding.
- Full root application dependency manifest/lockfile and reproducible full-stack build remain outstanding. The isolated frontend package is not the root application.
- Autonomous agent runtime/provider/tool lifecycle, governed memory, knowledge retrieval, approvals and human handoff are not live-verified.
- MAC secret vault, provider-independent deployment orchestration and authenticated environment synchronization are not live-verified.
- MongoDB active-request unique-index helper is gated and has not been run against a live database; no indexes were applied. Route-level HTTP 409 handling and concurrent runtime tests remain outstanding.
- Later historical source payloads for Round67/68, Round72–76, Round129–131 and Round161–163 remain recovery targets unless exact bytes, hashes and manifests are independently verified.

## Release decision

The latest verified changes improve the frontend preview and repository evidence, but they do not complete the recovered product or live authenticated ecosystem. No database migration or production deployment was performed.

**Production remains NO-GO.** Never commit secrets, credentials or member-private data.
