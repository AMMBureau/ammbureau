# Round809 — Provider webhook replay-claim CI coverage

Date: 2026-12-31

## Finding

The provider webhook workflow covered the delivery worker and its lifecycle policy, but omitted the upstream replay-claim path. The repository contains a replay-claim policy and a transactional service that inserts a tenant-scoped unique replay identity, records audit evidence, and creates a delivery-outbox record before dispatch. The service depends on the shared tenant transaction helper and tenant-scope normalization.

A change to the replay-claim service, its policy, or either shared transaction dependency therefore did not trigger the dedicated provider-webhook workflow, and the replay-claim regression suites were not run by that workflow.

## Change

Both push and pull-request path filters now include:
- Replay-claim policy and service, with their tests.
- Shared tenant mutation transaction helper and tests.
- Shared tenant-scope normalizer and tests.

The workflow now runs replay policy/service tests, delivery lifecycle/worker tests, frontend inbox lifecycle tests, the shared transaction/scope suites, and the plain-data contract suite.

## Safety and scope

- No webhook secrets, signing keys, endpoint credentials, or payload bytes are included in this change.
- The tests exercise injected persistence/transport contracts; they do not prove a live provider endpoint, production signature-key rotation, database replica-set behavior, external delivery reliability, or operational incident response.
- The service's caller must still verify provider signatures and trusted endpoint mapping before replay claim.
- Production webhook delivery remains gated on authenticated route integration, production database/index verification, secret-vault provisioning, destination allow-list enforcement, and end-to-end provider acceptance.
