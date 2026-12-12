# AMMB frontend workspace

This is a repository-native React/Vite frontend entry point, added on an isolated recovery branch so it can be reviewed without replacing the existing application or altering `main`.

## Run locally

```bash
cd frontend
npm install
npm run dev
npm run build
```

## Included workspace areas

Overview, member profile, discovery, introductions, Wali/family, verification, reports, services, chapters, events, notifications, MAC, MAD, audit trail, platform settings, moderation, and help/support. Navigation is role-filtered for User, Admin, and Super Admin.

## Integration status and safety

This branch supplies a responsive frontend shell and navigation/workspace experience. It does **not** claim that every area is backed by a live API. No fabricated member records or fake successful submissions are used. Before enabling live workflows, wire each area to its verified backend route and enforce tenant, chapter, role, consent, and step-up authorization server-side. Role selection in this shell is a UI preview only and is not an authorization mechanism. Do not use it as a substitute for authenticated server claims.

The recovered Round23 application candidate remains a separate source of truth to reconcile. This isolated implementation is not a replacement for that candidate, and must be reviewed against its authentication, security, privacy, and route contracts before merge.
