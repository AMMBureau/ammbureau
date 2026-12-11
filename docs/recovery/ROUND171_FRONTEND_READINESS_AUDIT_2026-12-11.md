# AMMB Round171 — frontend readiness and integration-gap audit

**Date:** 11 December 2026  
**Source candidate:** Round170 candidate archive, SHA-256 `9f15551cffe2e1561c5b86a5cdac9f1fd782d88d76bac3a69c578ae7defcfa50`.  
**Disposition:** static inspection and reproducible offline verification of the isolated candidate; no frontend source integration into `main`.

## Verified frontend inventory

The extracted candidate contains 11 files under `src/`:
- `src/App.tsx` — 103,879 bytes; 102 physical lines; primary application shell, auth screens, data loading and most page UI are concentrated in this file.
- `src/styles.css` — 17,346 bytes; primary visual system and responsive styles.
- `src/styles/tokens.css`, `src/main.tsx`, 3 shared display components, and 3 API/tenant utility files.

Static JSX inspection found 15 page render branches: overview, profile, discovery, introductions, Wali, verification, reports, services, chapters, events, MAC, MAD, audit, platform administration and moderation. The declared role set contains eight roles: master admin, admin, chapter admin, candidate, Wali, matchmaker, counselor and event organizer.

This is a meaningful MVP interface surface, not evidence of a complete product frontend. A large portion of the application remains concentrated in a single 103 KB component, which increases change risk and makes component-level testing and accessibility review difficult.

## Concrete frontend gaps found

1. **Private messaging and media are not implemented.** The Wali page explicitly states that private messages and media are not available. No messaging/media page exists in the page union or render branches.
2. **MFA enrollment lacks QR rendering.** The sign-in flow explicitly tells administrators to enter the authenticator secret/URI manually; it labels this as a prototype limitation.
3. **Component architecture is incomplete.** Most page-level UI, state and request orchestration is in `src/App.tsx`; only a few small shared components are extracted.
4. **Accessibility acceptance is absent.** No browser/assistive-technology audit was run. Static inspection is not a substitute for keyboard, focus, screen-reader, contrast, reduced-motion and responsive acceptance.
5. **Localization acceptance is absent.** Tenant language configuration exists in the application, but no complete frontend locale/message-catalog workflow was established by this inspection.
6. **Build and browser verification remain blocked.** No project-local Vite/TypeScript/React packages or lockfile are present. Build fails at `TS2688` for missing `vite/client`; no browser E2E run is claimed.
7. **Canonical integration is absent.** `main` still has no `package.json`, `src/App.tsx` or `server/index.ts`; this candidate remains isolated.

## Reproduced verification

- Round170 ZIP SHA-256: `9f15551cffe2e1561c5b86a5cdac9f1fd782d88d76bac3a69c578ae7defcfa50`.
- ZIP integrity: 250 entries, CRC check clean.
- Full offline contract suite freshly rerun: **260 passed, 0 failed, 0 skipped**.
- Runtime preflight freshly rerun: **0/15 passed; 15 blocked**.
- Build freshly rerun: blocked by `TS2688: Cannot find type definition file for 'vite/client'`.
- npm registry check: `ECONNREFUSED`; no dependencies installed and no lockfile fabricated.

## Required implementation sequence

1. Recover and verify the exact source lineage for the selected candidate and reconcile Round20/Iteration16 security drift before calling it canonical.
2. Split `App.tsx` into tested feature modules: auth, member profile/discovery, introductions/Wali, verification/safety, services/events/chapters, moderation, MAC/MAD and platform administration. Preserve role and tenant gates.
3. Implement private messaging only with explicit consent, tenant-scoped authorization, blocking/reporting, retention controls and secure notification behavior; implement media only after private evidence/media storage, malware quarantine and privacy deletion contracts are live-tested.
4. Add QR-based TOTP enrollment with safe secret handling and recovery-code UX; never expose enrollment secrets after confirmation.
5. Add locale catalogs and tenant-aware language selection, then verify keyboard, focus, screen-reader labels, contrast, responsive layouts and error/loading/empty states.
6. Restore dependencies from the selected source manifest, create a real reproducible lockfile only with registry/cache access, and pass typecheck/build.
7. Run browser E2E against disposable tenant fixtures and prove cross-tenant UI/API denial, demo lifecycle, privacy export/erasure, moderation and accessibility acceptance.
8. Integrate through a reviewed source PR only after source path/hash provenance, CI, branch protection and runtime gates pass.

## Release decision

**Frontend status: PARTIALLY IMPLEMENTED — NOT INTEGRATED — NOT ACCEPTED.**  
**Production: NO-GO.** This report is a static readiness audit and does not claim that the missing modules or acceptance work have been implemented.
