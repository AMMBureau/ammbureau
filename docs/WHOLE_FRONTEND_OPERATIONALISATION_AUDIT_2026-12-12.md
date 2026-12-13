# AMMB Whole-Frontend Operationalisation Audit

**Date:** 12 December 2026  
**Repository:** `AMMBureau/ammbureau`  
**Audit baseline:** recovered Round20 source candidate with the Round23 erasure/environment patch applied  
**Scope:** whole product frontend, including member, family, chapter, provider and platform administration experiences.

## Evidence boundary

This report describes the recovered candidate inspected in the working recovery directory. It does **not** claim that this candidate is integrated into canonical `main`. The repository's canonical branch must be checked independently before treating any candidate feature as deployed or integrated.

## Reproduced checks

- `npm run test:offline`: **246 passed, 0 failed, 0 skipped**.
- `npm run build`: **blocked** before compilation because the environment lacks the `vite/client` type package (`TS2688`).
- No clean dependency install, Vite production bundle, browser E2E, or live API/database verification is claimed by these results.

## Current frontend structure observed

The candidate contains 11 files under `src/`. The primary application is concentrated in `src/App.tsx`, with shared API/tenant helpers and a small set of shared components. This is a functioning source candidate, but it is not yet a modular, fully verified product frontend.

The page-state union currently includes 15 page identifiers:

1. Dashboard / overview
2. Member profile
3. Match discovery
4. Introductions
5. Wali and family
6. Verification
7. Safety reports
8. Moderation
9. Nikah and services
10. Regional chapters
11. Events
12. Master Admin Console (MAC)
13. Master Admin Dashboard (MAD)
14. Audit
15. Platform administration

The frontend calls existing APIs for authentication/MFA, member profile/discovery, introductions, Wali invitations, verification, reports/moderation, services/appointments, chapters/events, notifications, privacy consent/export/deletion, tenant settings, demo data, and platform tenant administration.

## Whole-product frontend gaps requiring implementation or proof

| Area | Current evidence | Required operational acceptance |
|---|---|---|
| Application architecture | Main UI concentrated in one large App component | Route/layout boundaries, feature modules, shared typed contracts, error/loading states |
| Authentication | Login/session, password reset and MFA API calls present | Browser flow tests, expiry/revocation, recovery and step-up UX |
| Member profile | Profile API/UI present | Complete profile lifecycle, validation, privacy preview and accessible forms |
| Discovery | Search/discovery and saved-search API calls present | Filter/sort/pagination UX, empty/error states, block/report safeguards |
| Introductions | Introduction endpoints and UI present | Full request/withdraw/accept/decline and state transitions |
| Wali/family | Invitation and relationship UI present | Invitation lifecycle, scoped consent, relationship verification and revocation |
| Private messaging | No dedicated messaging page/API integration observed in current App page-state list | Secure conversation inbox, message lifecycle, supervised/chaperoned mode where enabled, reporting/blocking |
| Voice/video | No dedicated page or integration observed | Provider integration, permission handling, consent and failure states |
| Media/gallery privacy | Privacy consent controls exist, but no complete gallery workflow was established by this inspection | Upload/review, visibility controls, consent-based reveal/revoke, server authorization |
| Verification | Verification page/API calls present | Document upload safety, review status, resubmission and audit trail |
| Moderation | Moderation workspace and appeals endpoints present | End-to-end queue, assignment, evidence review, decision, appeal and escalation UX |
| Nikah/services | Checklist, Mahr and appointments API calls present | Complete service discovery, booking, cancellation and provider workflows |
| Provider portals | No dedicated provider/counselor portal page observed | Provider profile, availability, booking management and scoped records |
| Chapters | Chapter directory/admin calls present | Chapter lifecycle, scoped member/event management and localized settings |
| Events | Event listing/management calls present | Registration, capacity, cancellation, organizer and attendee workflows |
| Subscriptions/payments | No dedicated billing/payment page or payment-provider flow observed | Plans, checkout, receipts, renewals, refunds and failure handling |
| Notifications | Inbox/preferences/delivery calls present | Real-time or polling UX, unread states, delivery preferences and accessible alerts |
| Support/incidents | No dedicated support/incident workspace observed | Member support requests, case ownership, escalation and status history |
| MAC | Administration and demo-data controls partially present | Complete operational controls, safe confirmation, auditability and server-backed state |
| MAD | Aggregate analytics UI present | Reliable live metrics, freshness indicators, scoped analytics and error states |
| Platform/tenant administration | Tenant provisioning/settings UI present | Transaction-safe workflows, tenant lifecycle, branding, region and entitlement controls |
| Localization/RTL | No complete locale switcher or RTL acceptance established | Translation catalogs, locale-aware dates/numbers/currency, RTL layout |
| Accessibility/mobile | No browser or assistive-technology evidence available | Keyboard, screen-reader, contrast, responsive and touch acceptance |
| Privacy/account settings | Consent, export and deletion request calls present | User-facing settings, request tracking, legal-hold explanations and verified completion receipts |

## Immediate implementation order

1. Establish a reproducible dependency install and unblock the frontend type-check/build.
2. Split the monolithic application into authenticated layouts, role navigation, feature pages, reusable forms/tables/dialogs and typed API modules without changing authorization semantics.
3. Complete missing member-facing communication, private media, account/privacy settings, notification and support experiences.
4. Complete provider/counselor, billing/subscription, chapter and event workflows.
5. Complete MAC/MAD operational controls, tenant branding/localization and platform lifecycle screens.
6. Add browser E2E, accessibility, responsive and negative authorization tests for every role and tenant boundary.
7. Integrate the reconciled candidate into GitHub only through reviewed, provenance-preserving commits; then verify the exact integrated commit.

## Release rule

A screen is not considered operational merely because it renders or calls an endpoint. Each workflow must demonstrate correct loading, validation, success, empty, failure, retry, permission-denied and responsive/accessibility states, with server-side authorization and tenant isolation verified. Production remains **NO-GO** until the full release gate passes.
