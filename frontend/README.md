# AMMB frontend workspace

Canonical `main` now contains this React/Vite frontend workspace scaffold. It is a navigation/accessibility preview foundation, not the recovered complete Round23 application and not a production-ready frontend.

## Run locally

```bash
cd frontend
npm install
npm run dev
npm run build
```

A committed dependency lockfile and verified clean build are still outstanding. The current CI workflow runs dependency-free navigation/accessibility contract tests only; it does not install dependencies or certify the Vite production build.

## Workspace areas

Overview, member profile, discovery, introductions, Wali/family, verification, reports, services, chapters, events, notifications, MAC, MAD, audit trail, platform settings, moderation, and help/support.

## Preview-only behavior

- Navigation and layout are interactive.
- The account, tenant and role selector are preview labels only. They do not authenticate a user, resolve a tenant, grant permissions or enforce authorization.
- Member metrics, notification counts and chapter announcements are not fabricated. Live areas display an explicit not-connected state until their API is integrated.
- Preview buttons do not submit member data, create records, send help requests or report fake success.
- No live member data is loaded by this shell.

The preview shell uses system fonts and does not load third-party font assets, avoiding unnecessary external requests from member/admin browsers.

## Required integration before live use

Wire each area to its verified backend route and enforce tenant, chapter, role, consent, ownership and step-up authorization server-side. Add loading, empty, error and retry states; validate response schemas; clear tenant-scoped client caches on logout and tenant switch; and add browser E2E coverage for member and administrative flows.

The recovered Round23 application candidate remains a separate source of truth to reconcile. This isolated implementation is not a replacement for that candidate and must be reviewed against its authentication, security, privacy and route contracts before it is treated as production implementation.
