# Round265 — preserve Discover selections across navigation

**Date:** 20 December 2026  
**Base:** `830084265530b751b74b7c3b1397bff4f3b26104`  
**Scope:** Frontend preview state-lifecycle correction.

## Defect

Round264 added individually removable country/territory selections and correctly disclosed that choices are session-only and not persisted. A follow-up lifecycle review found that the selected-country state lived inside the Discover component. Navigating to another page unmounted that component, silently clearing the choices even though the app session remained active.

## Fix

Lift selected-country state to the root App component and pass it to the Discover component as controlled state. This preserves choices when navigating between workspace areas while keeping them in memory only. A page reload or new app session still clears the selections; no local/session storage, API call, database persistence or live discovery integration is introduced.

## Regression coverage

Added a frontend contract test verifying that selected-country state is owned by the root App component and Discover receives the selected values and setter as props. Existing removable-chip behavior continues to use the shared toggle path.

## Acceptance boundary

Run clean frontend install, TypeScript/Vite build, all contract tests and navigation tests on the PR head and after merge. Production remains **NO-GO**; this change does not complete authenticated discovery or the recovered product frontend.
