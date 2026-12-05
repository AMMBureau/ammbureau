# AMMB Round 84 — MAC-managed MongoDB Atlas connection governance

**Date:** 5 December 2026  
**Base commit:** `7d1f713d27c39441a3701fdc2c9a324cbc769a3e`  
**Branch:** `docs/round84-mac-atlas-connection-governance`  
**Disposition:** Documentation-only architecture clarification. No application source, Atlas credential, database, deployment or customer data changed.

## 1. Decision and ownership

MongoDB Atlas connection configuration is an operational responsibility of the **Master Admin Console (MAC)**. Routine configuration and credential replacement must not require editing application source files or committing environment files.

MAC is the authorized control plane for:
- database connection configuration and environment targeting;
- write-only credential entry and replacement;
- encrypted secret persistence and synchronization status;
- explicit connection validation and safe health reporting;
- audit intent/completion and privileged-action authorization.

MAD remains the analytics/reporting surface. It must not expose database credentials.

This clarifies the existing Round42 MAC environment-vault architecture; it does not claim that the MAC UI, vault, Atlas connection or Vercel synchronization is already integrated into canonical `main`.

## 2. Atlas configuration contract

The supplied Atlas connection details identify a three-member replica-set topology, TLS, the `atlas-2pwvvo-shard-0` replica set, `admin` authentication source and `zlib` network compression.

The application configuration contract must:
- keep the complete MongoDB URI in the secret store as `MONGODB_URI`;
- keep the password out of source code, Git history, ordinary MAC records, browser responses, telemetry and logs;
- URL-encode credential characters when constructing a URI;
- validate TLS certificates and hostname identity; never disable certificate verification;
- use a least-privilege application database user, not an Atlas project owner;
- configure the intended application database explicitly where the URI path does not identify one;
- use bounded connection/server-selection timeouts and safe pool limits;
- avoid printing the URI or driver error objects that may contain credential material.

The Atlas host list and non-secret connection options may be represented as masked/structured configuration in MAC. The credential is a separate write-only field. The repository must never contain the supplied password or a populated credential-bearing URI.

## 3. Bootstrap and normal MAC lifecycle

The database-backed vault has a bootstrap dependency: the initial `MONGODB_URI`, encryption root key and hosting-provider authorization must be provisioned through the hosting secret manager before MAC can safely load its encrypted vault. Bootstrap secrets remain outside the vault they unlock.

After bootstrap:
1. A Platform Admin with MFA step-up opens **MAC → Environment & Secrets → Database**.
2. MAC displays non-secret connection metadata and the current configuration/synchronization status, never the stored password.
3. The administrator enters or replaces the password in a write-only field. MAC validates the submitted configuration without echoing it.
4. The complete URI is encrypted at rest using the established AES-256-GCM vault design. Encryption keys remain bootstrap-only and are not stored alongside ciphertext.
5. MAC records durable audit intent before mutation and a completion/failure result afterward. If the required audit cannot be durably recorded, the sensitive change must fail closed or use a durable transactional outbox.
6. MAC synchronizes the allowlisted `MONGODB_URI` to the explicitly selected Vercel Production, Preview and/or Development targets. Local Compose credentials must not be pushed to Vercel.
7. MAC reports per-target status without displaying secret values. Failed or conflicting target updates fail closed and can be retried safely.
8. Because hosting environment changes apply to new deployments, MAC identifies the required redeployment and readiness verification; it must not imply that already-running instances have adopted the new secret.

Credential replacement is an administrator-controlled MAC operation. Do not require a password to be pasted into chat, tickets, GitHub issues, pull requests or documentation.

## 4. Connection test and operational safety

A MAC connection test must:
- run server-side only, using the submitted or stored secret;
- perform a minimal authenticated ping/readiness check against the configured cluster and intended database;
- enforce TLS and normal network access restrictions;
- apply a strict timeout and close temporary clients;
- return only a safe result (success/failure, timestamp, environment, sanitized error category and correlation ID);
- never return the URI, password, connection options containing secrets, raw driver stack traces or database contents;
- distinguish a successful credential/cluster ping from application-level migration, tenant-isolation or production-readiness acceptance.

Do not run destructive migrations, cleanup, demo-data deletion, erasure, or production writes as part of a connection test. Database migration and data lifecycle operations require separate explicit controls and approvals.

## 5. Verification gates

The following are required before claiming the Atlas integration is complete:

| Gate | Required evidence |
|---|---|
| Secret handling | Write-only UI/API; ciphertext-at-rest test; no plaintext in responses, logs, audit metadata or browser storage |
| Authorization | Platform Admin role, MFA step-up, tenant-independent platform scope, negative tests for ordinary admins and tenant users |
| Audit integrity | Durable intent and completion/failure records; failure injection proves fail-closed or transactional-outbox behavior |
| Vercel sync | Mocked contract tests plus authorized live non-production synchronization; exact target scoping and retry/idempotency |
| Atlas connectivity | Disposable/non-production connection test with TLS verification, least-privilege user and sanitized result |
| Runtime | Clean dependency install, backend/frontend builds, API integration tests and browser E2E |
| Operations | Redeployment/readiness checks, rotation runbook, rollback procedure, monitoring and backup/restore evidence |

A successful ping alone does not certify tenant isolation, privacy erasure, moderation, evidence storage or production readiness.

## 6. Current verified status

- The live repository still has documentation-only `main`; no application source has been integrated.
- Round42 documents the candidate AES-256-GCM environment vault and Vercel synchronization design, but its Vercel tests used mocked HTTP only.
- No live Atlas connection, live Vercel secret update, deployment, database mutation or migration is claimed.
- The actual database password and any populated URI are intentionally excluded from this report and the repository.
- Runtime preflight and clean production build remain blocked as recorded in the current implementation status.
- Production remains **NO-GO** until source provenance, branch protection, dependency/build, security and runtime gates pass.

## 7. Scope

This round records the user's confirmed requirement that Atlas credential replacement will be performed later through MAC. It does not change or rotate the current Atlas credential, attempt a connection, or change any live environment variable.
