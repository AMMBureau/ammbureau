# Round518 — persisted bilateral member-block policy and whole-ecosystem continuation

**Date:** 24 December 2026  
**Canonical repository:** [AMMBureau/ammbureau](https://github.com/AMMBureau/ammbureau)  
**Merged main commit:** `83b43d3ed23487f36a427dded640d2b919007166`  
**Merged PR:** [#556 — Add server-side bilateral block record policy](https://github.com/AMMBureau/ammbureau/pull/556)

## Verified change

PR #556 adds `server/memberBlockPolicy.mjs` and regression tests for persisted `Block` records. A bilateral account pair is denied in either direction. Invalid arguments, malformed/sparse records, inherited or accessor-backed fields, and tenant mismatches fail closed. Unrelated valid same-tenant records do not block the queried pair.

All three exact-head required CI jobs passed before merge:

- Round118 and Round123 recovery artifact integrity.
- Tenant isolation and privacy contract tests.
- Recovery documentation invariants.

## Boundary and remaining work

This is a domain policy, not an integrated route or runtime feature. Callers must obtain records through authenticated tenant-scoped queries and normalize BSON ObjectIds to canonical strings. The current source tree still lacks the complete authenticated server bootstrap/routes/services/workers. Invocation by discovery, introductions, messaging, media, search and notification workers remains unverified. Live MongoDB and cross-tenant negative acceptance have not been performed.

## Ecosystem research and delivery status

The 18-domain research baseline and 16 parallel delivery tracks remain recorded in [Round516](./ROUND516_GLOBAL_ECOSYSTEM_RESEARCH_IMPLEMENTATION_AND_BLOCK_ENFORCEMENT_2026-12-24.md), with the East African transfer-law update in [Round515](./ROUND515_EAST_AFRICA_REGIONAL_TRANSFER_FRAMEWORK_REFRESH_2026-12-24.md). The implementation inventory and source/runtime/acceptance distinctions remain in [IMPLEMENTATION_STATUS](./IMPLEMENTATION_STATUS.md).

Current priority work remains source recovery and whole-frontend reconciliation (#91), branch protection (#1), reproducible root install/build (#6), requirement traceability (#47), authenticated transfer registry and universal egress enforcement (#453), independent privacy review (#420), MAC (#110), agent (#90) and Telegram (#103).

The 249-entry country catalogue and React/Vite preview workspace are not a live authenticated discovery service. The root package manifest and complete server bootstrap/routes/services/workers remain absent from the audited source boundary. Historical Round20/Iteration16 reconciliation remains outstanding. Do not merge a blind source overlay.

## Release decision

All 97 requirements remain **UNVERIFIED — NOT ACCEPTED** as a production release set. No live database, private object store, complete authenticated browser E2E or production deployment acceptance is claimed. **Production remains NO-GO.**
