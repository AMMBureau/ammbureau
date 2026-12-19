# Round206 — mobile navigation Escape dismissal

**Date:** 2026-12-19  
**Scope:** frontend preview-shell accessibility and navigation behavior  
**Branch:** `fix/frontend-mobile-escape-close-20261219`

## Change

The mobile sidebar now closes when the user presses Escape while it is open. The keydown listener is installed only while the drawer is open and removed on close/unmount, avoiding a persistent global listener. Existing close button and scrim behavior remain unchanged.

## Validation

- Added a Node test asserting the Escape handler and listener cleanup are present.
- The change is isolated to the frontend preview shell; it does not connect authentication, API, tenant context, or live member data.
- Dependency-backed build and browser keyboard testing remain subject to the existing environment gate and must pass before this can be called runtime-verified.

## Status

This is a focused accessibility fix, not completion of the whole frontend or ecosystem. Production remains NO-GO pending source reconciliation, authenticated API integration, build, E2E and deployment acceptance.
