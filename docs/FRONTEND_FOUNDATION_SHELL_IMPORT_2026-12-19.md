# AMMB frontend foundation import — 19 December 2026

**Branch:** frontend/preview-shell-clean-main-2026-12-19  
**Status:** isolated preview foundation only; not the recovered complete AMMB application.

## Scope imported

The clean-base branch imports the responsive React/Vite preview shell, role-filtered navigation labels, hash-based page deep links, browser history synchronization, mobile navigation, theme toggle, accessibility semantics and dependency-free Node contract tests.

The imported shell explicitly labels the account, tenant and role selector as preview-only. Its module pages display not-connected states and do not claim to authenticate users, load member data, submit real requests, or perform administrative actions.

## Privacy adjustment

Removed the external Google Fonts stylesheet request and replaced the font-family names with system-font stacks. The frontend should not make unnecessary third-party requests from member/admin browsers. Added a regression assertion that the shell does not import external web fonts.

## Validation boundary

- The PR workflow runs parser syntax and dependency-free Node tests only.
- No dependency installation, Vite/TypeScript production build, lockfile, browser E2E, backend API, MongoDB, authentication, authorization, tenant isolation or live deployment is verified by this shell import.
- The frontend/package.json describes dependencies but is not accompanied by a verified lockfile.
- This shell is a temporary foundation and must be reconciled with the recovered Round20/Round23/Iteration16 frontend source before it is treated as the canonical product UI.

## Required next work

1. Transfer and reconcile the complete frontend source using exact candidate provenance and all subsequent patch deltas.
2. Replace preview-only account/role/tenant state with authenticated server-derived session and tenant context.
3. Wire every module to real API contracts, consent and server-side authorization; implement loading/empty/error/forbidden states.
4. Add full member, Wali, verification, moderation, chapter, marketplace, billing, MAC/MAD and autonomous-agent flows.
5. Restore an authentic dependency lockfile, clean install, TypeScript/Vite build, component tests and browser E2E.
6. Verify tenant/chapter negative tests, accessibility/localization/RTL and live authenticated staging before production.

Production remains **NO-GO**.
