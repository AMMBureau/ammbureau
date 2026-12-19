# AMMB frontend workspace

Canonical `main` now contains this React/Vite frontend workspace scaffold. It is a navigation/accessibility preview foundation, not the recovered complete Round23 application and not a production-ready frontend.

## Run locally

```bash
cd frontend
npm install
npm run dev
npm run build
```

A committed `frontend/package-lock.json` is now present. The frontend build workflow runs `npm ci` from that lockfile, TypeScript project checks, the Vite production build and frontend contract tests. The final merged PR head passed all build steps and **10/10 frontend tests**. This validates only the isolated frontend workspace; it does not certify the missing full application/backend dependency graph or live runtime.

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
