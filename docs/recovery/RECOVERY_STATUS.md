# AMMB Recovery Status

> **Current-main frontend status correction (first recorded in Round820, 30 December 2026; reconfirmed 2 January 2027):** The older Round161–Round163 recovery-candidate notes below remain historical evidence and are not the current canonical frontend workspace status. Current `main` contains a separate React/Vite preview/contracts workspace at `frontend/`, including `package.json`, `package-lock.json`, `src/App.tsx`, `src/main.tsx`, lifecycle contracts and tests. Its isolated frontend build workflow has passed; see [Round803 source-boundary audit](../ROUND803_LIVE_MAIN_SOURCE_BOUNDARY_AUDIT_2026-12-30.md), [frontend README](../../frontend/README.md), and the [Round820 audit reconciliation](../DOCUMENTATION_AUDIT_REGISTER.md). This does **not** mean the recovered Round23 application has been integrated: the preview is not authenticated, live API/member journeys are not connected, and it is not production-ready. The root still lacks an integrated application package/bootstrap and the server route/runtime entrypoint remains unverified. Round161–Round163 build errors describe the isolated historical recovery candidate, not the current frontend workspace. Production remains **NO-GO**.

**Status:** Recovery candidate work is progressing; production remains **NO-GO**.

## Canonical repository
- https://github.com/AMMBureau/ammbureau
- Application-source recovery candidates are isolated and are not represented as integrated application source on `main`.

## Latest documented frontend candidate state: Round163 (11 December 2026)

- Source lineage: isolated Round23 candidate, parent archive SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.
- Round161 hash-identified package: `AMMB_Frontend_Round161_Candidate.zip`, SHA-256 `69e8d6a80c77fdafcd08edaacd4234caa33095507c47f4bbbbfde1942f88d1f8`, 18 files; candidate offline suite 250 passed, 0 failed.
- Round162 follow-on: role-visible navigation guard, accessible navigation landmark and live status announcement; focused shell tests 8 passed. No full backend/offline suite claimed.
- Round163 follow-on: AbortController cancellation of stale workspace/account requests; focused shell tests 9 passed. No full-stack suite claimed.
- The Round161 ZIP is the last separately hash-identified package in this sequence; no separate Round162/163 combined archive hash is recorded. Do not attribute the Round161 ZIP hash to a later unverified package.
- TypeScript/Vite build remains blocked by missing `vite/client` definitions; dependency lockfile/install, browser E2E, live API/database, tenant runtime and visual accessibility remain unverified.
- This candidate is isolated and not integrated into canonical `main`. Main contains preview/contracts only; production remains **NO-GO**.

## Historical frontend candidate: Round150

- Extracted the MAC demo-data panel into `src/components/DemoDataPanel.tsx`.
- Preserved both tenant Master Admin Console and Platform Admin mounts.
- Updated demo-data safety tests to inspect the extracted component.
- Added a frontend extraction contract.
- Offline suite: **279 passed, 0 failed, 0 skipped**.
- Focused demo-data/frontend checks: **30 passed, 0 failed**.
- Candidate archive: `AMMB_Round150_Frontend_Demo_Data_Component_Candidate.zip`.
- SHA-256: `57a3aff5684a20f7b315774f1f1b19ed6a4f502c122a6db3fe516608456a610d`.

## Outstanding blockers
1. The application source lineage and candidate reconciliation must be completed before source integration.
2. Dependencies and a reproducible package lockfile remain unavailable; Vite/TypeScript production build is blocked by missing `vite/client` definitions.
3. Browser E2E, live API, MongoDB runtime, secure evidence malware scanning, and role-by-role tenant runtime verification remain unverified.
4. Feature-page decomposition, typed API models, complete role workflows, accessibility and responsive browser checks remain outstanding.
5. Privacy erasure execution and backup propagation, deployment security, monitoring, backup restore and release controls require runtime evidence.

## Release rule
Offline contract tests do not certify production readiness. Do not merge or deploy the isolated application candidate as a release until authoritative source reconciliation, reproducible build, runtime, security, privacy, tenant-isolation, E2E and operational gates pass.


## Round151 frontend update

- Extracted the moderation case desk into `src/components/ModerationWorkspace.tsx`, preserving case/appeal queues, evidence controls, step-up MFA, enforcement and independent appeal review.
- Offline suite: **280 passed, 0 failed, 0 skipped**; focused moderation/frontend checks: **26 passed**; JavaScript syntax: **76 passed**.
- TypeScript/Vite build remains blocked by missing `vite/client` definitions and unavailable dependencies/lockfile.
- Candidate archive: `AMMB_Round151_Frontend_Moderation_Component_Candidate.zip`.
- SHA-256: `5d39aad45deb93a5666c0cc0a6c1c5c5bc9204014314fdcd5b4d22a71a126a89`.
- Full report: https://github.com/AMMBureau/ammbureau/blob/main/docs/recovery/FRONTEND_WHOLE_PROJECT_AUDIT_ROUND151.md
- Production remains **NO-GO**; candidate application source remains isolated and is not merged into `main`.


## Round152 frontend update

- Extracted the authenticated member overview/dashboard landing into `src/components/OverviewWorkspace.tsx`.
- Preserved profile/role/discovery/events summaries, onboarding checklist, community principles and profile navigation.
- Offline suite: **281 passed, 0 failed, 0 skipped**; focused frontend checks: **15 passed**; JavaScript syntax: **76 passed**.
- TypeScript/Vite build remains blocked by missing `vite/client` definitions and unavailable dependencies/lockfile.
- Candidate archive: `AMMB_Round152_Frontend_Overview_Component_Candidate.zip`.
- SHA-256: `77ccdf2fc1281848c3c12d86131316a32aeb416e141f653845ed81be7aedcce4`.
- Full report: https://github.com/AMMBureau/ammbureau/blob/main/docs/recovery/FRONTEND_WHOLE_PROJECT_AUDIT_ROUND152.md
- Production remains **NO-GO**; recovered application source remains isolated and is not merged into `main`.


## Round153 frontend update

- Extracted the member notification inbox into `src/components/NotificationInboxPanel.tsx`, preserving unread count, refresh, individual read and mark-all-read actions.
- Kept API requests and account/tenant context in the parent; the component receives data and explicit callbacks.
- Offline suite: **282 passed, 0 failed, 0 skipped**; focused frontend contract checks: **16 passed**; JavaScript syntax: **76 passed**.
- TypeScript/Vite build was attempted and remains blocked by `TS2688: Cannot find type definition file for 'vite/client'`; dependencies and lockfile remain unavailable.
- Candidate archive: `AMMB_Round153_Frontend_Notification_Inbox_Component_Candidate.zip`.
- SHA-256: `60449dd7180455e5a26247c1ea6c8a0afa1d01cf6df540d5f462580be521c3bc`.
- Full report: https://github.com/AMMBureau/ammbureau/blob/main/docs/recovery/FRONTEND_WHOLE_PROJECT_AUDIT_ROUND153.md
- Production remains **NO-GO**; recovered application source remains isolated and is not merged into `main`.


## Round37 frontend candidate update — 13 December 2026

- Recovered and independently revalidated the 250-entry Round23 candidate archive; SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.
- Restricted MAC navigation to Master Admin/Admin; added accessible mobile navigation semantics, Escape-to-close focus restoration and off-canvas keyboard hiding.
- Extracted the member notification inbox into `src/components/NotificationInboxPanel.tsx` with typed props and preserved refresh/read/mark-all actions.
- Full offline suite: **256 passed, 0 failed, 0 skipped**; focused role/accessibility tests 7/7; focused notification inbox and dispatcher tests 12/12.
- TypeScript/Vite build remains blocked by `TS2688` (missing `vite/client` definitions and unavailable dependencies). Browser E2E, live API/MongoDB and tenant-isolation runtime tests remain unverified.
- These changes are isolated recovery-candidate work only; no application source is integrated into canonical `main`. Production remains **NO-GO**.
- Full report: [Round37 frontend candidate audit](./FRONTEND_WHOLE_PROJECT_AUDIT_ROUND37.md).
