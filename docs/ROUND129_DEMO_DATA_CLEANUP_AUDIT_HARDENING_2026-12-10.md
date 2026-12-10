# Round129 — Demo-data cleanup completeness and fail-closed audit hardening

**Date:** 10 December 2026  
**Project:** AMMB / Africa Muslim Marriage Bureau  
**Repository:** `AMMBureau/ammbureau`  
**Status:** Isolated source candidate; not merged into canonical `main`; not deployed.

## Findings

The MAC demo cleanup registry covered only directly batch-tagged records. It did not discover all derived records that can be created later in demo-account workflows. In particular, a demo report can be migrated into a `ModerationCase`; that case can acquire appeals and encrypted evidence, and a demo account's data-rights request can acquire an `ErasurePlan` and `ErasureReceipt`. Notifications can also be created by a real moderator for a demo recipient without inheriting the demo batch marker. The existing generic audit helper swallowed persistence errors, so seed/cleanup could appear successful without a durable audit record.

## Remediation

### Complete batch and linked-record inventory

- Expanded the direct MAC cleanup registry to include moderation appeals and erasure plans/receipts, in addition to the existing demo-generatable collections.
- Added `server/demoDataLifecycle.mjs` and its TypeScript declaration. It discovers the full account, report, request, moderation-case, legal-hold, and evidence inventory before destructive work.
- Deletes moderation cases linked to demo reports, related appeals, and evidence metadata; deletes encrypted evidence files before their metadata and parent records.
- Deletes erasure plans/receipts linked to demo data-rights requests.
- Deletes authentication tokens for demo accounts.
- Deletes notification outbox entries for the batch and for demo recipients, plus notification preferences for demo accounts.
- Deletes parent accounts last, after dependent records.
- Active legal holds on demo accounts or linked moderation cases block cleanup before any file or database deletion. `AuditLog` and `ErasureLegalHold` are explicitly retained as compliance records.
- MAC counts now include linked moderation cases, evidence, appeals, notification records/preferences, and erasure plans/receipts; the endpoint only reports successful cleanup after all tagged and linked counts reach zero.

### Fail-closed audit lifecycle

- Demo seeding now writes a durable `demo_data.seed_started` audit intent before creating any records. A failed intent write prevents seeding.
- Seed completion uses direct `AuditLog.create`, not the swallowing generic audit helper. If completion audit persistence fails, the shared batch cleanup helper rolls the batch back and writes a rollback event; rollback/audit failure surfaces an explicit reconciliation error.
- Cleanup writes `demo_data.cleanup_started` before destructive work. If that audit write fails, deletion does not start.
- Cleanup failures and active legal holds return explicit conflict/service-unavailable responses; no success response is returned for partial cleanup.
- A final `demo_data.cleanup` completion receipt is required before the route reports success. If it cannot be persisted, the route returns HTTP 503 and retains the started intent for reconciliation.
- Encrypted evidence deletion failure stops before evidence metadata or parent records are deleted, leaving a retryable inventory.

## Verification

- Full offline candidate suite: **276 passed, 0 failed, 0 skipped**.
- Six focused lifecycle tests cover dependency-order deletion, active legal-hold blocking, evidence-storage failure, discovery-query failure, database deletion failure, and invalid batch identifiers.
- Additional contract tests cover audit-intent ordering, strict seed/cleanup audit writes, linked artifact counts, and MAC route wiring.
- Fresh sequential replay: Round125, Round126, Round127, Round128, then Round129 applied cleanly to the recovered Round23 archive.
- Seven Round129-changed files were byte-identical after replay.
- JavaScript syntax: **77 `.js`/`.mjs` files passed**.
- `git diff --cached --check`: passed.
- Round129 patch SHA-256: `e2d735db1a7d55162078781b05fadbedbb639ad9c194f7f2744ec8cfe9fca7e0` (40,812 bytes).

## Provenance

- Recovered Round23 candidate archive SHA-256: `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.
- Prior candidate patches were replayed in sequence: Round125 `22edc10121f87d4a874c99366d5813124df81bf33ea1ec686cf094539eb619e2`; Round126 `e2ff8bcacd1e19544d4aa29b2847a06fe78a69373eaaf8a00531f84a8fdad448`; Round127 `1ee20ab0c2cdd436fac95f9b432b4342a12c0ed0b408935f6b469200a65eb604`; Round128 `0452305156a6faa9a9a5cac7425253d27d51e626b326a3431d47dba8943f4fe4`.

## Remaining limitations and release status

- Runtime preflight remains **0/15 passed; 15 blocked**. Required project dependencies and lockfile are absent; Docker, Podman, MongoDB tools and ClamAV are unavailable; npm registry DNS returns `ECONNREFUSED`.
- Build remains blocked at `TS2688: Cannot find type definition file for 'vite/client'`.
- No live MongoDB, object-storage, HTTP/API, browser E2E, multi-tenant cleanup, crash/retry, or audit-persistence failure integration test was run. The lifecycle tests use controlled fake models and file-deletion callbacks.
- This round hardens demo seed/cleanup audit behavior only. The generic audit helper still catches failures for other routes; broader transactional-outbox/fail-closed audit migration remains open under issue #32.
- MAC enable/disable and hide/unhide behavior still requires live runtime verification; this round does not resolve issue #3.
- Candidate patch only: no application source integration into canonical `main`, merge, or deployment is claimed. Production remains **NO-GO**.
