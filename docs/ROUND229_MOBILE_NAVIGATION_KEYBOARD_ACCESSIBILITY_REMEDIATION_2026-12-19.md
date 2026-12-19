# Round229 — mobile navigation keyboard-accessibility remediation (19 December 2026)

**Repository:** `AMMBureau/ammbureau`  
**Canonical branch:** `main`  
**PR:** [#164](https://github.com/AMMBureau/ammbureau/pull/164)  
**Merge commit:** `5ca075a8dde96d415665a961d1f6df828c0b9802`  
**Release decision:** Production remains **NO-GO**.

## Finding

The preview frontend's mobile sidebar used an off-screen CSS transform when closed, but remained in the document's keyboard focus order. Keyboard users could tab to controls that were not visible. Closing the menu did not consistently return focus to the menu trigger.

## Change merged

- At the mobile breakpoint, the closed sidebar now uses `visibility: hidden`; the open state restores visibility.
- The menu trigger is referenced with React `useRef`.
- When the mobile menu transitions from open to closed, focus is returned to the menu trigger. This covers Escape, close button, scrim and selecting a navigation destination.
- Added regression contracts to `frontend/tests/mobile-navigation-escape.test.mjs` for mobile-only hidden-state behavior and focus restoration.

## Verification

On final PR head `e8243ccbe1a08aa8ed5a01d5b17eae4be0025cce`:

| Check | Result |
|---|---|
| Frontend navigation unit tests | Passed |
| Recovery documentation invariants | Passed |
| Frontend clean install, TypeScript/Vite build and frontend contract tests | Passed |

PR #164 was squash-merged to `main` at `5ca075a8dde96d415665a961d1f6df828c0b9802`. Post-merge main-commit frontend-build and governance checks were queued at the time of this record; their conclusions must be inspected separately.

## Scope boundary

This is a mobile keyboard-accessibility correction to the React/Vite preview shell. It does not create authentication, authorization, live route/API integration, member data access or complete application workflows. It does not change the production readiness decision.

## Continuing P0/P1 work

- Recover and reconcile the complete Round20, Round23, Iteration16 and later security source lineages without destructive overlay or provenance loss.
- Recover missing historical patch/archive payloads and independently verify exact bytes and parent lineage.
- Integrate the complete frontend and backend application through a reviewed application branch and immutable path/hash manifest.
- Restore the complete application dependency graph and reproducible full-system build; the isolated frontend lockfile is not the complete application lockfile.
- Wire authenticated member, discovery, introduction, Wali/family, verification, safety, moderation, chapter/event, notification and administration workflows to server-enforced tenant/role/ownership/consent controls.
- Implement and verify MAC/MAD vault, provider-independent deployment orchestration and secure Telegram provisioning; do not commit secret values.
- Complete the multi-dimensional autonomous agent lifecycle with explicit permission boundaries, consent, audit, escalation and safety controls.
- Run disposable multi-tenant MongoDB/API, browser E2E, privacy, audit-failure, erasure, backup/restore, rollback and staging acceptance.
- Resolve repository ruleset/branch-protection issue #1 through an authorized GitHub administrator; the current connected integration has not demonstrated permission to configure it.

## Release gate

The mobile navigation fix is merged and its PR-head CI passed. The full AMMB application is not yet integrated or operationally certified. Production remains **NO-GO** until all required source, build, security, runtime, staging and recovery acceptance criteria pass on the exact release commit.
