# Round810 — member profile mutation transaction CI coverage (31 December 2026)

## Finding

The repository contains `server/memberProfileMutationService.mjs` and its focused regression suite, but no dedicated workflow watched or executed that service's tests. The service imports the shared `tenantMutationTransaction.mjs`; the transaction helper depends on tenant-scope normalization. Without a focused workflow, edits to the profile service or its shared dependencies could bypass the intended CI coverage.

## Change

Added `.github/workflows/member-profile-mutation-policy.yml` with pull-request and push path filters for:
- member profile mutation service and tests;
- shared tenant transaction helper and tests;
- shared tenant scope helper and tests;
- the workflow itself.

The job runs tenant-scope and transaction rollback suites, followed by member-profile mutation tests. The latter cover actor-to-member binding, membership authorization, optimistic version conflicts, restricted field allowlists, discovery visibility validation, privacy-safe audit metadata, and failure/abort behavior.

## Validation boundary

The workflow is a CI coverage improvement, not evidence that the service is mounted behind an authenticated HTTP route or used by the full application runtime. Existing tests use dependency harnesses; MongoDB replica-set, concurrent writer, real authorization-provider and two-tenant runtime acceptance remain required. Profile mutations are not declared production-operational by this change.

## Parallel programme status

- Round809 provider webhook replay-claim CI coverage: merged as PR #1079; exact-head checks passed. Merge commit: `173b6a58708e99a89b881195baf804a84fdaab37`.
- Round810 member profile mutation CI coverage: merged as PR #1080 at `73ecf4fef4c802c27187f8da8365707c5caffcf2`; all required exact-head checks passed.
- FMP workflow inspection: journal recording and synthetic ROI snapshot service tests plus shared tenant transaction/scope suites are already in the FMP workflow. No duplicate workflow expansion was made.
- Production remains NO-GO pending authenticated runtime integration, database acceptance, legal/safeguarding review, source recovery reconciliation and release gates.

## Security

No credentials, personal data, production settings, live financial posting, payouts, destructive cleanup or erasure execution were changed.
