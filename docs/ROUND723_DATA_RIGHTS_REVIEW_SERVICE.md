# Round723 — Data-rights review and approval service

- Status: proposed; pending CI and authenticated application composition.
- Service: `server/dataRightsRequestService.mjs`
- Tests: `server/dataRightsRequestService.test.mjs`

The service implements tenant-scoped, expected-version review and approval transitions for data-rights requests. It requires an injected authorization callback, prevents the subject from reviewing or approving their own request, and requires the approver to differ from the recorded reviewer. The domain save, append-only audit event and subject notification outbox row share the same MongoDB transaction.

Supported commands are start-review, reject, approve and subject cancellation. No completion or execution command exists. Approval does not execute an access export, deletion, anonymization or other erasure action. ErasurePlan remains preview-only, legal holds remain in force, and no data-rights executor or backup-propagation workflow is enabled.

The DataRightsRequest model also treats request type and resolution evidence as protected lifecycle fields for query-update purposes. The application still needs authenticated routes, a trusted reviewer/approver authorization implementation, replica-set transaction integration tests, evidence attachment handling, export generation, erasure executor, backup propagation and independent legal/privacy acceptance.
