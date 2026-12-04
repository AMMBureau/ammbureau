# Round 50 — MAC demo-data lifecycle gap audit (4 December 2026)

**Scope:** static inspection of the preserved Round20 candidate's `server/index.ts`, `src/App.tsx`, `.env.example`, demo-data contract tests and demo-data documentation. This is candidate evidence, not a claim about the current GitHub `main` runtime.

## Existing behavior confirmed

- Synthetic demo batches are tagged with `isDemoData` and `demoBatchId`.
- The server exposes a read-only demo-data status/inventory endpoint.
- Generation is controlled by the `DEMO_DATA_ENABLED` environment variable; production defaults to disabled and requires an explicit confirmation phrase when seeding is enabled.
- MAC UI can generate a batch, refresh counts, reveal credentials once, hide the credentials panel, and permanently delete a batch.
- Deletion targets the selected batch tag and related auth tokens and writes a cleanup audit event.
- Test-created records from demo-account sessions are intended to inherit their batch tag through tenant context.

## Confirmed requirement gaps

The user's standing requirement is that MAC can **turn demo data on/off, hide demo data, and remove demo data**. The candidate only partially meets this:

1. **Enable/disable:** generation is controlled by an environment variable. There is no runtime MAC toggle or tenant-persisted generation policy.
2. **Hide/unhide:** the UI's "Hide credentials" action only hides the one-time credential display. There is no batch visibility state or hide/unhide API. It does not hide synthetic records from normal application surfaces.
3. **Remove:** a batch delete API and UI exist, but live MongoDB cleanup, cross-tenant negative tests, derived-record coverage and zero-remnant verification have not been executed.

The README describes MAC batch management more broadly than the actual visible controls support. Treat "MAC controls enable/disable/hide/remove" as **not complete** until the acceptance tests below pass.

## Required implementation and safety controls

- Persist per-tenant generation policy and per-batch visibility/lifecycle state, including actor and timestamps.
- Retain an environment-level emergency kill switch; a tenant MAC toggle must never override it.
- Require authorized tenant Master Admin or Platform Admin, step-up authentication, CSRF protection and tenant isolation for each mutation.
- Hidden batches must be excluded from all ordinary user-facing discovery, profile, event, notification, chapter, report and analytics surfaces. Provide a separately authorized MAC preview only.
- Hide/unhide must not alter or delete user-owned data.
- Deletion must target only the selected synthetic batch and associated auth tokens/derived records, verify zero remaining batch-tagged records, and retain an immutable audit receipt.
- Test cross-tenant attempts, privilege escalation, hidden-data leakage, deletion of non-demo records, idempotent deletion and audit receipt integrity.

## Acceptance criteria

- MAC enables/disables generation at runtime, bounded by the environment emergency kill switch.
- MAC hides/unhides synthetic data reversibly without deletion; ordinary product surfaces do not expose hidden batches.
- MAC permanently deletes only the selected batch and demonstrates zero remaining tagged records and auth tokens.
- All operations are tenant-scoped, step-up protected, audited and covered by live integration/E2E tests.

## Tracking

Created GitHub issue [#3 — MAC: complete demo-data enable/disable and hide controls](https://github.com/AMMBureau/ammbureau/issues/3).

## Release impact

This is an explicit outstanding requirement; it does not change the 97-row requirements inventory or production certification. No source code has been integrated into `main`. Production remains **NO-GO**.
