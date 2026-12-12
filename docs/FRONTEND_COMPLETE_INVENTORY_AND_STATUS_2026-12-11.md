# AMMB Complete Frontend Inventory and Status

**Snapshot date:** 11 December 2026 (recovery-candidate inspection performed in the active workspace on 12 December 2026 UTC).  
**Scope:** recovered frontend source, intended product areas listed in the project handoff, and integration/release status.  
**Status rule:** source presence is not equivalent to a complete workflow, passing browser tests, canonical GitHub integration, or production readiness.

## 1. Executive assessment

The recovered candidate contains a React 18 / TypeScript / Vite frontend. The primary application is concentrated in `src/App.tsx` (approximately 102 KB in the inspected snapshot), supported by `src/components`, `src/lib`, and CSS token/style files. The page type declares 15 application page identifiers: `overview`, `profile`, `discovery`, `introductions`, `wali`, `verification`, `reports`, `services`, `chapters`, `events`, `mac`, `mad`, `audit`, `platform`, and `moderation`. Authentication is a separate screen/state machine, not one of those page identifiers.

The frontend is a substantial foundation, not a complete product frontend. Several major areas are partial, while secure communications, voice/video, payments, localization, and support/operations experiences do not exist as complete dedicated experiences in the inspected frontend.

## 2. Existing application page inventory

| # | Frontend module | Source-present functionality | Status |
|---:|---|---|---|
| 1 | Authentication (separate screen) | Login, registration, email verification, password reset, MFA enrollment, recovery codes, appeal submission | Partial |
| 2 | Dashboard / Overview | Welcome area, profile status, role, discovery/events shortcuts, community principles | Basic |
| 3 | Member Profile | Profile editing, password change, data export, privacy consent, notification preferences/inbox, deletion request | Partial |
| 4 | Match Discovery | Country, region, age and gender filters, saved searches, pagination, profile discovery | Partial |
| 5 | Introductions | Requests, acceptance/decline, Wali review, meeting-time recording | Partial |
| 6 | Wali & Family | Invitations, connections, Wali relationship workflow | Partial |
| 7 | Verification | Manual verification request and review workflow | Partial |
| 8 | Safety Reports | Submit reports, blocked members, deletion requests, legal holds, erasure previews | Partial |
| 9 | Moderation Workspace | Cases, assignment, status, escalation, evidence, enforcement and appeals | Partial |
| 10 | Nikah & Services | Nikah checklist, counseling, appointment requests, Mahr preparation | Partial |
| 11 | Regional Chapters | Chapter listing and chapter creation controls | Partial |
| 12 | Events | Community event listing and event creation/publication | Partial |
| 13 | Master Admin Console (MAC) | Tenant settings, chapters, account roles, demo data, notification delivery health | Partial |
| 14 | Master Admin Dashboard (MAD) | Dashboard metrics and advanced tenant analytics | Partial |
| 15 | Platform Administration | Tenant provisioning, tenant registry, plans and feature flags | Partial |
| 16 | Audit Log | Administrative audit-log view | Partial |

**Counting clarification:** there are 15 identifiers in the `Page` union plus a separate authentication screen, hence 16 functional entries above. Authentication is not a sixteenth `Page` identifier.

## 3. Required product areas without complete dedicated frontend experiences

| Required product area | Status in inspected frontend |
|---|---|
| Secure member-to-member chat | Not implemented as a dedicated experience |
| Wali/chaperone group conversations | Not implemented |
| Voice and video calling | Not implemented |
| Voice notes | Not implemented |
| Private photo galleries and photo permissions | Concept / incomplete; current profile/discovery UI does not provide a complete private gallery flow |
| Secure document upload centre | Incomplete |
| Subscription management | Not implemented |
| Ongoing payment and billing screens | Not implemented |
| Refund and payment reconciliation screens | Not implemented |
| Service-provider marketplace | Incomplete |
| Complete counselor/provider portal | Incomplete |
| Translation and language selection | Not implemented |
| Right-to-left language interface | Not implemented |
| Full notification centre | Incomplete; notification inbox/preferences exist in profile workflow |
| Dedicated support-ticket centre | Not implemented |
| Dedicated monitoring and incident dashboard | Not implemented |
| Complete mobile/offline experience | Incomplete |
| Complete tenant branding and custom-domain interface | Incomplete |

## 4. Design and technical foundation

- React 18, TypeScript, Vite and Lucide React.
- Shared authenticated application shell, sidebar navigation, tenant context, account controls and page content.
- CSS styles and token file exist; responsive CSS exists but does not establish full device coverage.
- The main application remains concentrated in a very large `src/App.tsx`; the feature areas have not yet been split into independently maintainable route/page modules.
- Reusable components currently include `EmptyState`, `StatCard`, and `StatusBadge`.
- `src/lib/api.ts`, `src/lib/tenant.ts`, and API path-safety helpers provide shared client infrastructure.

## 5. Role/navigation correction applied in this snapshot

The MAC navigation entry previously included `chapter_admin` and `event_organizer`. This was broader than the least-privilege project access model. It has been changed to `master_admin` and `admin` only. MAD remains visible to `master_admin`, `admin`, and `chapter_admin`. Platform Administration remains separately gated by both the master-admin role and `platformRole === 'platform_admin'`.

A new contract suite `scripts/frontend-role-navigation-tests.mjs` asserts these three rules and is included in `npm run test:offline`.

**Limit:** navigation visibility is not an authorization boundary. API permission checks remain authoritative, and direct page/state manipulation must be tested separately.

## 6. Verification and integration status

| Dimension | Status | Evidence / limitation |
|---|---|---|
| React application foundation | Present | `src/main.tsx`, `src/App.tsx`, components and styles |
| Main dashboard and navigation | Present | Main app shell and page identifiers |
| Authentication screens | Partial | Multiple auth modes exist; complete browser journey not verified |
| Member/matchmaking screens | Partial | Existing profile/discovery/introductions workflows |
| Wali/family screens | Partial | Existing invitations/relationship UI |
| Safety/moderation/privacy screens | Partial | Existing forms/workspaces; runtime and lifecycle completeness not established |
| MAC/MAD/platform screens | Partial | Existing admin views and actions; not complete operational consoles |
| Communication ecosystem | Not implemented as complete dedicated frontend |
| Payments/subscriptions | Not implemented as complete dedicated frontend |
| Localization/RTL | Not implemented |
| Complete responsive design system | Incomplete |
| Full frontend/browser test coverage | Not verified |
| Full application build | Blocked in prior recorded verification by missing `vite/client` type definitions and absent installed dependencies |
| Canonical GitHub integration | Not verified; last verified canonical `main` lacked application source roots |
| Production deployment | Not verified; production remains NO-GO |

After adding the role-navigation contract suite, `npm run test:offline` completed with 258 passing tests, 0 failures and 0 skips in this recovered workspace. The new suite contributes 3 tests. This remains an offline contract result, not browser E2E or live API verification. The environment previously had no `node_modules`; dependency installation and build therefore remain release blockers until reproduced successfully.

## 7. Target frontend architecture

```text
src/
  app/                 # app shell, router, providers, route guards
  components/          # shared layout, navigation, forms, tables, dialogs
  features/
    auth/ dashboard/ members/ discovery/ introductions/ wali/
    verification/ moderation/ privacy/ chapters/ events/ services/
    notifications/ mac/ mad/ platform/ billing/ communication/
  hooks/
  lib/
  types/
  styles/
```

Refactor incrementally, preserving current workflows and adding tests before moving code. Avoid a risky wholesale rewrite.

## 8. Completion backlog and acceptance criteria

1. **Access control:** reconcile every navigation item, route/page, role and API permission. Test direct page entry and unauthorized API calls; no UI-only security claims.
2. **Feature modularization:** extract authentication, member, discovery, introductions, Wali, verification, safety, moderation, privacy, chapters, events, services, MAC, MAD, platform and audit modules into feature folders without regressions.
3. **Existing workflows:** complete each listed page's loading, empty, error, success, validation, permission-denied and mobile states; verify all mutations and cancellation/undo boundaries.
4. **Communications:** implement secure one-to-one and Wali/chaperone group messaging, voice notes, call signaling, consent controls, blocking/reporting and retention UX; do not enable live calling until service/security infrastructure is ready.
5. **Media/documents:** implement private photo grants, revocation, secure upload/download, file scanning/quarantine status and retention/deletion states.
6. **Commerce:** implement subscription, billing, payment, refund, reconciliation and provider marketplace experiences only after payment backend/provider contracts and authorization are ready.
7. **Provider services:** complete counselor/provider portal, scheduling, availability, booking lifecycle and privacy-safe communication.
8. **Localization:** language selection, translated copy workflow, locale formatting, RTL layout and accessibility verification.
9. **Notifications/support:** full notification centre, channel preferences, delivery states, support tickets and escalation history.
10. **Operations:** monitoring, incident dashboard, audit views, operational alerts and tenant-safe aggregate reporting.
11. **Responsive/accessibility:** test mobile, tablet and desktop; keyboard, focus, screen readers, contrast, reduced motion and accessible forms.
12. **Build/release:** restore pinned dependencies and lockfile, run typecheck/build, unit/contract tests, browser E2E, API integration tests, security checks and deployment smoke tests; integrate source into canonical GitHub repo and verify commit/PR/merge/deployment evidence.

## 9. Release decision

**Frontend status: INCOMPLETE / NOT RELEASE-VERIFIED. Production: NO-GO.**

Do not infer completion from source presence or offline contract tests. Production acceptance requires reproducible dependency installation, successful TypeScript and Vite builds, browser E2E coverage, backend integration, tenant/role isolation, accessibility/responsive verification, canonical repository integration, and a verified deployment with rollback evidence.
