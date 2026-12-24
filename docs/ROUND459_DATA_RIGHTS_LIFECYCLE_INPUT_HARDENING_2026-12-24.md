# Round459 — data-rights lifecycle input-boundary hardening

**Date:** 24 December 2026  
**Base main SHA:** `1e3d2ab22bc9bd6c927de4a10a27a11b7cb36714`  
**Implementation PR:** [#467](https://github.com/AMMBureau/ammbureau/pull/467)  
**PR head:** `d9276b5468f8e757bceac019cd99ba7fe8d28488`

## Change

The data-rights lifecycle helper previously validated object shape and selected fields but did not reject inherited/custom-prototype records or accessor-backed properties at the request, command, actor and context trust boundaries. Such properties could execute getters or supply inherited policy values when the helper read lifecycle state.

The helper now imports the shared `assertPlainDataRecord` contract and validates all four input records before reading their fields. This rejects:
- non-record values, arrays and custom-prototype/class instances;
- inherited decision fields;
- getter/setter-backed own properties.

Regression tests verify rejection of inherited request fields, custom-prototype actor/context records and accessor-backed request, command, actor and context values. They also verify hostile getters are never invoked.

## Scope

This is a pure lifecycle-contract hardening change. It does **not** implement or prove:
- authenticated route/session authorization or independent reviewer role enforcement in a running server;
- transactional MongoDB state transitions, audit-intent/outbox persistence or concurrency control;
- legal-hold enforcement across every erasure executor;
- actual export/erasure processing, backup propagation or processor-side deletion;
- durable receipts, monitoring or operational privacy-request SLAs.

These remain explicit acceptance gates. Do not mark any of the 97 requirements accepted based on this change.

## CI evidence at checkpoint creation

The exact PR-head workflows were triggered for `d9276b5468f8e757bceac019cd99ba7fe8d28488`:
- Frontend build and tests — in progress.
- Frontend navigation tests — queued.
- Recovery governance — queued.

No test is claimed passed until GitHub reports its exact-head run completed successfully. Merge only after all required exact-head checks pass and GitHub reports the PR mergeable.

## Production decision

**NO-GO.** This change reduces unsafe input behavior in one pure policy/lifecycle boundary. It is not a substitute for authenticated runtime, transactional persistence, tenant isolation tests, complete privacy operations or staging acceptance.
