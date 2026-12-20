# Round283 — Discover session preferences and post-merge acceptance

**Date:** 20 December 2026  
**Repository:** AMMBureau/ammbureau  
**Implementation PR:** [#219](https://github.com/AMMBureau/ammbureau/pull/219)  
**Merged commit:** `bc43531c34128e83b76d005ab99f37b15f46f4ad`

## Delivered

Discover country preferences now:
- hydrate from tab-scoped `sessionStorage` when the preview app loads;
- persist changes during the tab's browser session, so selections survive a page reload;
- store only assigned ISO 3166-1 alpha-2 codes in the existing 249-entry catalogue;
- normalize ordering and remove duplicates;
- reject unknown/malformed values;
- fail safely to unrestricted selection if storage is unavailable or corrupt.

The UI explicitly tells members that this is preview-only state. It is **not** persisted to an authenticated member profile and does **not** filter live discovery. No server API, tenant scope, consent workflow or member data was added or implied.

## Test and CI evidence

PR #219 initially exposed two stale accessibility-contract assertions that expected the former non-persistent behavior. Those assertions were updated to require the session hydration/persistence behavior and accurate preview disclosure.

Post-merge push workflow run [50602590473](https://github.com/AMMBureau/ammbureau/actions/runs/50602590473) completed successfully:
- Install from committed frontend lockfile — passed.
- Type-check and Vite production build — passed.
- Frontend contract tests — passed.

Post-merge recovery governance run [50602590434](https://github.com/AMMBureau/ammbureau/actions/runs/50602590434) completed successfully.

A separate duplicate PR #221 was closed unmerged after PR #219 landed; it contains no additional implementation.

## Remaining Discover / frontend integration

- Connect authenticated member preferences API with server-side validation and tenant/chapter scoping.
- Define explicit consent and privacy behavior before storing member-level discovery preferences.
- Apply country preferences to server-side discovery query construction, not client-only filtering.
- Add authenticated API and browser E2E tests for save/load/clear, tenant isolation, consent withdrawal and stale/invalid values.
- Keep the preview's session-only fallback distinct from authenticated account persistence.

## Release boundary

This change improves the frontend preview only. It does not complete the AMMB application frontend, authenticated backend, member discovery lifecycle, Wali/family flows, moderation, autonomous agent, MAC/MAD, or production deployment.

**PRODUCTION: NO-GO.** The 97-requirement production acceptance register remains **0/97 production-certified**. Do not treat frontend build/contract CI as live runtime or end-to-end acceptance.

Never commit credentials, private member data, database connection strings or secret values.
