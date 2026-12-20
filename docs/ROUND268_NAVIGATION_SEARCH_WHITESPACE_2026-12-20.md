# Round268 — navigation search whitespace handling

**Date:** 20 December 2026  
**Base:** `c5bc9ec990c032979ec0f2eb0e4442e73d4ca9cb`

## Defect
Navigation search compared the raw input against page labels. Leading or trailing whitespace therefore caused valid pages to appear as no matches.

## Fix
Extracted navigation filtering into a dependency-free helper. It trims the query, compares labels case-insensitively, preserves visible-item order, returns all visible items for an empty query, and safely handles a non-array collection.

## Tests
Added direct tests for leading/trailing whitespace, case-insensitive partial matching, empty queries, null query values, and invalid collections. Existing route parsing remains unchanged.

## Boundary
This is a local navigation usability fix only. Preview navigation roles remain non-authoritative; no permission or backend behavior is introduced. Production remains **NO-GO**.
