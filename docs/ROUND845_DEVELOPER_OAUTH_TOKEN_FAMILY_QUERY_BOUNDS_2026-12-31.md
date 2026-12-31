# Round845 — Developer OAuth token-family query bounds — 31 December 2026

## Merged implementation

PR [#1149](https://github.com/AMMBureau/ammbureau/pull/1149) merged as `926ada05c8745e2c21c3a7acf3588afcba249976`.

The Developer OAuth token-credential model now applies:
- A 10-second server-side deadline to the refresh-token consume compare-and-set operation.
- A 10-second server-side deadline to each per-record family-revocation update.
- A 10-second cursor execution deadline and 101-row cap for token-family revocation reads, preserving the existing maximum of 100 and overflow detection.
- Fail-closed checks for the cursor's limit, maxTimeMS and toArray capabilities.

Exact-head checks passed:
- Developer application registration policy: [run 52912130970](https://github.com/AMMBureau/ammbureau/actions/runs/52912130970).
- Tenant query safety: [run 52912130945](https://github.com/AMMBureau/ammbureau/actions/runs/52912130945).
- Frontend build/tests: [run 52912130940](https://github.com/AMMBureau/ammbureau/actions/runs/52912130940).
- Recovery governance, tenant isolation/privacy and artifact integrity: [run 52912130997](https://github.com/AMMBureau/ammbureau/actions/runs/52912130997).

Canonical-main post-merge workflows were queued after merge and must be checked independently before claiming post-merge acceptance.

## Source-review expansion

The static database-call-site review now covers:
- 79 non-test `server/*.mjs` implementation modules.
- 36 `server/*.ts` / `server/*.tsx` files.

The TypeScript pass identified raw MongoDB collection operations in `DeveloperOAuthTokenCredential.ts`. PR #1149 bounds the refresh-family cursor and the two CAS write operations. This is a static source review, not dynamic tracing of every route, deployed service, connection pool or transaction. Continue reviewing new call sites as modules are integrated.

## Documentation corpus baseline

The latest completed canonical-main whole-corpus scan after PR #1148 reported:
- 736 text files scanned.
- 710 eligible documentation files and 710/710 catalogue entries.
- 1,017 local links checked; zero unresolved.
- Zero high-confidence secret-pattern findings.
- 24 public pages and four official destinations validated.
- Owner-supplied public-channel register and Metricool privacy redaction validated.

This automated scan is not a semantic/legal review of every historical document, a guarantee that every external claim remains current, or proof that all historical source archives have been recovered.

## Scope and release boundary

These changes bound specific MongoDB server-side query/write executions and the token-family read cardinality. They do not bound connection selection, network latency, external authorization callbacks or complete transaction duration. OAuth grant, token issuance, one-time consumption, rotation, revocation and replay semantics remain unchanged.

Frontend responsive source contracts/builds remain green, but physical-device/browser visual acceptance, 200% zoom/reflow, screen-reader journeys and complete authenticated user flows remain outstanding.

Main branch protection remains disabled (`protected=false`); administrator-only P0 [#1](https://github.com/AMMBureau/ammbureau/issues/1) remains open. All 97 security requirements remain **UNVERIFIED — NOT ACCEPTED**. Complete authenticated backend bootstrap/routes/workers, live database/worker acceptance, privacy export/erasure execution, MAC/MAD vault/deployment operations, live FMP accounting/payouts, Developer Platform/WooCommerce integration and historical recovery lineage remain outstanding. Production remains **NO-GO**.
