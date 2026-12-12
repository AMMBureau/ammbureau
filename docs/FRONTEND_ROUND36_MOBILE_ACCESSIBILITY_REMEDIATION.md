# Round36 — Frontend navigation accessibility remediation

**Date:** 11 December 2026 (workspace timestamps may show 12 December UTC).  
**Scope:** recovered Round23 source archive with the Round35 frontend/MAC patch replayed, followed by mobile-navigation accessibility changes.

## Changes implemented in the recovered candidate

- MAC navigation visibility is limited to `master_admin` and `admin`.
- MAD remains visible to `master_admin`, `admin`, and `chapter_admin`.
- Platform Administration requires `master_admin` and `platformRole === 'platform_admin'`.
- Mobile menu toggle exposes an accessible name, `aria-expanded`, and `aria-controls`.
- Sidebar contains a labelled primary navigation landmark.
- Current page is exposed using `aria-current="page"`.
- Escape closes the mobile menu and restores focus to its toggle.
- Closed off-canvas navigation is hidden on mobile so off-screen links are not keyboard-focusable.

## Verification

- Focused navigation/accessibility tests: **7 passed, 0 failed**.
- Full `npm run test:offline`: **253 passed, 0 failed, 0 skipped** in this re-extracted Round23 candidate after replaying Round35.
- `npm run build`: blocked with TS2688 because `vite/client` type definitions are unavailable; dependencies are not installed in this workspace.
- Browser E2E and assistive-technology testing: not run.

The 253-test result belongs to this freshly reconstructed archive. It does not imply that other un-replayed Round28–34 patches are present and is not a live-browser accessibility certification.

## Integration and release status

This is a remediation in the recovered source candidate. The canonical repository still has no integrated application source root, so this change is preserved as a replayable recovery script and status record rather than represented as merged application code. No production deployment is claimed. Apply only against the matching recovered frontend baseline, then run the full build and browser E2E suite.

## Next frontend backlog

Continue feature-by-feature through authentication, dashboard, member profile, discovery, introductions, Wali/family, verification, safety reports, moderation, Nikah/services, chapters, events, MAC, MAD, platform administration, audit log, communication, private media/documents, billing, marketplace/provider portal, localization/RTL, notification centre, support, operations dashboard, responsive design and accessibility. Each module needs explicit loading/empty/error/success/permission states, API authorization checks, browser E2E, and tenant-isolation verification.
