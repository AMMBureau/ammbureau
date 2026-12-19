# Round225 — fresh recovered-source lineage and build comparison

Date: 2026-12-19

## Exact archive inputs

- Round20 SHA-256: 2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed
- Round23 SHA-256: 84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471
- Iteration16 SHA-256: 86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4

## Byte-level file comparison

| Pair | Left files | Right files | Shared | Identical | Divergent | Left-only | Right-only |
|---|---:|---:|---:|---:|---:|---:|---:|
| Round20 → Round23 | 233 | 239 | 233 | 231 | 2 | 0 | 6 |
| Round20 → Iteration16 | 233 | 163 | 114 | 48 | 66 | 119 | 49 |
| Round23 → Iteration16 | 239 | 163 | 114 | 48 | 66 | 125 | 49 |

Round23 differs from Round20 in exactly two shared paths: .env.example (Round20 SHA-256 01494b157821921610535145cf5555ed1096385f8e10dd0e504957ad243d0a83; Round23 SHA-256 056964bd1b3681ceb28d65342ab7f618d9c17d6248e371e3438a35e306d83887) and package.json (Round20 SHA-256 c7e174233111d3342ee8dac83200e2b5976f4562146d9762c3f5136ee93e77f5; Round23 SHA-256 c4f2e5cfe6db76febd08e7997fcd0f68a4c850efe7785e254eb151c8bcbdd500).

Round23 adds six files: RECOVERY_CANDIDATE_NOTICE.md, ROUND23_PATCH_MANIFEST.json, SOURCE_FILE_MANIFEST.json, two documentation files, and scripts/erasure-env-config-tests.mjs.

The Round23 SOURCE_FILE_MANIFEST.json intentionally preserves the Round20 parent manifest as provenance. The separate ROUND23_PATCH_MANIFEST.json identifies the exact Round20 parent archive SHA and the three patch-modified paths: .env.example, package.json, and scripts/erasure-env-config-tests.mjs. The two differing shared files are expected patch-overlay changes, not unexplained archive corruption.

## Iteration16 reconciliation implication

The 66 divergent shared paths plus the distinct-only files confirm that Iteration16 cannot safely be copied wholesale over Round20/Round23. Active DataRightsRequest, VerificationCase and WaliRelationship uniqueness controls require route-level duplicate-key handling, conditional state transitions and read-only duplicate preflight/migration coordination before schema/index promotion.

## Fresh test and build results

Round224 fresh offline revalidation: Round20 244/244, Round23 246/246, Iteration16 126/126; 616 total passed, 0 failed, 0 skipped. JavaScript syntax checks passed for 70/70, 71/71 and 29/29 modules respectively; 170 total.

Fresh npm run build attempts in all three candidate roots stopped at TS2688: Cannot find type definition file for vite/client. A fresh npm registry metadata request failed with EAI_AGAIN resolving registry.npmjs.org. No dependencies were installed and no lockfile was generated.

## Canonical-main and release boundary

This comparison does not import candidate files into canonical main. Canonical main still has no root product package.json, no recovered product src/App.tsx, and no integrated server/index.ts; the existing frontend/ remains a preview workspace.

No live MongoDB replica-set, authenticated API/browser E2E, production deployment, or backup/restore acceptance was performed. Production remains NO-GO.