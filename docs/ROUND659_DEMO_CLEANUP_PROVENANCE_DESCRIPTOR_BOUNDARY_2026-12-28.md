# Round659 — Demo-cleanup provenance descriptor boundary — 28 December 2026

## Change
The demo-cleanup eligibility policy snapshots its request and target record from own enumerable data descriptors before reading fields. It rejects inherited/class-backed records, symbols, hidden properties, accessors, unexpected request fields, hostile reflection traps and revoked proxies with stable fail-closed results.

This closes a policy-boundary gap where direct property reads could invoke getters or Proxy traps while deciding whether a record was eligible for destructive cleanup.

## Verification
Regression coverage includes accessor non-invocation, inherited/class-instance rejection, symbol/hidden-property rejection, hostile reflection traps, revoked proxies, and unknown/accessor-backed request fields.

## Scope boundary
Eligibility-policy hardening only. No cleanup executor, database or evidence-object deletion, credential revocation, durable receipts, transactionality or live MongoDB/object-store verification is implemented. Issue #4 remains open; production remains NO-GO.
