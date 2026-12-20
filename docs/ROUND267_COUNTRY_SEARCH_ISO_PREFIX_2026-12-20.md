# Round267 — country search ISO prefix support and dataset contracts

**Date:** 20 December 2026  
**Base:** `beb8edb8a3d11b5d245cdba92583c4234c78f938`  
**Scope:** Discover country/territory search correctness.

## Defect

The Discover search placeholder promises search by country name or ISO code, but the prior implementation matched ISO codes only when the entire two-letter code was entered. Partial code input (for example, `U`) did not match codes beginning with that prefix.

## Fix

Country search now matches normalized country names and ISO alpha-2 code prefixes. Exact two-letter code matches continue to return only that country. Name matching remains case-insensitive and accent-insensitive; results remain alphabetically ordered by normalized display name.

## Regression tests

Added direct Node tests covering:
- the 249-entry dataset, unique uppercase two-letter codes and non-empty names;
- immutability of the dataset and entries;
- exact code lookup;
- partial code-prefix lookup;
- case/accent-insensitive name lookup;
- whitespace trimming and no-match behavior. The first CI pass exposed an ambiguous test substring (`aland` also occurs inside `New Zealand`); the fixture was tightened to `aland islands`, preserving the intended accent-normalization assertion.

## Boundary

The dataset is the assigned ISO 3166-1 alpha-2 country/territory set represented in this preview. Search remains local preview behavior: it does not persist preferences or query live member profiles. Full authenticated discovery integration remains outstanding. Production remains **NO-GO**.

## CI verification

- PR-head frontend clean install, TypeScript/Vite build and contract tests: `50587168937` — passed.
- PR-head frontend navigation tests: `50587168958` — passed.
- PR-head recovery documentation invariants: `50587168912` — passed.
- Post-merge frontend build and contract tests: `50587210312` — passed.
- Post-merge recovery documentation invariants: `50587210322` — passed.

All required checks passed after tightening the ambiguous `aland` test fixture to `aland islands`. The first CI attempt is retained in the branch history and was not counted as a pass.
