# Round775 — Developer OAuth policy workflow repair

**Date:** 29 December 2026  
**Status:** CI wiring correction; no OAuth runtime enablement.

## Finding

The Developer Platform policy workflow contained literal escaped-newline sequences inside quoted path-filter entries. Those entries were not independent GitHub Actions path patterns. The push filter also omitted the token credential and refresh-rotation files, and the workflow test command omitted the refresh-rotation and authorization-code redemption service suites.

## Correction

- Replaced the malformed workflow with valid, independently quoted path patterns.
- Added symmetric pull-request and push coverage for application registration, PKCE, authorization-code validation/redemption, token credential policy/model guards, and refresh rotation.
- Added the corresponding test suites to the workflow command.
- Retained read-only repository permissions.

## Boundary

This is CI coverage only. It does not enable an OAuth endpoint, mint tokens, perform refresh-token CAS, revoke token families or expose credentials. Runtime OAuth remains gated on a separately implemented transactional token service, concurrency testing, live MongoDB verification and security acceptance.
