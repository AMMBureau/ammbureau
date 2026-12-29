# Round781 — Developer webhook worker payload byte limit

**Date:** 29 December 2026  
**Status:** Worker-side bound implemented; trusted payload-store and transport adapters still require runtime acceptance.

## Finding

The Developer Platform delivery worker validated the payload type returned by its injected encrypted-object store but did not impose a maximum byte length before handing the payload to the outbound transport. A corrupted or compromised object reference could therefore cause an oversized outbound request and unnecessary memory/network pressure.

## Changes

- Enforce a one-MiB maximum on the actual UTF-8 byte length of strings and byte length of Buffer/Uint8Array payloads.
- Reject oversized or malformed payloads as permanent delivery failures before transport dispatch.
- Retain the existing tenant-scoped payload reference, lease CAS, stable idempotency key and provider response classification.
- Add tests for oversized Buffer, Uint8Array and multibyte UTF-8 strings, plus the exact accepted size boundary.
- Add the Developer webhook lifecycle and worker suites to the Developer Platform CI workflow's push/PR path filters and test command.

## Boundary

This limit does not replace provider-specific schema validation, content-type controls, signature verification, SSRF-safe destination resolution, network timeouts, encrypted object-store authorization or replica-set worker concurrency tests. The worker remains an injected service, not a deployed webhook delivery system. Production delivery remains gated on those operational adapters and acceptance tests.
