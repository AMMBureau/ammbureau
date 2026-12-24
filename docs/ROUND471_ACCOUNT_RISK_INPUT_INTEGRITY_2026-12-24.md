# Round471 — account-integrity input-container hardening

**Date:** 24 December 2026  
**Base:** `f5527cb626902e62df072458c872e2c4dfb6c548`

## Finding
The account-abuse triage helper read `signals` through parameter destructuring and iterated the supplied array with its iterator. This allowed accessor-backed top-level input or array elements, inherited context, sparse arrays, or customized array prototypes to participate in a security decision or execute caller-defined getters/iteration behavior.

## Changes
- Require a plain top-level context record with only an own enumerable data property named `signals`.
- Require a normal Array prototype for the signal list.
- Validate array keys and each own enumerable data element without invoking getters or custom iterators.
- Add regression tests for accessor-backed/inherited context, sparse/accessor arrays and customized array prototypes.
- Preserve the existing corroborated-signal allowlist, evidence-reference checks, deduplication and human-review-only outcome.

## Boundary
This is pure input-integrity hardening. It does not authenticate the evidence producer, establish evidence custody, authorize account action, or provide reviewer operations. The helper continues to recommend human review only and never automatically blocks or penalizes an account.
