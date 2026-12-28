# Round638 — Account-abuse signal-array descriptor validation — 27 December 2026

## Merged increment

- PR #859 merged as `b721790997296b39382de5b2fefa110ca79b820c`.
- `server/accountAbuseRiskPolicy.mjs` snapshots signal arrays from own data descriptors before risk evaluation. It does not read an untrusted array's `length` through ordinary property access, rejects sparse/extra-key arrays, and caps an evaluation at 64 signal entries.
- Duplicate signal families still contribute only once. The policy remains human-review-only and explicitly excludes protected traits from accepted signals.

## Exact-head verification

All five exact-head checks passed for PR head `b3bcede1a9dd80e80aecbd1da7e4029c3119c02b`:

- Account-abuse risk policy: run 52205071645.
- Frontend build and contract tests: run 52205071632.
- Tenant isolation/privacy contracts, recovery documentation invariants and Round118/Round123 recovery artifact integrity: run 52205071625.

## Post-merge verification

The post-merge account-abuse risk policy workflow passed on `b721790997296b39382de5b2fefa110ca79b820c` (run 52205155335).

## Scope boundary

This remains a triage policy, not an automated enforcement mechanism or complete abuse-prevention service. It does not authenticate evidence sources, persist cases, provide human review workflows or establish live production risk operations. Production remains **NO-GO**.
