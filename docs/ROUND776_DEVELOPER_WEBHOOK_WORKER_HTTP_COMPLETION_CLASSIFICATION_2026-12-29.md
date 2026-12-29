# Round776 — Developer webhook worker HTTP and completion classification

**Date:** 29 December 2026  
**Status:** Worker orchestration hardening; persistent worker adapters remain outstanding.

## Findings

The worker previously treated every resolved transport response as successful delivery, including HTTP error statuses. It also wrapped remote delivery and completion persistence in one catch block. A database failure after a successful remote send could therefore be misclassified as a provider failure and immediately scheduled for retry.

## Changes

- Treat 2xx responses as successful.
- Classify 408, 425, 429 and 5xx responses as retryable.
- Classify redirects, other 4xx responses and malformed response statuses as permanent failures.
- Keep completion persistence outside the transport failure handler. If remote delivery succeeds but completion persistence fails, propagate the persistence error and rely on lease recovery plus the stable idempotency key; do not falsely record a provider failure.
- Add regression tests for retryable/permanent statuses, malformed responses and post-send persistence failure.
- Wire the worker and lifecycle tests into the provider webhook CI workflow for push and pull-request changes.

## Boundary

No persistent MongoDB repository adapter, encrypted object store, provider transport registry, scheduler or live provider dispatch is added. The worker remains an injected orchestration contract and is not production-enabled.
