# AMMB frontend recovery — Round23 candidate audit (2026-12-13)

## Purpose and decision

This report records an independently repeated inspection of the preserved Round23 recovery-candidate archive and the current GitHub frontend branches. It is an evidence and integration-planning update only. It does not claim that the recovered source has been imported into this branch, canonical `main`, or a live deployment.

**Production decision: NO-GO.** Keep this PR draft until source lineage, dependencies, builds, runtime integration, browser acceptance, and security gates are complete.

## Source provenance

- Preserved candidate archive: `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip`.
- Independently computed archive SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.
- Archive manifest identifies the base source archive as `AMMBureau_full_project_audit_remediation_round20_2026-11-27.zip`, SHA-256 `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed`.
- The candidate root is `ammb-round21-next/`; it contains the React/Vite app, Express/Mongoose server, shared API/tenant helpers, scripts, models, deployment configuration, and project documentation.
- The Round23 verification evidence archive separately records the Round23 erasure-environment-defaults patch and its manifest. Do not conflate the base-source manifest with that patch manifest.

## Frontend inventory observed

The recovered `src/App.tsx` is approximately 102 KB and contains the integrated application UI rather than the later preview-only shell. It includes role-aware navigation for Candidate, Wali/Guardian, Community Matchmaker, Counselor, Event Organizer, Chapter Admin, Admin, and Master Admin; authentication screens; member profile and discovery; introductions; Wali/family workflows; verification; safety reports and moderation; Nikah/services; chapters and events; MAC, MAD, platform administration, and audit views.

Shared frontend files include:
- `src/lib/api.ts` and `src/lib/apiPathSafety.mjs` for same-origin API requests, tenant context, path validation, bounded requests, and response handling.
- `src/lib/tenant.ts` for tenant selection/context.
- `src/components/EmptyState.tsx`, `StatusBadge.tsx`, and `StatCard.tsx`.
- `src/styles/tokens.css`, `src/styles.css`, and `src/main.tsx`.

The app is still largely a monolithic React component. Component extraction, route-level splitting, responsive/browser verification, and complete workflow acceptance remain outstanding.

## Reproduced verification on the extracted candidate

Environment: Node.js 22.16.0. Commands were run against the extracted candidate root, not GitHub `main`.

| Check | Result | Boundary |
|---|---|---|
| `npm run test:offline` | **246 passed, 0 failed, 0 skipped** | Offline contract/security tests only; candidate snapshot only |
| `npm run build` | **BLOCKED**: TS2688, missing `vite/client` | Dependencies are not installed |
| `npm run runtime:preflight` | **0/15 passed; 15 blocked** | Missing packages, lockfile, Docker/Podman, MongoDB tools, ClamAV, and npm registry DNS refusal |

No dependency lockfile was present. No lockfile was fabricated. No live MongoDB/API, browser E2E, accessibility audit, email delivery, payment provider, file-storage malware scan, deployment, backup, or restore verification is claimed.

The Round23 evidence bundle independently records 246 offline tests passing, 21/21 referenced runtime environment variables represented in `.env.example`, 106 explicit API route declarations, and 26 Mongoose model declarations. These counts are inventory evidence, not operational module-completion counts.

## Current GitHub branch distinction

- Canonical `main` remains recovery/documentation-focused and does not contain the complete application source tree.
- PR #85 contains the frontend foundation shell; its own description correctly states that its module placeholders are not operational.
- PR #96 adds hash routing, browser history synchronization, keyboard/screen-reader navigation semantics, and focused navigation/accessibility tests. Its latest reported workflow checks passed, but it does not integrate the recovered full application.
- The recovered Round23 candidate is a separate source lineage. Its files must be compared path-by-path with Round20, Iteration16, and later candidate snapshots before transfer. Do not blindly overlay it onto PR #85 or `main`.

## Frontend integration acceptance checklist

1. Select and record the canonical source lineage for each frontend and shared-contract file; preserve source hashes and conflict decisions.
2. Transfer the complete frontend and its matching API client/types/styles/assets together; do not transplant the UI without its matching server route contracts.
3. Replace preview-only account/role/tenant state with authenticated server session, tenant and chapter context. Never treat a client role selector as authorization.
4. Wire every page to the matching API contract and add loading, empty, error, retry, validation, pagination, and safe cancellation states.
5. Verify ownership, consent, Wali relationship, chapter scope, tenant boundary, and step-up permissions server-side for every sensitive workflow.
6. Complete accessible responsive browser journeys for all eight roles, including mobile navigation, keyboard operation, focus handling, reduced motion, and localization/RTL.
7. Restore a trusted dependency source, generate a genuine lockfile from the selected manifests, and pass clean frontend/backend builds.
8. Run disposable MongoDB/API integration, tenant and authorization negative tests, privacy/moderation/evidence workflows, and browser E2E.
9. Update the 97-requirement register and 26-workstream evidence from the exact integrated commit; keep unaccepted requirements explicitly unverified.
10. Keep production NO-GO until build, runtime, security, privacy, backup/restore, deployment, and release gates pass.

## Immediate next action

Use the verified Round23 archive as a recovery input, not as an automatically approved canonical tree. Produce a file-level source reconciliation and a reviewed integration branch before marking any frontend workflow operational.
