# Round821 — MAC approved secret injection service foundation

**Date:** 30 December 2026  
**Module:** MAC / secret reference authorization and provider injection  
**Status:** injected service foundation with CI tests; no live vault/provider adapter or authenticated route.

## Implemented

- Added `injectApprovedMacSecret`, composing `evaluateMacApprovedSecretInjection` with the shared tenant mutation transaction helper.
- Loads the secret-reference and approval-evidence snapshots under the tenant scope, verifies exact provider/reference/version/purpose/approval bindings, checks durable approval revocation and requires two distinct approvers through the existing policy.
- Consumes the approval nonce atomically in the authorization transaction before any external vault or provider action. Denied attempts are recorded as authorization attempts and do not call external adapters.
- Resolves the secret only through the narrowly scoped `resolveSecretForInjection` dependency, passes it directly to `injectSecretToProvider`, and never returns or persists the raw value. Audit metadata contains only reference/provider/deployment/workload/approval/receipt metadata.
- Uses a two-transaction external-action saga: authorization and nonce consumption commit first; a sanitized success/failure receipt and audit commit after the provider action. Provider/vault errors are mapped to fixed failure codes, never raw exception text.
- If the external injection succeeds but receipt persistence/commit fails, the service throws `MAC_SECRET_INJECTION_RECONCILIATION_REQUIRED`; it does not report success. The initial authorization audit remains as reconciliation evidence.
- Tests cover successful injection, revoked approval, nonce reuse, reference binding mismatch, vault failure/invalid value, provider failure, unexpected provider receipt fields, receipt-commit failure and accessor-backed input rejection.
- Extended MAC CI to run the new service suite and the shared tenant transaction/scope tests.

## Security and operational boundary

The service is not a provisioning API. It does not create a new vault secret, write `TELEGRAM_BOT_TOKEN` or `TELEGRAM_WEBHOOK_SECRET`, provision a secret reference, or activate Telegram. It depends on injected `loadSecretReference`, `loadApprovalEvidence`, revocation/nonce persistence, vault resolver, provider adapter and receipt persistence functions. No production implementation of those adapters, `MacSecretReference`/receipt model, authenticated MAC route or application composition root is integrated.

The vault adapter is intentionally scoped to `resolveSecretForInjection`; the provider adapter receives the value only for the bound workload. JavaScript cannot guarantee zeroization of immutable strings; the service drops its local reference in `finally` and never logs or returns the value. The external provider action is not part of the database transaction; reconciliation is required if the final receipt commit fails.

All tests use in-memory fake adapters/transactions and synthetic test values. They do not prove a real vault, provider, MongoDB replica-set, external deployment or Telegram runtime. No real secret values were requested, generated, read, stored or exposed. Production remains **NO-GO**.