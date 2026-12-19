# Round224 — fresh offline recovery-candidate revalidation

Date: 2026-12-19

## Exact archive inputs

The three preserved ZIP archives were freshly extracted into clean temporary directories before testing.

| Candidate | Archive SHA-256 | Offline tests | JavaScript syntax |
|---|---|---:|---:|
| Round20 | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | 244 passed, 0 failed, 0 skipped | 70/70 `.mjs` files passed |
| Round23 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | 246 passed, 0 failed, 0 skipped | 71/71 `.mjs` files passed |
| Iteration16 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | 126 passed, 0 failed, 0 skipped | 29/29 `.mjs` files passed |

Totals: **616 offline tests passed**, **0 failed**, **0 skipped**; **170 JavaScript modules** passed `node --check`.

Commands:
- In each extracted candidate root: `npm run test:offline`.
- For every `.mjs` file: `node --check <file>`.

The Iteration16 `test:offline` script chains four Node test groups; the totals above sum all four TAP summaries rather than reporting only the final group's count.

## Dependency/build blocker recheck

Environment:
- Node.js `v22.16.0`
- npm `10.9.2`

A fresh `npm view vite version --fetch-retries=0 --fetch-timeout=8000` attempt failed with `EAI_AGAIN` resolving `registry.npmjs.org`.

No dependencies were installed and no lockfile was generated. This report does not claim a TypeScript/Vite/server production build. Earlier build evidence records TS2688 for missing `vite/client` in the absence of installed dependencies.

## Interpretation and limitations

- These are independently tested recovery candidates, not a reconciled source tree.
- The 616 passing tests do not mean the tests ran against canonical `main`.
- The three lineages remain semantically divergent; do not wholesale overlay Iteration16 on Round20/Round23.
- No live MongoDB replica-set, authenticated API/browser E2E, production deployment, or restore drill was performed.
- The complete recovered product frontend/backend is still not integrated into canonical `main`.

Production remains **NO-GO** pending verified source reconciliation, reproducible dependency installation, full application build, security/runtime/E2E acceptance, and deployment/restore gates.
