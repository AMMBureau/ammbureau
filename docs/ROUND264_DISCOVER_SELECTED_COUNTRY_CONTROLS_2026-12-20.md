# Round264 — Discover selected-country preference controls

**Date:** 20 December 2026  
**Base:** `fd5ab233950b753d2786b48b00188315df0c874e`  
**Scope:** Frontend preview usability and accessibility; no backend or live-discovery integration.

## Change

The Discover country preference selector already supported searching all 249 assigned ISO alpha-2 entries, selecting multiple countries/territories, and clearing all selections. However, after selecting several entries, a user could not remove one selected item directly from the selection summary; they had to find it again in the full/search-filtered list or clear every selection.

This change adds an individually removable selected-country chip for each selected ISO code. Each chip:
- displays the corresponding country/territory name;
- is a real keyboard-operable button;
- has an accessible name, "Remove {country or territory}";
- uses the same toggle path as the checkbox, keeping state consistent;
- is shown only when one or more items are selected;
- receives light/dark theme styling.

The existing session-only disclosure remains unchanged. This control does not persist preferences, call an API, or affect live member discovery.

## Regression coverage

Added a frontend accessibility contract asserting the selected-items group, accessible removal label, toggle callback and visible-focus contract. Existing country dataset/search and navigation tests remain unchanged.

## Acceptance boundary

Run the frontend CI workflow (clean `npm ci`, TypeScript/Vite production build, and all Node contract tests) on the PR head and after merge. This remains a frontend preview usability improvement, not authenticated product integration. The full recovered frontend, backend API, tenant/consent enforcement, runtime/E2E acceptance and production release gates remain outstanding. Production remains **NO-GO**.
