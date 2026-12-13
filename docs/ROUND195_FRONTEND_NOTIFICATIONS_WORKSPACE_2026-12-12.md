# AMMB Round 195 — Frontend Notifications Workspace

**Date:** 12 December 2026  
**Base:** Round23 recovered candidate archive (SHA-256 `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`).  
**Scope:** isolated recovery-candidate frontend patch only; no application source merged into canonical `main`.

## Implemented
- First-class Notifications workspace in authenticated navigation.
- Loads signed-in account preferences and recipient-scoped inbox using existing APIs.
- Displays unread count, category/date/content, refresh, individual and bulk mark-read actions.
- Exposes optional email, introduction, Wali/family, counseling and event preferences.
- Ignores already-read items in local state and prevents duplicate unread-count decrements.
- Serializes preference writes and disables controls while saving.
- Added four focused frontend contract tests.

## Verification
- Focused contracts: **4 passed, 0 failed**.
- Full declared offline suite: **250 passed, 0 failed, 0 skipped**.
- Build blocked before compilation: `TS2688: Cannot find type definition file for 'vite/client'`.
- Browser E2E, live API/database and assistive-technology runtime tests not run.

## Provenance boundary
The active workspace was reconstructed from the verified Round23 archive because the later Round194 workspace/archive was not present in the active runtime or discoverable in the Library. This Round195 patch is therefore Round23 plus this increment; it does **not** claim to include the separately reported Round185–Round194 source changes. Those source changes must be restored and reconciled before a cumulative candidate is certified.

## Outstanding
Browser/accessibility runtime verification; Wali/private messaging and secure media upload; MAC-managed server-side secrets/Vercel sync; privacy-erasure execution and backup propagation; transactional tenant provisioning; dependency restoration; canonical source recovery/integration; deployment verification.

**Release decision: NO-GO.** Candidate-only increment; not production-ready.
