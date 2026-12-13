# AMMB whole-frontend operationalisation — 13 December 2026

## Purpose and release rule

This is an evidence-backed checkpoint for the whole AMMB frontend. It is not a completion declaration. A feature is not considered operational merely because a label, screen, API route, or offline contract test exists. Each module must be implemented, role/tenant guarded, integrated to its real API, covered by success/empty/loading/error states, tested in a browser, and verified against a live disposable environment.

Production remains **NO-GO** until dependency-backed build, browser, API, security, tenant-boundary, privacy, deployment, monitoring, and recovery gates pass.

## Source artifact reviewed

- Library archive: `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip`
- SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`
- Archive entries: 250
- Extracted project root: `ammb-round21-next/`
- Frontend entry points: `src/App.tsx`, `src/main.tsx`, `src/lib/api.ts`, `src/lib/tenant.ts`
- Server source: Express/Mongoose under `server/`
- UI route union contains 15 pages: overview, profile, discovery, introductions, wali, verification, reports, services, chapters, events, mac, mad, audit, platform, moderation.
- A source scan found 56 distinct API path strings in the UI.
- This is a recovery candidate; it is not proof of a complete product UX.

## Reproduced test evidence

Executed from a clean extraction of the archive:

```
npm run test:offline
# tests 246
# pass 246
# fail 0
# skipped 0
```

This is offline contract-test evidence only. It is not a browser E2E run, production build, live API acceptance, or security penetration test.

## Build and dependency blocker

- `package.json` declares React 18, Vite 6, TypeScript 5.7, and related dependencies.
- No `package-lock.json`, `npm-shrinkwrap.json`, `pnpm-lock.yaml`, or `yarn.lock` exists in the extracted root.
- The previously reproduced build failure is TypeScript `TS2688`: missing type definition file `vite/client`.
- A fresh dependency installation attempt did not complete within the available execution window. It did not establish a successful install and did not produce a verified lockfile.
- Do not fabricate a lockfile or report a successful build until the package registry install succeeds and the generated lockfile is reproducible.

## Frontend workstream acceptance register

| Workstream | Current evidence in candidate | Remaining operational acceptance |
|---|---|---|
| Authentication and account security | Login/register/verification/reset/MFA UI and API client calls present | Browser flows, email provider, MFA recovery/step-up, session expiry/revocation |
| Member onboarding and profile | Profile page/API and consent/preferences calls present | Complete onboarding, validation, media controls, lifecycle and accessible UX |
| Discovery and saved searches | Search filters, pagination and saved-search API calls present | End-to-end relevance, privacy projection, consent, empty/error states |
| Introductions | Introduction list/API and action controls present | Full request/accept/decline/withdraw lifecycle and notifications |
| Wali and family | Wali page and invitation/relationship API calls present | Invitation acceptance, revocation, family permissions and consent E2E |
| Verification | Candidate submission and reviewer controls present | Operational review queue, evidence provider and secure upload/quarantine acceptance |
| Safety reports and blocking | Report/block UI and API calls present | Full reporting, appeals, escalation, notification and block lifecycle E2E |
| Moderation | Case workspace, appeals and evidence UI present | Live case assignment, SLA, evidence quarantine, enforcement and appeal acceptance |
| Nikah and services | Checklist, counselors, appointments and mahr UI/API present | Provider/booking workflow, notifications, payment where required |
| Chapters and regional operations | Chapter listing and admin API calls present | Chapter creation/edit lifecycle, scoped staff UX and regional localization |
| Events | Event listing and creation/admin API calls present | Registration, capacity, attendance, cancellations and event notifications |
| Notifications | Inbox, read-all, preferences and delivery health UI/API calls present | Actual email/push provider delivery, retries, preferences and browser tests |
| MAC | Tenant settings, account roles, demo-data and notification controls visible | Complete configuration inventory, safe secret handling, Vercel sync, role matrix and audit |
| MAD | Admin overview and optional analytics API calls present | Full operational KPIs, drilldowns, exports and tenant-scoped analytics acceptance |
| Platform administration | Tenant provision/plan/feature flag/status UI present | Atomic provisioning, lifecycle safety, billing integration and tenant-boundary E2E |
| Audit and privacy rights | Audit, export, deletion, holds and erasure-plan controls referenced | Erasure executor, backup propagation, receipts, retention and failure-injection acceptance |
| Communications | No dedicated chat/messaging/call page is present in the 15-page route union | Product decision and implementation of secure member communications if in approved requirements |
| Payments and subscriptions | No dedicated member checkout/payment page is present in the route union | Billing provider, checkout, receipts, renewals, refunds and entitlements UI |
| AI-assisted member services | No dedicated AI-agent page is present in the route union | Approved AI scope, consent, tool permissions, human escalation and audit UI |
| Localization and accessibility | Shared styles and regional fields exist | Language catalog, RTL, keyboard/screen-reader, contrast and responsive browser acceptance |

The entries above are evidence summaries, not claims that the listed feature is fully implemented. In particular, the absence of a dedicated page is a visible UI gap to reconcile against the approved requirements register, not permission to remove a requirement.

## Immediate execution sequence

1. Reconcile source lineage and API compatibility across Round20, Iteration16, Round23 and later patches. Do not blindly overlay snapshots.
2. Establish a single canonical frontend source tree with a manifest of file hashes and provenance.
3. Create a 97-requirement-to-26-workstream frontend traceability matrix and map every requirement to route, component, API, permission, tests and evidence.
4. Close visible UI gaps (communications, payments, AI-assisted workflows, onboarding and any other approved requirements) rather than assuming the current 15 routes are exhaustive.
5. Restore dependencies using a reachable, approved registry; generate and commit a genuine lockfile; run typecheck and Vite production build.
6. Run browser E2E for every role and every route, including loading, empty, error, success, forbidden and tenant-mismatch states.
7. Run disposable-environment API/security/privacy/tenant tests and deployment smoke tests.
8. Merge only reviewed, independently verified source through PRs. Keep production NO-GO until release gates pass.

## Repository integration status at this checkpoint

- Canonical `main` was rechecked and still contains recovery/documentation/scripts rather than the integrated application source tree.
- PR #85 is a draft frontend foundation shell; it is not the full recovered application.
- PR #89 and PR #93 are draft audit/documentation evidence.
- This checkpoint is isolated on branch `frontend/round23-operationalisation-2026-12-13`, based on the existing frontend integration bootstrap branch. It must not be merged as a substitute for source integration.

## Non-negotiable safeguards

- Never commit credentials, database URIs, API keys, or production secrets.
- Keep MAC-managed secrets out of Git history and documentation; sync only through authorized secret-management integrations.
- Preserve tenant isolation and fail-closed authorization.
- Preserve privacy/erasure safeguards; do not weaken them to make tests pass.
- Do not promote unverified candidate code to `main` or production.
