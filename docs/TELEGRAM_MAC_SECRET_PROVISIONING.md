# Telegram secret provisioning through AMMB MAC

**Status (updated 2026-12-30): BLOCKED — policy/design foundations exist; no secret has been provisioned and Telegram is not enabled.**

This document records the required implementation and the verified repository boundary. It does not claim that a working MAC endpoint or vault integration exists.

## Verified repository boundary

The current canonical main tree contains a React/Vite frontend preview, server policy/model/service foundations, integration workspaces and CI workflows. It still does not contain a complete integrated authenticated application runtime: the root application package.json, complete server bootstrap/routes/workers, full recovered product frontend/backend and production MAC composition are absent. The frontend workspace has its own package manifest/lockfile; selected server source is present but is not a complete operational product. MAC secret-reference and approval policies plus an injected one-time approved secret-injection service foundation exist. The service does not provision new secrets and is not mounted; there is still no designated vault adapter, write-only provisioning route, receipt model or verified secret-write capability. Historical MAC environment-variable and demo-data work remains isolated candidate evidence, not proof of a live MAC service or secret vault.

The ChatGPT-connected toolset available during this task exposes GitHub repository operations but no MAC administration interface, MAC secret-vault API, deployment registry API, or secret-write capability. Therefore this session cannot create a MAC field, write a vault secret, or verify a vault write.

## Required outcome

Provide an owner-accessible, authenticated provisioning flow that does not require the owner to use the current MAC UI. It must provision the following names into the designated MAC secret vault:

- `TELEGRAM_BOT_TOKEN` — existing BotFather token for `@AMMBureauBot`.
- `TELEGRAM_WEBHOOK_SECRET` — independent high-entropy secret used to validate Telegram webhook requests.

The secret values must be entered by the owner through a secure first-party channel or injected by an authorized secret-management integration. They must never be requested in ChatGPT, stored in GitHub, committed to source, written to ordinary application configuration, included in logs, or returned by read APIs.

## Architecture and security requirements

1. **Vault remains the source of truth.** MAC must use the designated encrypted secret vault; do not silently substitute GitHub repository secrets, plaintext environment files, database fields, or deployment-provider variables as the system of record.
2. **Secure provisioning channel.** Implement an authenticated, TLS-only, short-lived, single-use provisioning session available through an authorized AMMB admin surface or a controlled out-of-band bootstrap flow. Require platform-owner identity, MFA step-up, CSRF/origin protection for browser flows, rate limits, replay protection, and explicit intent confirmation.
3. **No secret echo.** Accept secret values only in write-only inputs or a secure machine-to-machine secret injection path. Never return values, include them in exceptions, telemetry, audit payloads, traces, analytics, or request-body logging. Disable body capture for these endpoints at every proxy and application layer.
4. **Audited ordering.** Persist a durable `secret.provision.started` audit event before mutation. If that write fails, do not mutate. Write to the vault, verify metadata/version only (not the value), then persist `secret.provision.completed`. If completion auditing fails, retain the start event and mark the operation for reconciliation; never report success.
5. **Metadata-only read API.** MAC may display secret name, configured/missing state, last-rotated timestamp, version identifier, and synchronization status. It must never provide a reveal, copy, export, or read-back operation.
6. **Least privilege.** Only a platform owner/admin with MFA step-up may provision or rotate these keys. Runtime Telegram worker receives read access to only the two required keys; ordinary application services and tenant admins receive no access.
7. **Rotation and revocation.** Support atomic replacement, versioning, rollback only to an approved still-valid version, revocation, and documented BotFather token rotation. Never log old or new values.
8. **Fail closed.** Telegram webhook registration and message processing remain disabled unless both secrets exist, vault health is good, and webhook validation is enabled. Missing/invalid secrets must prevent startup/readiness for the Telegram adapter without exposing values.
9. **Webhook validation.** Configure Telegram's webhook with the independent webhook secret and validate the exact `X-Telegram-Bot-Api-Secret-Token` header using constant-time comparison. Reject absent, malformed, or mismatched values before parsing/processing updates.
10. **Operational safeguards.** Use HTTPS, request-size limits, update deduplication/idempotency, rate limits, bounded retries, replay protection, health checks, alerts, and privacy-minimizing retention. High-impact moderation and bulk announcements require human approval until separately accepted.
11. **Deployment synchronization.** If the vault integrates with deployment providers, synchronization must be explicit, target-scoped, audited, and report status without exposing values. A successful vault write is not proof of deployment synchronization or a running bot.
12. **Staging acceptance.** Use a test bot and test group first. Verify valid/invalid webhook requests, retries, duplicate updates, secret rotation, revocation, audit failure behavior, unauthorized access, logs/telemetry redaction, worker least privilege, and disable/re-enable operations.

## Acceptance checklist

- [ ] MAC source and runtime are available in the canonical application source lineage.
- [ ] Vault adapter is implemented and points to the designated MAC vault.
- [ ] Secure owner provisioning route works without requiring the inaccessible MAC UI.
- [ ] `TELEGRAM_BOT_TOKEN` and `TELEGRAM_WEBHOOK_SECRET` can be provisioned write-only.
- [ ] Audit-before-mutation and failure reconciliation tests pass.
- [ ] No secret values appear in API responses, logs, traces, metrics, errors, audit records, Git history, or build artifacts.
- [ ] Telegram adapter reads only the two required secrets using least privilege.
- [ ] Webhook header validation, idempotency, rate limiting, and fail-closed behavior pass tests.
- [ ] Staging bot and group acceptance passes, including rotation and revocation.
- [ ] Deployment synchronization and live authenticated end-to-end operation are independently verified.
- [ ] Production release is explicitly approved after all checks pass.

## Current operational state

| Item | State |
|---|---|
| Bot identity | Known: Africa Muslim Marriage Bureau / `@AMMBureauBot` |
| Bot token value | Held by owner; not received by ChatGPT or stored in repository |
| Secret field names | Specified |
| MAC secret fields created | **Not verified / not done** |
| Vault write | **Not done** |
| Webhook secret generated and stored | **Not done** |
| Webhook registered and validated | **Not done** |
| Telegram adapter deployed | **Not done** |
| Live authenticated lifecycle | **Not verified** |
| Release gate | **NO-GO for Telegram production activation** |

## Immediate implementation dependency

The repository's current main branch contains MAC policy foundations but not the complete authenticated MAC runtime, designated vault adapter or composition root needed to implement this route. Recover and reconcile the exact MAC application source lineage, then implement the write-only vault adapter and provisioning flow in that canonical runtime. Do not substitute GitHub secrets, plaintext environment files or database fields for the designated vault; do not claim that a field was created or a secret was written.

Related implementation tracking: [GitHub Issue #103](https://github.com/AMMBureau/ammbureau/issues/103).


## Recovery recheck — Round120 (18 December 2026)

A repository-branch recheck located the preserved `recovery/round118-mac-demo-lifecycle` branch. Its Round118 report and replay guide confirm that the candidate is a Round23-derived reconstruction, not the missing historical Round72–Round76 patch chain. The branch preserves five compressed patch parts, a declared patch SHA-256 of `75231d450d2f0e3b20fbdaf6c25662369e29cdd68e22b0ee4e067295bcd98163`, and the exact Round23 parent archive SHA-256 of `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471`.

The report describes candidate-only MAC demo generation enable/disable, reversible hide/show, cleanup inventory, evidence-object deletion and audit ordering. It explicitly records that audit completion is not transactionally coupled to every mutation, that build is blocked by missing `vite/client`, and that runtime preflight is 0/15. The reported offline result is 254 tests and 71 syntax checks; this is preserved historical evidence and was not independently rerun during this recheck.

The branch was located and its documentation and patch-part presence were verified, but the patch bytes were not independently reconstructed and replayed in this turn. Therefore no source promotion is authorized by this recheck. The Round20/Round23 MFA, moderation and step-up flows and the Iteration16 tenant-context protections still require an explicit merged-source reconciliation and negative security tests.

**Updated decision:** Step 1 remains in progress. The Round118 candidate improves MAC demo-data lifecycle coverage but is not a secret vault, not a Telegram provisioning API, and not a production MAC service. Steps 2–6 remain blocked/not done as shown above. No token values were accessed, generated, stored, or exposed; no webhook was registered. Production remains **NO-GO**.


## Round821 update — approved secret injection service foundation (30 December 2026)

The canonical main branch now contains `server/macApprovedSecretInjectionService.mjs`. It composes the existing reference/approval policies, checks approval revocation, consumes the approval nonce in a tenant-scoped transaction before external actions, calls a narrowly scoped vault resolver and provider injection adapter, and records a sanitized receipt in a second transaction. It returns no secret material and writes no raw value to audit.

This is an injected service foundation only. It does not create/provision a new secret reference, and no real vault/provider adapter, receipt model, authenticated route or live Telegram credential is integrated. If the external provider action succeeds but the receipt transaction fails, the service reports reconciliation required and does not report success. No secret values were accessed or provisioned in this work; Telegram remains disabled.
