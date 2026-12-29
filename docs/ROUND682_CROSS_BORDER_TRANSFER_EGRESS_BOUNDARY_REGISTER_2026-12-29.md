# Round682 — Cross-border transfer egress boundary register

Date: 2026-12-29  
Status: **evidence register / implementation gap; not a runtime authorization claim**

## Purpose

Record the current source-backed boundary between AMMB's cross-border transfer policy foundations and the application-wide enforcement that is still required. This register prevents a policy helper or assessment model from being misreported as proof that all outbound personal-data transfers are intercepted.

## Source-backed controls found on `main`

| Source | Verified responsibility | What it does not establish |
|---|---|---|
| `server/crossBorderTransferPolicy.mjs` | Fail-closed decision helper. Binds proposal to tenant, origin/destination, recipient, purpose, categories, processor IDs, approved assessment, legal regime/version, evidence, validity window, onward-transfer approval, security controls, high-risk DPIA and consent conditions. | Does not authenticate actors, load trusted records, perform persistence, discover outbound destinations, or intercept network/provider calls. |
| `server/crossBorderTransferAssessmentAdapter.mjs` | Converts a trusted normalized assessment snapshot into the flat policy contract; validates onward-transfer edges and nested consent evidence. | Explicitly performs no database access. It relies on the caller to obtain a tenant-scoped Mongoose snapshot and normalize BSON IDs/Dates. |
| `server/models/CrossBorderTransferAssessment.ts` | Persisted assessment model with lifecycle/query mutation protections (covered by `server/crossBorderTransferAssessmentModelGuards.test.mjs`). | A model guard is not proof that every egress caller reads and enforces the assessment. |
| `server/onwardTransferEvidencePolicy.mjs` and tests | Validates independently evidenced onward-transfer edges. | Does not discover actual subprocessors or prove provider configuration matches the evidence. |
| `server/transferConsentStatePolicy.mjs` and tests | Validates transfer-consent lifecycle. | Does not prove every data collection/use/transfer path captures and checks consent at execution time. |
| `server/crossBorderTransferPolicy.test.mjs` | Exercises the decision helper's fail-closed rules and hostile-input handling. | Unit tests do not establish API/worker/provider integration coverage. |
| `server/crossBorderTransferAssessmentAdapter.test.mjs` | Exercises persisted-snapshot mapping, consent, onward-transfer edges and hostile records. | Does not establish that a production service obtains the snapshot or calls the adapter. |

## Enforcement boundary still unproven

The inspected source establishes policy and data-contract foundations only. The current evidence does **not** establish a universal outbound-transfer interception layer across:

- email and SMS/WhatsApp/Telegram notification delivery;
- media, file, voice-note and attachment storage or CDN delivery;
- analytics, telemetry, crash reporting and product instrumentation;
- AI/model inference, embeddings, retrieval, external tool and agent providers;
- support, CRM, payment, identity-verification and other SaaS processors;
- webhooks, integrations, developer applications and WooCommerce;
- scheduled jobs, queue workers, retries, exports, backups and operator-triggered transfers.

This is a list of required inventory domains, not a claim that every listed connector is currently implemented or active.

## Required next engineering sequence

1. Recover and enumerate the complete authenticated API, service, worker, webhook, integration and export source graph. Record exact file paths and commit provenance.
2. Search all outbound network, SDK, queue, storage, webhook, email, analytics and AI call sites. Classify each by data category, tenant context, destination, processor, purpose, jurisdiction and execution identity.
3. For every egress path, define a single server-owned transfer context. Do not accept tenant, recipient, processor, destination, consent or approval assertions from client input.
4. Load the assessment and consent from trusted tenant-scoped persistence; bind them to the actual destination and recipient immediately before dispatch.
5. Route every relevant outbound call through a shared enforcement boundary. Unknown destination, missing evidence, expired/revoked approval, tenant mismatch or unavailable policy service must fail closed for personal-data transfer.
6. Bind onward subprocessors to actual provider configuration and maintain evidence/version/expiry/owner records.
7. Add negative integration tests proving that each egress class is blocked when policy is absent, expired, revoked, mismatched or unavailable; verify that non-personal telemetry is separately classified rather than silently exempted.
8. Test worker retries, delayed jobs, provider failover, redirects, webhook fan-out, exports, backup/restore and configuration drift.
9. Verify against disposable infrastructure and authenticated tenant-boundary tests. Keep production rollout blocked until all classes have owners, evidence, tests and rollback controls.

## Acceptance criteria

- A complete source-backed egress inventory with no unclassified outbound call sites.
- No personal-data dispatch can bypass the shared policy boundary.
- Assessment, consent, tenant, recipient, processor, destination, purpose and data categories are bound to trusted server state.
- Revocation, expiry, tenant mismatch, missing evidence and policy-service failure block dispatch.
- Onward transfer evidence matches actual configured subprocessors.
- Logs and audit evidence are redacted and tenant-scoped.
- Negative tests cover every egress class and failure mode.

## Explicit non-claims

- No universal egress interception is claimed.
- No live outbound-transfer enforcement or provider configuration is claimed.
- No legal determination is made by these engineering helpers.
- No live migration or production verification was performed.
- Issue #453 remains open; production remains **NO-GO**.
