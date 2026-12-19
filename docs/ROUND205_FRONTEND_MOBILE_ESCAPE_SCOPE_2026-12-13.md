# Round205 — Mobile navigation Escape scope correction

Date: 2026-12-13

## Finding
Round204 attached Escape handling to the sidebar itself. Escape was therefore handled only while keyboard focus was inside the sidebar; after opening the mobile drawer and moving focus elsewhere within the application shell, Escape would not close it.

## Change
- Moved Escape handling to the authenticated application shell so key events from any descendant are handled while the mobile drawer is open.
- Kept behavior conditional on the drawer being open.
- Closing the drawer restores focus to the navigation toggle.
- Added regression tests ensuring the handler remains at shell scope rather than sidebar-only scope.

## Validation
- Focused frontend regression suite: 14 passed, 0 failed, 0 skipped.
- TypeScript TSX transpilation diagnostics: 0.
- Full browser/mobile/screen-reader tests were not run; this extracted recovery workspace does not contain the full package/dependency tree.

## Scope
This is a targeted correction to the recovered frontend candidate. It does not establish full accessibility conformance, canonical `main` integration, complete application buildability, or production readiness.
