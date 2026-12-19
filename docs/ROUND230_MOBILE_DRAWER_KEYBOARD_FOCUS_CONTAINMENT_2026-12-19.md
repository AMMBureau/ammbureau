# Round230 — Mobile drawer keyboard focus containment (19 December 2026)

## Finding

The mobile navigation drawer already dismissed on Escape and returned focus to its menu trigger when closed. However, opening it left focus on the trigger behind the drawer, and Tab navigation was not contained within the visible drawer. Keyboard users could therefore continue tabbing into the obscured page.

## Change

- Move focus to the drawer's close control when the mobile drawer opens.
- Keep forward and reverse Tab navigation within visible, enabled controls inside the drawer.
- Preserve Escape dismissal.
- Restore focus to the menu trigger after dismissal.
- Add a frontend accessibility contract test for the focus lifecycle and containment branches.

The containment logic filters controls by rendered client rectangles so controls hidden by the mobile closed-state CSS are not included.

## Verification

The change is submitted as a focused PR and must pass the repository's frontend build, navigation tests and recovery-governance checks before merge. Results are recorded from the final PR head and post-merge main commit when available.

## Scope and limitations

This modifies only the existing React/Vite preview shell. It does not integrate recovered full application source, implement authentication or live APIs, or establish that MAC/MAD, Telegram, the autonomous AI agent, tenant isolation or production deployment are operational. Browser-level screen-reader and device testing remains recommended.

**Release status: Production NO-GO.**
