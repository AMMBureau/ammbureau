# Round807 — Notification outbox service CI coverage

Date: 2026-12-31

## Finding

The notification outbox worker workflow previously exercised the lifecycle and worker policy contracts but did not run the transactional service and email-dispatch service suites. The production-facing worker transition service imports the shared tenant transaction helper, and the dispatch service orchestrates claim, provider delivery and completion/failure transitions. Changes to these services or their transaction/scope dependencies therefore needed explicit path-trigger and test-command coverage in the dedicated worker workflow.

## Change

Updated `.github/workflows/notification-outbox-worker-policy.yml` so both pull-request and push path filters include:

- `server/notificationOutboxWorkerService.mjs` and its test
- `server/notificationOutboxEmailDispatchService.mjs` and its test
- `server/tenantMutationTransaction.mjs` and its test
- `server/tenantScope.mjs` and its test

The workflow now runs the notification lifecycle, worker policy, transactional worker service, email dispatch service, shared tenant transaction and tenant-scope regression suites together.

## Safety boundary

This change strengthens automated regression coverage; it does not provision an email provider, send live member email, prove provider idempotency in an external system, or establish production worker deployment. The email-dispatch service still requires a provider that genuinely supports durable idempotency. Provider delivery and durable completion ambiguity require operational reconciliation.

## Acceptance

- Verify the updated workflow on the exact PR head.
- Require all applicable workflow checks to pass before merging.
- Keep production email dispatch disabled until provider idempotency, credentials, tenant authorization, monitoring, retry/dead-letter handling and incident reconciliation are independently accepted.
