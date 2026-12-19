# MAC provider-independent deployment control plane

**Status:** Architecture baseline / implementation required  
**Date:** 2026-12-19  
**Scope:** AMMB Management & Administration Console (MAC)  
**Release posture:** Design does not authorize production deployment. AMMB remains NO-GO until source integration, build, runtime, security and operational acceptance gates pass.

## 1. Product decision

MAC is the single control plane for the AMMB deployment lifecycle. It must support Vercel, Namecheap, Bluehost and additional hosting providers through replaceable provider adapters. Provider accounts, credentials, DNS zones and hosted services may be absent during development.

A disconnected provider must not prevent a user from:
- defining an environment and deployment target;
- selecting a provider and deployment profile;
- inspecting provider capability requirements;
- configuring non-secret deployment intent;
- validating project configuration and compatibility;
- generating a deployment plan and infrastructure checklist;
- running offline/dry-run validation;
- reviewing release, rollback, backup and recovery plans;
- recording evidence and readiness gates.

A disconnected provider must prevent only actions that genuinely require that provider, such as authenticating, provisioning remote resources, changing DNS, uploading artifacts, deploying, reading remote status or executing provider-side rollback.

## 2. MAC bounded context and navigation

MAC owns these capabilities and screens:

1. **Deployment overview** — environments, targets, latest releases, readiness, blockers and provider connection states.
2. **Provider catalogue** — provider-neutral catalogue, adapter version, capabilities, limitations, supported regions, runtime constraints and connection status.
3. **Provider connections** — account connection lifecycle, OAuth/API-key flows, scopes, credential rotation, validation and revocation. Never display or return stored secret values.
4. **Environment registry** — development, test, staging, preview and production; environment-specific non-secret settings and secret references.
5. **Deployment registry** — durable target records, project/environment mapping, provider, region, domain, runtime profile, artifact, configuration revision and ownership.
6. **Configuration studio** — typed variables, required/optional flags, validation rules, secret/non-secret classification, source and destination mapping, drift checks and redacted previews.
7. **Secret vault** — encrypted secret references, provider credentials, application secrets, rotation metadata, access policies and audit history. Secret material is never stored in Git or ordinary database fields.
8. **Infrastructure planner** — compute, functions, containers, static hosting, database, object storage, email, queues, CDN, DNS, TLS, backups and observability requirements.
9. **Release orchestration** — immutable release manifests, build artifact provenance, approval gates, staged rollout, deployment, health checks, promotion and rollback.
10. **DNS and domains** — desired records, registrar/host separation, verification, TLS readiness and safe change plans.
11. **Backup and recovery** — backup schedules, retention, encryption, restore drills, RPO/RTO objectives and evidence.
12. **Audit and policy** — immutable actor/action/target/result records, policy decisions, approvals, security events and export.
13. **Demo data lifecycle** — isolated demo mode with explicit enable/disable, reversible hide/show, approved cleanup, deletion verification and audit evidence. Demo data must never leak into production.
14. **Operations and alerts** — provider health, application health, deployment events, cost/usage signals, failed jobs and actionable remediation.

MAC must be the authoritative UI and API surface for these functions. Do not scatter provider credentials, environment editing or deployment controls across unrelated admin screens.

## 3. Provider-neutral domain model

Persist versioned, provider-independent records. Suggested entities:

- `ProviderDefinition`: provider key, display name, adapter package/version, supported capability identifiers, constraints and lifecycle state.
- `ProviderConnection`: tenant/owner scope, provider key, external account identifier (non-secret), credential reference, granted scopes, validation state, expiry/rotation metadata and timestamps.
- `Environment`: stable ID, tenant, name, purpose, protection level and policy set.
- `DeploymentTarget`: stable ID, environment, provider key, optional connection reference, project/service mapping, region, domain references and desired runtime profile.
- `DeploymentProfile`: portable workload requirements, resource sizing, build/runtime contract, networking, storage, scaling, health checks and backup policy.
- `ConfigurationSchema` / `ConfigurationValue`: typed key, validation, classification, source, environment scope and secret reference. Never persist secret plaintext.
- `DeploymentPlan`: immutable snapshot of intent, compatibility analysis, required capabilities, missing prerequisites, estimated actions, risk, policy checks and plan hash.
- `ReleaseManifest`: source revision, build identity, artifact digest, SBOM/provenance references, configuration revision, migration plan, test evidence and approval references.
- `DeploymentExecution`: plan/release reference, idempotency key, state machine, step outcomes, provider operation IDs and sanitized diagnostics.
- `DeploymentApproval`: approver, scope, decision, policy version, expiry and signed/audited evidence.
- `BackupRecord` / `RestoreDrill`: backup artifact reference, encryption, retention, verification and restore acceptance.
- `AuditEvent`: actor, tenant, action, resource, timestamp, outcome, correlation ID and redacted metadata.

All records must be tenant-scoped, authorization-checked and schema-versioned. Enforce unique stable IDs, optimistic concurrency and idempotency for mutating operations.

## 4. Adapter contract and capability negotiation

Implement adapters behind a stable interface; MAC workflows must not import provider SDKs directly. A provider adapter should expose:

- `describe()`: identity, version, capabilities, constraints and supported regions.
- `validateConnection()`: verify connection and minimum scopes without exposing credentials.
- `validatePlan()`: assess a portable plan against provider capabilities and return structured incompatibilities.
- `plan()`: return a deterministic, reviewable operation plan without side effects.
- `provision()`: provision only explicitly requested resources.
- `deploy()`: deploy a pinned immutable artifact and release manifest.
- `getStatus()`: retrieve normalized deployment and health status.
- `configureDomain()`: produce/apply DNS and domain changes only with explicit approval.
- `rollback()`: restore a known-good release or provider-supported previous revision.
- `destroy()`: destructive teardown only after policy, ownership, approval and backup checks.
- `disconnect()`: revoke or invalidate provider access and remove local credential references safely.

Capability identifiers should be granular, e.g. `static-hosting`, `node-runtime`, `container-runtime`, `serverless-functions`, `managed-mongodb`, `managed-sql`, `object-storage`, `custom-domain`, `dns-management`, `tls-management`, `background-workers`, `scheduled-jobs`, `private-networking`, `regional-pinning`, `backups`, `log-streaming`, `metrics`, `autoscaling`, `deployment-preview`, `atomic-rollback`.

Do not infer a capability from a provider brand name. Each adapter must declare capability evidence and constraints. Capability negotiation must return one of: supported, supported-with-constraints, unsupported, or unknown. Unknown is not treated as supported.

### Initial provider adapter targets

| Provider | Adapter responsibility | Important constraints to validate |
|---|---|---|
| Vercel | Project/environment linkage, build/deploy, domains, deployment status and rollback where supported | Function/runtime limits, build settings, region availability, storage/database integrations, background worker fit |
| Namecheap | Domain/registrar operations and supported hosting integrations | Registrar APIs are not equivalent to application hosting; hosting product/API capability varies by plan and account |
| Bluehost | Hosting/domain operations appropriate to the subscribed product | Shared/VPS/dedicated/WordPress capabilities differ; validate SSH, runtime, cron, database, deployment and backup support |
| Future providers | Same adapter contract and capability negotiation | No provider-specific assumptions in core MAC |

Namecheap and Bluehost must not be presented as interchangeable application deployment targets solely because they sell hosting. Separate registrar/DNS capabilities from compute/runtime hosting. The user must be able to compose a registrar with a different compute provider.

## 5. Disconnected-provider and offline-first operation

Every provider workflow has explicit connection-independent and connection-required phases.

**Allowed while disconnected:** create/edit environment and target metadata; choose provider; configure non-secret values; inspect adapter documentation; validate local schemas; compare capability requirements; create dry-run plans; export redacted checklists/manifests; record intended domains; prepare approval policies; simulate state transitions; run local tests.

**Blocked while disconnected:** remote account discovery; resource creation; remote configuration writes; DNS changes; artifact upload; remote deployment; provider status polling; remote rollback; remote deletion.

The UI must label each action as offline-capable or connection-required and explain the exact missing prerequisite. Do not show a false green “connected” or “ready” status. A disconnected provider may still have a validated *draft plan*, but never a successful remote deployment.

Plans must be deterministic and exportable without secrets. Dry-run execution must have zero remote side effects. Use explicit idempotency keys and record the adapter version used to create each plan.

## 6. Environment and secret synchronization

MAC is the source of truth for deployment configuration intent and controlled synchronization to provider environments.

- Keep typed non-secret values separate from secret references.
- Store secrets only in an encrypted vault or supported external secret manager; use envelope encryption and key rotation.
- Never put secret values in GitHub, source files, ZIP artifacts, client-side state, URLs, analytics, error messages, audit payloads or logs.
- MAC displays secret presence, version, last rotation and destination mapping—not secret plaintext after write.
- Synchronization is a controlled job with a preview, diff, policy check, approval when required, idempotency and redacted result.
- Detect drift between MAC desired configuration and provider state; distinguish unknown state from matching state.
- Use environment-specific allowlists. Prevent production secrets from being copied into preview, test or demo environments.
- Support provider-specific naming/length/format mapping without changing canonical keys.
- Include a safe rotation workflow: create new version, stage, validate, switch reference, verify, revoke old version.
- Never auto-sync secrets to a disconnected or unverified account.

## 7. Release orchestration and lifecycle state machine

Model a release as a controlled state machine, not a single deploy button:

`draft → validated → planned → awaiting-approval → approved → queued → executing → deployed → health-verified → promoted`

Failure paths include `blocked`, `failed`, `cancelled`, `rolled-back` and `expired`. Every transition records actor/system, policy version, timestamp, reason and evidence. Invalid transitions are rejected server-side.

Required gates:
1. source revision and artifact are pinned and immutable;
2. reproducible dependency installation and build succeed;
3. tests, static analysis, dependency/security scans and SBOM/provenance checks pass;
4. configuration schema and secret references validate;
5. tenant isolation, auth, authorization, CSRF, rate limits and privacy checks pass;
6. database migration is reviewed, backward-compatible where possible and has a rollback/forward-recovery plan;
7. backup freshness and restore evidence meet policy;
8. deployment plan matches provider capabilities;
9. required human approvals are present for protected environments;
10. post-deploy health, smoke tests, logs and metrics are verified before promotion.

A failed health check blocks promotion and triggers the configured recovery policy. Rollback must not silently reverse irreversible database or privacy operations; those require explicit forward-recovery procedures.

## 8. Security, tenancy and governance

- Enforce server-side RBAC/ABAC and tenant isolation on every MAC API operation; UI visibility is not authorization.
- Separate platform operator, tenant administrator, release manager, security reviewer, auditor and read-only roles.
- Require MFA for privileged actions and step-up authentication for production secrets, approvals and destructive actions.
- Use least-privilege provider scopes and short-lived credentials/OIDC federation where supported; prefer workload identity over long-lived API keys.
- Encrypt vault data in transit and at rest; keys must be managed separately from encrypted payloads.
- Redact secrets and personal data from logs, errors, traces and audit metadata.
- Require explicit approvals for production deploy, DNS changes, secret rotation, destructive resource changes and teardown.
- Apply CSRF/origin protection to cookie-authenticated mutations, rate limiting, secure session settings and strict input validation.
- Maintain tamper-evident audit history and exportable evidence.
- Protect against SSRF, command injection, path traversal, unsafe template interpolation and untrusted provider callback payloads.
- Validate webhook signatures, timestamps and replay/idempotency.
- Keep provider adapters isolated with bounded permissions and sanitized outputs.

## 9. Provider-independent workload profiles

MAC must describe AMMB workloads before a provider is selected. Profiles should cover:
- frontend/static assets;
- API/web application;
- background workers and scheduled jobs;
- MongoDB or other persistence services;
- object/media storage and malware scanning;
- email/notification delivery;
- cache/queue;
- CDN, DNS and TLS;
- monitoring, logs and alerting;
- backup/restore and disaster recovery.

Each profile specifies required capabilities, optional capabilities, data sensitivity, resource needs, network requirements, health checks, scaling expectations, backup/RPO/RTO and portability constraints. A compatibility report explains what must change when a provider lacks a required capability.

## 10. API and job architecture

Expose authenticated MAC APIs for provider catalogue, connections, environments, targets, configuration schemas/values, vault references, plan creation, plan validation, approvals, release orchestration, execution status, audit and recovery. Use versioned contracts and typed request/response schemas.

Long-running provider actions execute through a durable job queue/outbox with:
- idempotent handlers;
- bounded retries and backoff;
- cancellation where safe;
- per-tenant concurrency limits;
- lease/heartbeat and crash recovery;
- correlation IDs;
- sanitized step logs;
- dead-letter handling and operator retry;
- persisted execution state.

Do not run deployment actions in an HTTP request process or trust browser-provided status. The server owns the state machine.

## 11. Test and acceptance matrix

The implementation is not complete until automated tests cover:

- adapter contract conformance and capability negotiation;
- Vercel, Namecheap and Bluehost disconnected-mode planning;
- unsupported/unknown capability fail-closed behavior;
- registrar + separate compute provider composition;
- deterministic plans and zero side effects in dry-run;
- secret redaction across UI, API, logs, traces, exports and errors;
- vault encryption, authorization, rotation, revocation and tenant isolation;
- configuration validation, diff, sync, drift and rollback;
- approval policy and invalid state-transition rejection;
- idempotent jobs, retries, cancellation and worker crash recovery;
- release gates, health checks, promotion and rollback;
- backup verification and restore drills;
- provider API failures, timeouts, rate limits and malformed responses;
- webhook signature/replay protection;
- audit completeness and tamper evidence;
- browser accessibility, localization and responsive MAC workflows.

Use provider sandbox accounts only in isolated test environments. Tests must not require production credentials. Mock adapters verify disconnected workflows; contract tests against provider sandboxes verify connected workflows.

## 12. Delivery sequence and exit criteria

**P0 — Architecture and source recovery**
- Preserve this architecture in canonical repository documentation.
- Recover and reconcile the existing MAC source and historical rounds before modifying application behavior.
- Inventory current MAC routes, models, UI, environment synchronization, vault integration, demo lifecycle and deployment registry.
- Produce a gap matrix mapping every capability in this document to source paths, APIs, UI, tests and runtime evidence.

**P1 — Provider-independent core**
- Domain models, capability registry, adapter contract, disconnected-mode plans, environment/target registry, configuration schemas, audit and policy engine.
- Contract tests and deterministic dry-run.

**P2 — Vault and synchronization**
- Encrypted vault integration, secret references, redacted UI, rotation/revocation, environment sync and drift detection.
- UI-independent server provisioning/sync APIs.

**P3 — Provider adapters**
- Vercel adapter; Namecheap domain/DNS adapter; Bluehost adapter scoped to verified subscribed product capabilities.
- Sandbox contract tests, failure handling and provider-specific mapping.

**P4 — Release lifecycle**
- Durable orchestration, immutable release manifests, approval gates, deployment, health verification, promotion, rollback and recovery drills.

**P5 — Live operational acceptance**
- Authenticated staging with real provider accounts only when deliberately connected.
- End-to-end tenant-isolation, security, backup/restore, observability and deployment acceptance.
- Production authorization only after all release gates pass.

Exit criteria: all required MAC capabilities are implemented, documented, tenant-isolated, authorized, audited and tested; disconnected workflows work without credentials; connected workflows pass provider sandbox tests; all deployment state is durable; secrets remain in the vault; and a live authenticated staging deployment passes the full acceptance suite.

## 13. Current AMMB evidence boundary

This document establishes the required architecture and acceptance contract. It does **not** claim that these capabilities are implemented or operational. The canonical `main` branch has historically been recovery/governance documentation rather than the complete integrated application. The Round20/Iteration16 candidate work is separate from canonical source until transferred, reconciled, tested and reviewed.

As of this architecture baseline:
- provider-independent MAC implementation: **not yet verified on canonical main**;
- Vercel/Namecheap/Bluehost live adapters: **not verified**;
- connected provider credentials/accounts: **not assumed**;
- vault-backed provisioning and environment synchronization: **not production-verified**;
- deployment lifecycle and rollback: **not live-verified**;
- AMMB production release: **NO-GO**.

Never mark a capability complete from documentation, a mock, a disconnected dry-run or a passing documentation-only CI workflow. Record evidence at the exact level tested.
