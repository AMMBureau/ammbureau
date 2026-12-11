# AMMB Whole-Frontend Implementation — Round152

## Scope delivered
Round152 extracts the authenticated member overview/dashboard landing content into `src/components/OverviewWorkspace.tsx`. The app shell continues to select the overview route and passes member profile, account role and navigation callback. The component retains profile status, role summary, discovery/events summaries, onboarding checklist, community principles and the profile-completion action.

A frontend contract verifies app integration, onboarding content, community principles and navigation callback. Round152 builds on Round151 moderation workspace and Round150 MAC demo-data panel extractions.

## Verification
- Full offline suite: **281 passed, 0 failed, 0 skipped**.
- Focused frontend accessibility/component extraction tests: **15 passed, 0 failed**.
- JavaScript `.js`/`.mjs` syntax: **76 checked, 0 failed**.
- TypeScript/Vite build remains blocked before application compilation by `TS2688: Cannot find type definition file for 'vite/client'`; dependencies and lockfile are unavailable.

## Remaining work
The frontend is incomplete. `src/App.tsx` still contains member profile/privacy, discovery, introductions/Wali, verification, chapters/events, services, tenant administration, platform administration, audit, analytics and notification rendering/state orchestration. These need further feature decomposition, typed API DTOs, consistent loading/empty/error/retry/validation states and role-specific browser tests.

## Release status
Browser E2E, live API, MongoDB, ClamAV evidence scanning, tenant runtime isolation, privacy erasure/backup propagation, deployment and restore tests remain unverified. Production remains **NO-GO**. The candidate remains isolated and has not been merged into `main`.
