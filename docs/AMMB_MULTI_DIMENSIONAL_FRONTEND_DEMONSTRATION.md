# AMMB — Multi-dimensional frontend demonstration and Discover country coverage

**Recorded:** 2026-12-19  
**Repository:** `AMMBureau/ammbureau`  
**Canonical branch:** `main`

## Purpose

Record the current frontend implementation accurately, distinguish the chat-native demonstration from the actual React application, and track the Discover country-filter milestone without overstating live functionality.

## Actual repository implementation

The canonical `frontend/src/App.tsx` contains a React dashboard/navigation shell with these areas:

- Overview
- My profile
- Discover
- Introductions
- Wali & family
- Verification
- Reports
- Services
- Chapters
- Events
- Notifications
- MAC
- MAD
- Audit trail
- Platform settings
- Moderation
- Help & support

The shell includes navigation, role-preview selection (User/Admin/Super Admin), a theme toggle and preview notices. The role selector is a local preview control, not authentication or authorization. The non-Discover product modules still render preview placeholders and do not load live member records or call the complete product API.

## Discover country-filter implementation — completed frontend milestone

PR [#162](https://github.com/AMMBureau/ammbureau/pull/162) was merged into `main` on 19 December 2026.

The canonical frontend now includes:

- A baseline of **195 countries**: 193 UN member states, the Holy See and the State of Palestine.
- A unique ISO 3166-1 alpha-2 code for each record.
- Search by country name and exact two-letter code.
- Multi-select country preferences, selected-country display and per-country deselection.
- Clear/Any country behavior, represented by an empty selection.
- A separately documented boundary excluding territories and dependencies from the 195-country baseline.
- Automated checks for count, unique codes, name/code search and empty-search behavior.

The merged canonical source includes `frontend/src/countries.mjs`, `frontend/src/countries.d.mts`, `frontend/src/countries.test.mjs` and the Discover selector in `frontend/src/App.tsx`.

GitHub Actions for the merged `main` head `614b7ba663203bb9fce43bf4ce2da7e3ac21b78a` completed successfully:
- Frontend build and tests: run [50463521925](https://github.com/AMMBureau/ammbureau/actions/runs/50463521925).
- Recovery governance: run [50463521908](https://github.com/AMMBureau/ammbureau/actions/runs/50463521908).

This closes the **frontend country-list and local selector** gap. It does not close the live discovery workflow.

## Remaining Discover integration

The country selector currently keeps selection in local React component state. The preview shell does not connect it to an authenticated discovery API. Still required:

1. Persist selected country codes in the member's saved discovery preferences/search.
2. Add server-side country filtering to the real discovery query and combine it with region, age, gender and other approved criteria.
3. Enforce authenticated tenant/chapter scope and field-level member visibility/consent on the server; never trust the UI role selector.
4. Add API validation, pagination, sorting, empty-state and error handling.
5. Add route/API tests, cross-tenant denial tests and authenticated browser E2E for the complete Discover flow.

## Chat-native demonstration boundary

The interactive demonstration shown in ChatGPT is local simulation state. It is not the deployed React/Vite application and does not connect to live member records, APIs, authentication, tenant services or external providers. Never report simulated interactions as production functionality.

## Current status

| Area | Status |
|---|---|
| Dashboard/navigation shell | Present; preview workspace |
| 17 workspace navigation areas | Present |
| Role preview | Present; not authentication/authorization |
| Discover 195-country dataset | Integrated on canonical main |
| Country search and local multi-select | Integrated and covered by frontend tests |
| Country preference persistence | Not integrated |
| Authenticated discovery API | Not integrated |
| Tenant/chapter and consent enforcement end-to-end | Not runtime-verified |
| Other product modules | Preview placeholders; live API integration pending |
| Full application production readiness | Not established; production remains NO-GO |

## Acceptance boundary

The 195-country frontend dataset/selector milestone is accepted based on the merged source and successful main-branch frontend workflow. The end-to-end Discover feature remains open until country preferences are persisted, server filtering and authorization are wired, and authenticated API/browser tests pass.
