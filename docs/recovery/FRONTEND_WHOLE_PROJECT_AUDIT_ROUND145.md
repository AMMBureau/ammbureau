# AMMB Whole-Project Frontend Audit — Round145

Date: 2026-12-10  
Status: frontend workstream started; candidate-only changes; no production release approval.

## Scope and architecture

The recovered application is a React 18 + TypeScript + Vite single-page application. The UI uses a role-aware shell and tenant slug context. The intended visual system is forest green, warm gold, sage and ivory. The frontend is expected to be modular, responsive, privacy-first, multi-card and multi-tabbed, and to support multi-tenant operation.

The current recovered implementation has one large `src/App.tsx` containing authentication, role-aware navigation, data loading, mutation handlers, and most page rendering. It has only a few extracted primitives under `src/components`. This is a maintainability and regression-risk issue; it is not evidence that the product modules are complete.

## Existing frontend surfaces found in source

| Surface | Current source presence | Important qualification |
|---|---|---|
| Authentication | Login, registration, email verification, password reset, MFA setup/recovery, appeal submission | Requires API/provider runtime verification |
| Dashboard | Role-aware overview and aggregate metrics | Data availability depends on API and database |
| Member profile | Profile editing, privacy, consent, notification settings, data export/deletion request | Verify all field-level privacy and authorization behavior |
| Discovery | Search filters, pagination, saved searches, discoverable profiles | No profile photos in current MVP; verify privacy filters and empty/error states |
| Introductions | Requests, status changes, meeting scheduling | Wali/family consent and notification flows require E2E tests |
| Wali and family | Invite and relationship workflows | Verify consent, expiry, revoke and cross-tenant boundaries |
| Verification | Manual verification queue and member submission | UI explicitly avoids identity-document upload until secure storage is verified |
| Safety reports | Member reporting | Verify safe disclosures, rate limits and accessible validation |
| Moderation | Case queue/detail, assignment, priority, escalation, enforcement, evidence and appeals | Sensitive actions require step-up; file scanning and live runtime are unverified |
| Nikah and services | Preparation checklist and services surfaces | Verify task persistence and service-provider lifecycle |
| Chapters | Chapter directory and management | Verify chapter-scoped access and localization |
| Events | Event discovery, creation and registration | Verify timezone, capacity, consent and chapter scoping |
| MAC | Master Admin Console, role/account management, demo data controls, notification health | Privileged UI must remain permission-gated server-side |
| MAD | Master Admin Dashboard and analytics | Aggregate analytics only; entitlement and privacy checks required |
| Platform admin | Tenant provisioning, plans, feature flags, tenant lifecycle | Existing UI itself flags non-transactional provisioning as staging-only |
| Audit | Audit log display | Verify pagination, sensitive-data redaction and immutable server records |

## Round145 frontend changes

1. Added a keyboard skip link to the main content landmark.
2. Added explicit navigation landmark naming and `aria-current="page"` for the active route button.
3. Added mobile navigation state exposure (`aria-expanded`, `aria-controls`) and a labelled backdrop that closes the drawer.
4. Added visible keyboard focus styles, reduced-motion support, and additional narrow-screen overflow/layout protections.
5. Centralized typed role/page definitions, role labels and role-aware navigation in `src/app/navigation.ts`; the platform-admin navigation entry remains explicitly gated by the platform role.
6. Added a frontend accessibility/navigation contract test suite and included it in `test:offline`; updated the moderation UI contract to follow the centralized navigation registry.

## Frontend work still required

### P0 — application correctness and security
- Restore dependencies and a reproducible lockfile; run TypeScript, Vite production build, and browser tests.
- Reconcile frontend API contracts against the final backend routes and schemas; remove stale or unsupported calls.
- Replace broad `any` state and response typing with typed domain models and validated API DTOs.
- Audit every role/page/action against server-side authorization; never rely on hidden navigation as access control.
- Complete auth lifecycle UX: session expiry, MFA challenge/recovery, rate-limit feedback, verification and password-reset expiry, CSRF-safe retry behavior.
- Audit privacy consent, profile visibility, blocking, reporting, export, deletion, and notification preferences end-to-end.
- Ensure no private profile data, tokens, evidence, or privileged tenant data is placed in browser logs, analytics, URLs, or unsafe local storage.

### P1 — modularization and interaction quality
- Split `App.tsx` into `app/`, `layouts/`, `pages/`, `features/`, `components/`, `hooks/`, `services/`, `types/`, and `styles/` with stable module boundaries.
- Extract the authenticated shell, page headers, loading/error/empty states, dialogs, accessible form controls, data tables, tabs, cards and status primitives.
- Introduce typed query/mutation hooks with request cancellation, stale-response protection, consistent error handling and loading states.
- Build complete profile tabs: Bio & Deen, Family & Background, Compatibility, Media & Privacy, with explicit visibility controls and consent-aware media handling.
- Build discovery filters, saved-search management, match cards and profile comparison with privacy-safe defaults.
- Complete Wali/family invitation, approval, revocation and notification journeys.
- Complete introduction lifecycle and scheduling with accessible date/time handling and timezone display.
- Complete member, moderator, chapter-admin, tenant-admin and platform-admin workspaces as separate role experiences.
- Complete MAC demo-data lifecycle UX: enable, disable, hide, and remove synthetic data, with clear destructive-action confirmation and audit receipts.
- Complete MAD analytics, moderation, verification, audit and tenant reporting with accessible filters and pagination.

### P2 — product completeness and polish
- Internationalization, right-to-left readiness, locale-aware dates/numbers/currency and tenant branding.
- Responsive QA at mobile, tablet, laptop and wide desktop breakpoints.
- WCAG 2.2 AA audit: keyboard, focus order, contrast, labels, live announcements, dialogs, tables, charts and error summaries.
- Visual regression tests, component tests, browser E2E, accessibility automation and performance budgets.
- Offline/slow-network handling, retry affordances, optimistic update safeguards and upload progress where secure uploads are approved.

## Verification performed in this round

- Added frontend accessibility/navigation contract tests: **6/6 passed**.
- Combined offline suite: **272 passed, 0 failed, 0 skipped**.
- Node syntax checks: **76 checked, 0 failed**.
- Dependency installation, TypeScript build, Vite build, browser E2E and live API tests were not run because project dependencies are absent and the lockfile is missing in this workspace.

## Release gate

Frontend remains **IN PROGRESS / NOT RELEASE-READY** until dependencies and lockfile are restored, production build passes, backend contracts are reconciled, accessibility and browser E2E suites pass, and all role/tenant/privacy boundaries are verified against a live disposable environment.
