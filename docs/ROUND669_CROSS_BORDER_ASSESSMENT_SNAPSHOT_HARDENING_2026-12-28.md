# Round669 — cross-border assessment snapshot hardening — 28 December 2026

## Delivery

- Repository: AMMBureau/ammbureau
- Base before change: 3d9ee58388c173b29f12fe20b2aa1d6c914a68f4
- PR: #915 — https://github.com/AMMBureau/ammbureau/pull/915
- Merge commit: 26e1d3df0c648aed06541e8ffd945d91d87a254a
- Tracking issue: #453 — authenticated cross-border transfer assessment registry and universal egress enforcement.

## Defect and remediation

The persisted-assessment adapter called its plain-record snapshot helper but discarded the returned snapshot, then continued reading the original caller-supplied assessment. The nested-consent branch repeated the same mistake. This left a time-of-check/time-of-use gap when own-property descriptors changed between validation and mapping.

The adapter now:
1. Rebinds the top-level assessment input to the immutable descriptor snapshot.
2. Independently rebinds nested consent evidence to its immutable descriptor snapshot.
3. Copies onward-transfer arrays using own data descriptors, rejecting accessors, sparse entries, custom/symbol properties, hostile reflection and invalid lengths before policy validation or count checks.
4. Preserves stable fail-closed error codes used by existing policy tests.

## Regression coverage

New tests verify:
- A Proxy cannot return one tenant identity during the initial snapshot and a different identity during later adapter reads.
- A nested consent Proxy cannot change a valid consent status to revoked between snapshot and mapping.
- Onward-transfer array validation does not invoke caller-controlled get traps.
- Hostile array reflection fails closed with the established onward-transfer error code.

## Exact-head verification

Final PR head: ccc9491672cd79e0892bc24321369641ea915e8e.

All four exact-head workflows passed:
- Cross-border transfer authorization policy: run 52390570647.
- Tenant query safety: run 52390570708.
- Frontend build and tests: run 52390570598.
- Recovery governance checks: run 52390570646.

The earlier intermediate heads exposed test expectation/validation-code issues; the implementation and expected stable code were corrected, then the final immutable head passed all four workflows before squash merge.

## Scope boundary and remaining work

This is policy-adapter hardening only. It does not implement:
- Authenticated tenant-scoped assessment CRUD/review/approval endpoints.
- Separation-of-duties enforcement at persisted workflow handlers.
- Atomic approval/revocation with durable audit.
- Expiry/review workers or revocation propagation.
- Integration of the transfer gate into every API, queue, AI provider, notification, telemetry, logging, backup, hosting and support-provider egress path.
- Counsel-reviewed jurisdiction configurations or runtime tests against live processor paths.

No live cross-border transfer was enabled by this change. Issue #453 remains open and production remains NO-GO.