# Round181A — Frontend candidate module audit and remediation backlog

Date: 2026-12-11  
Candidate: Round23 archive, `ammb-round21-next`  
Status: static source inspection only; not canonical GitHub application source.

## Inventory

The candidate frontend currently contains:

- `src/App.tsx`: authentication and the main application shell; all major page branches are concentrated here.
- `src/main.tsx`: React entry point.
- `src/styles.css` and `src/styles/tokens.css`: global styling and design tokens.
- `src/lib/api.ts`, `src/lib/apiPathSafety.mjs`, `src/lib/apiPathSafety.d.mts`: API transport and path safety.
- `src/lib/tenant.ts`: tenant slug context.
- `src/components/StatusBadge.tsx`, `StatCard.tsx`, `EmptyState.tsx`: small shared UI components.

The main app currently has page branches for overview, profile, discovery, introductions, Wali/family, verification, reports, services, chapters, events, MAC, MAD, audit, platform administration and moderation. These are page branches in one file, not independently owned route modules.

## Directly observed frontend gaps

1. **Authentication/MFA:** MFA enrollment displays a manually copied secret and authenticator URI; the source explicitly says no QR image is provided. Add a secure QR enrollment experience, verify the URI is not logged, and retain recovery-code one-time display and safe download/copy behavior.
2. **Application composition:** `App.tsx` is heavily compressed and combines authentication, navigation, data fetching, page rendering, permissions, forms, and admin workflows. Extract typed page modules and reusable form/data hooks before adding more workflows.
3. **Routing and navigation:** page selection is a local `Page` union with conditional branches. Add explicit route definitions, not-found handling, route-level authorization checks, deep-link behavior, and browser back/forward tests.
4. **Tenant context:** the UI lets a user enter a tenant slug at authentication. Verify tenant context is derived/validated server-side and cannot be changed to cross tenant boundaries after authentication; cover stale session and tenant-switch behavior.
5. **MAC/MAD:** dashboard values depend on API/database availability. Add explicit loading, empty, partial-data, error, retry, and stale-data states; ensure every privileged action is permission-gated in both UI and API.
6. **Platform tenant provisioning:** UI itself warns that tenant and initial admin are separate writes, not transactional. Keep provisioning disabled in production until server-side atomicity/compensation and duplicate/concurrency tests pass.
7. **Privacy and erasure:** UI explicitly states erasure execution is not implemented; preview only is non-destructive. Keep completion controls from implying actual deletion. Add processor/backup propagation and receipt status only after those systems exist and are tested.
8. **Identity and evidence handling:** UI warns not to upload sensitive identity documents. Do not add document upload until encrypted storage, malware quarantine, access logging, retention, deletion and backup propagation are integrated.
9. **Accessibility:** no automated browser accessibility evidence is present in this candidate. Add keyboard-only flows, semantic landmarks, focus management, labels/errors, contrast, reduced-motion and screen-reader tests.
10. **Responsive behavior:** no viewport/device browser evidence is present. Test narrow mobile, tablet, desktop and zoom/reflow for navigation, forms, tables, moderation queues and MAC/MAD dashboards.
11. **Frontend test coverage:** the current 246 passing offline contracts are not browser E2E. Add component tests, API-mocked page tests, authenticated role matrix tests, and Playwright journeys against a disposable API/database.
12. **Design system:** the shared component set is minimal. Define consistent form controls, dialogs, tables, alerts, loading skeletons, pagination, empty/error states and responsive navigation using the existing tokens.

## Required frontend acceptance suite

- Clean install from a verified dependency manifest and genuine lockfile (never fabricate one).
- `tsc --noEmit` and Vite production build succeed on the exact reviewed commit.
- All page routes render under every authorized role and are denied for unauthorized roles.
- Auth: registration, verification, login, password reset, TOTP setup/confirmation, recovery codes, session expiry/revocation and logout.
- Member: profile, consent preferences, discovery filters, introductions, Wali relationship, verification, safety report, blocks and data export.
- Admin: moderation assignment/appeal/enforcement, chapter/event administration, audit views, privacy request review and legal holds.
- MAC/MAD: tenant-scoped metrics, demo data lifecycle, notification health, settings, plan/feature entitlements, safe failure/retry.
- Tenant isolation: change slug/header, stale session, cross-tenant deep link, cached response and direct API request must not expose another tenant.
- Accessibility and responsive suites pass on supported browsers and viewports.
- No sensitive values appear in client logs, URLs, analytics or error messages.

## Status semantics

- **Candidate-present:** source UI exists in the recovered archive.
- **Integrated:** exact reviewed source is in canonical GitHub application tree.
- **Built:** dependency-backed TypeScript and production bundle succeed.
- **Runtime-tested:** browser journeys pass against the live disposable API/database.
- **Operational:** monitoring, access controls, rollback and support procedures are active.

At this audit date, the frontend is candidate-present, not integrated, not built, and not runtime-tested. Do not describe it as complete or operational.
