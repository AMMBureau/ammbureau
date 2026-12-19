# Frontend navigation search cleanup — PR #144

Date: 2026-12-18
Scope: frontend preview workspace only.

## Change

The sidebar previously derived section headings from every role-visible navigation item, while rendering links from the search-filtered collection. A search that matched no links (or only links in one section) could therefore leave unrelated empty section headings visible.

The implementation now derives the displayed group list from the same filtered navigation collection used to render links:

```ts
const filtered = visible.filter(/* current page-label search predicate */);
const groups = [...new Set(filtered.map(item => item.group))];
```

A dependency-free regression assertion was added to `frontend/tests/mobile-navigation-escape.test.mjs`. It checks that group derivation follows filtering and that the previous role-visible-only expression is absent.

## Repository history

- PR: [#144](https://github.com/AMMBureau/ammbureau/pull/144)
- Branch: `fix/frontend-navigation-search-empty-groups`
- PR head: `b56bb81543f4b9f51e37a94c82ea0ec4bdc429b3`
- Squash merge commit: `40b92570c0def11746aac65ec47b30bb3d1205b1`
- Files changed: `frontend/src/App.tsx`, `frontend/tests/mobile-navigation-escape.test.mjs`.

## Verification

- PR-head GitHub Actions: `frontend-build` — success.
- PR-head GitHub Actions: `Frontend navigation unit tests` — success.
- PR-head GitHub Actions: `Recovery documentation invariants` — success.
- Local focused Node test using a minimal fixture: 3 passed, 0 failed. This fixture run is supplementary; the GitHub Actions checks above ran on the actual PR branch.
- Post-merge workflows were queued at the time of this report; their final result must be checked separately.

## Scope boundary

This improves the navigation behavior of the explicitly labelled preview shell. It does not integrate the recovered Round20/Round23/Iteration16 product application, implement live authentication/authorization, connect APIs or tenant data, or establish production readiness. The complete application build, authenticated browser E2E and live deployment remain unverified. Production remains **NO-GO**.
