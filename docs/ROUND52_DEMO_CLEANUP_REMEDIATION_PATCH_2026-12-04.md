# Round 52 — candidate demo cleanup remediation patch (4 December 2026)

## Changes prepared against the Round20 candidate

A source-level patch was prepared against the preserved Round20 archive, not applied to GitHub `main`.

- Expanded the demo purge inventory to include moderation cases, moderation evidence and moderation appeals.
- Added a separate retained-record inventory for audit logs, erasure legal holds, erasure plans and erasure receipts. These are reported and not blindly deleted.
- Added encrypted evidence-object deletion before database-row deletion.
- Added a durable cleanup-start audit receipt before destructive work, then a completion update only after zero-remnant verification.
- Added fail-closed behavior for audit creation, evidence-storage deletion and remaining-record verification.
- Exposed retained-record counts in the MAC batch inventory response.
- Added five focused cleanup tests and included them in `npm run test:offline`.

## Verification

- Round20 candidate `npm run test:offline`: **249 passed, 0 failed, 0 skipped**.
- Patch dry-run against a fresh extraction of the original Round20 archive: **passed**.
- New helper and test JavaScript syntax checks: **passed**.
- TypeScript build check: still blocked before project checking by missing `@types/node` (TS2688). No dependency install, lockfile generation, MongoDB/API runtime, encrypted evidence integration test or browser E2E was completed.

## Patch identity

- SHA-256: `b98d5a8f9de10a572b2a28b1da11624587a4f4883d04decb4c1444e0a37cbf0b`
- Patch file: `AMMB_round52_demo_cleanup.patch`
- Applies with `patch -p1` from the Round20 candidate root; dry-run verified.

## Safety and release boundaries

- This is a candidate patch only. It has **not** been applied to GitHub `main`, and it has not been applied to the unresolved Iteration16 candidate.
- Cleanup is still not runtime-certified: object-storage and MongoDB integration, partial deletion recovery, multi-tenant isolation and audit receipt persistence need disposable-environment tests.
- The retained-record policy is intentionally conservative. Audit/legal/safeguarding records require explicit approved retention rules and should not be removed merely because they carry a demo batch tag.
- The candidate's current environment-only demo generation toggle and lack of hide/unhide controls remain open in issue #3.
- Tracking: [issue #4](https://github.com/AMMBureau/ammbureau/issues/4).

The 97-row requirements inventory is unchanged; production-certified remains 0/97. Production remains **NO-GO**.
