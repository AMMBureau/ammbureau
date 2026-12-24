# Round463 — account-integrity triage policy regression coverage

**Date:** 24 December 2026  
**Base:** `713bfcf3424c5780d3bede563cd81a473f440c85` (Round462 merged)

## Change
- Added `server/accountAbuseRiskPolicy.test.mjs`.
- Tests cover routine behavior, enumerated signal codes, protected-trait signal rejection, corroboration/evidence validation, per-family deduplication, thresholds, score cap, malformed/inherited/accessor-backed records and human-review-only behavior.
- The existing frontend build/test workflow triggers on `server/**`, so this test joins the repository's existing Node test suite.

## Safety boundary
The policy returns a triage recommendation only. It must not automatically block, suspend, penalize or verify a member. Signals must be corroborated server-side evidence; member-reported allegations alone are not risk signals. Protected traits and inferred personal characteristics must never be supplied as risk signals. Human reviewers must preserve evidence, apply due process and allow member response.

The tests do not establish authentication, durable risk-event storage, reviewer staffing, a moderation queue or live abuse detection. Production remains NO-GO.
