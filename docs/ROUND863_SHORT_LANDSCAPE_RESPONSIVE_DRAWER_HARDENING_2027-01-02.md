# Round863 — short-landscape responsive drawer hardening

**Date:** 2 January 2027  
**Base:** `59d39b5a2591053484fc3515a3635870b2c21f2c`  
**Scope:** Targeted CSS and source-contract regression coverage for short landscape viewports.

## Finding

The responsive shell already included narrow-phone, phone, tablet and desktop breakpoints, safe-area padding, reduced-motion handling, touch target sizing and keyboard-aware modal navigation. The fixed sidebar's navigation flex child did not explicitly set `min-height: 0`, and the country preference results list used a tall-viewport-oriented maximum height. On short landscape displays, these constraints could compress the navigation or consume too much of the available vertical space.

## Change proposed

- Explicitly allow the fixed sidebar and its navigation flex child to shrink.
- Keep drawer navigation independently scrollable and prevent scroll chaining.
- At landscape heights up to 520 CSS pixels, reduce nonessential drawer chrome while preserving safe-area insets.
- Bound the country results panel to `min(45dvh, 280px)` in this constrained landscape mode.
- Add source-contract regression tests to both responsive test suites.

## Evidence boundary

These tests assert the CSS contract and source rules; they do not simulate actual browser layout, hardware safe-area behaviour or physical-device interaction. Exact-head frontend build and contract CI must pass. Browser viewport automation and real-device acceptance remain outstanding.

## Broader programme status

This is one narrow responsive hardening change, not completion of the frontend responsiveness programme. Backend end-to-end latency/load acceptance, full module integration, live database/provider verification, semantic documentation review and production release gates remain open. Production remains NO-GO.


## Post-merge acceptance update — PR #1190 (2 January 2027)

- Merged to canonical main at `da4c4e0fca45df55d4bcd0d1987177097537acb6`.
- Exact PR head `1685a8227a93e23ae588d211e3e056b1f9d6feac` passed frontend build/TypeScript/contracts (`53249886200`), navigation tests (`53249886207`), recovery governance (`53249886254`) and documentation integrity (`53249886202`).
- The CSS/source-contract tests passed. Real browser geometry, automated viewport/device emulation and physical-device acceptance remain outstanding.
- The later canonical-main corpus scan after PR #1192 covered 753 text files, validated 727/727 catalogue entries, checked 1,037 local links with zero unresolved links and zero secret-pattern findings, and validated 24 public pages/four official destinations.
