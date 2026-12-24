# Round456 — Discover country preference persistence implementation
**Date:** 24 December 2026  
**Main baseline:** `135d595c29034ff038eef6f85a1153cd751ef14e`  
**Merged implementation:** [PR #463](https://github.com/AMMBureau/ammbureau/pull/463)  
**Main commit:** `43a58e983c78f0350432266103428215ff4dd929`

## Change delivered

The Discover country preference preview previously used `sessionStorage`, so selections were scoped to one tab session. PR #463 replaces it with browser `localStorage` for the non-sensitive ISO alpha-2 country/territory filter selection.

The change:
- persists preferences across browser restarts on the same origin and browser profile;
- retains the 249-entry assigned ISO alpha-2 catalogue as the validation allowlist;
- removes duplicates, rejects unknown/malformed codes and sorts saved values;
- safely handles unavailable, denied or corrupt browser storage without breaking the preview;
- preserves an explicit empty array as the unrestricted selection;
- updates the UI to state that this is browser-local preview state only.

## Validation evidence

All three PR-head workflows passed on commit `c305079a84a611402168ebc6596cc44a6ae8e409`:
- Frontend navigation tests: [run 51550105544](https://github.com/AMMBureau/ammbureau/actions/runs/51550105544) — success.
- Frontend build and tests: [run 51550106003](https://github.com/AMMBureau/ammbureau/actions/runs/51550106003) — success.
- Recovery Governance: [run 51550105563](https://github.com/AMMBureau/ammbureau/actions/runs/51550105563) — success.

The first run on the earlier PR head failed because an accessibility source-contract test still asserted the old session-storage wording. The assertion was corrected in the PR branch; the rerun on the final PR head passed. This failure and correction are retained here for traceability.

## Explicit non-goals and remaining work

This does **not** provide:
- authenticated member-account persistence;
- cross-device or cross-browser synchronization;
- live server-side discovery filtering;
- tenant context, authorization or API integration.

Browser-local preferences are not a substitute for server-side profile preferences. When the authenticated backend and discovery route are recovered and verified, account persistence and server filtering must be implemented there, with actor/tenant derived from the authenticated session and field-level privacy enforced server-side.

**Production remains NO-GO.** This is a narrow, tested frontend preview improvement, not completion of the Discovery module.
