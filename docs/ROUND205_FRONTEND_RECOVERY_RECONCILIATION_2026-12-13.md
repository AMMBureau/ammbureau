# Round205 — Whole-frontend recovery reconciliation

Date: 2026-12-13

## Recovery workspace reconciliation
The Round196 full candidate workspace was restored from its recovery archive. The current recovered frontend `src/App.tsx` was overlaid from the Round204 candidate and Round205 changes were applied. This is a recovery workspace assembled from a known archive plus later selected patches; it is not proof that all earlier patch lineage (including reported Round185–194 variants) has been reconciled or that it is the canonical GitHub source.

The offline suite initially exposed two stale Round196 frontend assertions that contradicted the later Round199 synchronous notification locks. The Round199 updated notification workspace test was restored, and the Round199 consent serialization regression test plus Round198 MAC capability navigation test were included in the full offline suite. The MAC test then exposed missing keyboard-focus and disabled-state CSS in the overlaid frontend; those styles were restored.

## Round205 frontend changes
- Mobile drawer Escape handling is attached to the authenticated application shell, not only the sidebar. Escape closes the drawer from any focused descendant and restores focus to the toggle.
- MAC capability cards expose a visible keyboard focus outline, pointer affordance for enabled cards, and disabled affordance for unavailable capabilities.
- The full offline suite now includes the focused MAC navigation and notification/consent serialization tests alongside the existing project contracts.

## Validation
- Focused frontend regression suite: 14 passed, 0 failed, 0 skipped.
- Full offline contract/security/frontend suite: **265 passed, 0 failed, 0 skipped**.
- TypeScript TSX transpilation diagnostics: 0.
- `npm run build` remains blocked before app compilation by `TS2688: Cannot find type definition file for 'vite/client'`.
- No `node_modules` or package lock was fabricated. Dependency installation and browser runtime tests remain outstanding.

## Remaining limits
- Candidate source is not integrated into canonical `main`.
- Full Round185–194 source lineage still requires a file-by-file reconciliation against the selected Round195–204 candidate.
- Browser E2E, screen-reader/mobile viewport, live API/database, tenant-boundary runtime, deployment and monitoring verification remain outstanding.
- This is not a production release; production remains NO-GO.
