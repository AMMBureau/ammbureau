# Round796 — shared tenant-transaction CI dependency coverage — 30 December 2026

**Workstreams:** audit integrity, data rights, privacy review, transactional outbox  
**Status:** Workflow wiring committed; exact-head focused policy and recovery governance runs queued at report creation. No claim of test success until the runs finish.

## Finding

The shared `server/tenantMutationTransaction.mjs` primitive is a security-critical dependency for data-rights request transitions and erasure-preview persistence. Its focused test suite already exercises:
- Domain mutation, append-only audit and notification outbox in one tenant transaction.
- Audit failure aborting the transaction and preventing outbox insertion.
- Outbox failure aborting domain and audit persistence.
- Secret-bearing audit metadata and invalid actors rejected before session creation.
- Safe descriptor-based snapshots of notification and metadata arrays.
- Application actor audit semantics and webhook outbox transactionality.

The audit/data-rights workflow ran the service-level suites but did not include this shared transaction helper or its focused test in its push/PR path filters or test steps. A change to the shared transaction primitive could therefore avoid the focused workflow that validates the audit/data-rights trust boundary.

## Change

Updated `.github/workflows/audit-data-rights-policy.yml` to:
1. Include `server/tenantMutationTransaction.mjs` in both push and pull-request path filters.
2. Include `server/tenantMutationTransaction.test.mjs` in both path filters.
3. Run `node --test server/tenantMutationTransaction.test.mjs` as a dedicated step before the data-rights service suites.

No application runtime behavior was changed.

## Verification

- Workflow change commit: `4add3e6de57f3b0c921556b93b4815663dd19707`.
- Audit/data-rights policy run: [52645288052](https://github.com/AMMBureau/ammbureau/actions/runs/52645288052) — queued at report creation.
- Recovery governance run: [52645287864](https://github.com/AMMBureau/ammbureau/actions/runs/52645287864) — queued at report creation.

## Remaining controls

This is CI dependency coverage, not completion of the privacy module. Independent privacy review enforcement at every canonical data-rights route, authenticated runtime composition, MongoDB replica-set concurrency, universal data egress enforcement, export execution, erasure execution, legal-hold operations and independent staging acceptance remain open. Preview-only safeguards remain in force. Production remains **NO-GO**.
