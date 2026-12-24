# Round446 — tenant-scoped cross-border transfer assessment registry model

**Date:** 23 December 2026  
**Base:** `main` at `80c813b9d544408667077624d21085aa38dbb93d`  
**Change:** `server/models/CrossBorderTransferAssessment.ts`  
**Scope:** Persistent-model foundation only; not a live transfer registry or universal egress enforcement.

## What changed

Adds a Mongoose model for a tenant-owned cross-border transfer assessment. The model includes:

- Tenant isolation plugin and a unique tenant-scoped assessment key.
- Origin/destination country, recipient identity/type, processing purpose, data categories and processor IDs.
- Explicit lifecycle states: draft, pending review, approved, suspended, revoked and expired.
- Transfer instrument and legal, recipient-contract, security and approver evidence references.
- Governing jurisdictional legal regime and rule-set version, preserved through the adapter and returned with the authorization decision. This is provenance metadata, not an automated legal interpretation.
- Approval and expiry timestamps, onward-transfer approval, security-control verification and risk/DPIA state.
- Explicit-consent evidence including scope, notice version, capture time and revocation metadata.
- Revocation actor, timestamp and reason, plus review-due metadata.
- Tenant/status/expiry and tenant/route/recipient lookup indexes.
- Strict schema handling and validation preventing same-country transfers, incomplete approvals, expired-order dates, missing onward-transfer/security approvals, unapproved high-risk DPIAs, incomplete consent evidence and incomplete revocation records.
- Separation-of-duties validation: the assessment creator cannot approve their own transfer assessment. This is a schema-level guard; authenticated service authorization and independent reviewer verification are still required.

No secret values, personal member records or credential material are stored in this model. Evidence references are identifiers only.

## Security and integration boundaries

This model does **not** create authenticated routes, authorization middleware, an approval workflow, immutable audit records, an expiry worker, provider egress middleware or transaction guarantees. It does not by itself make a transfer lawful or prove a legal instrument is applicable. The existing `assertCrossBorderTransferAuthorized` policy must still receive a trusted assessment loaded through authenticated tenant-scoped server code.

The existing tenant plugin protects tenant-owned Mongoose operations only when the caller uses its tenant context and supported query patterns. Every route, worker and service must be reviewed; raw collection access or unscoped external calls remain outside this model's guarantee.

## Policy-contract adapter

Added `server/crossBorderTransferAssessmentAdapter.mjs` and focused tests. The adapter converts a caller-supplied normalized plain snapshot into the exact flat assessment contract consumed by `assertCrossBorderTransferAuthorized`. It maps the model's nested consent evidence into the policy helper's consent fields, rejects missing/accessor-backed/malformed data and freezes the result.

The adapter intentionally performs no database access and does not establish trust in its input. The caller must first load the record through a tenant-scoped authenticated query and normalize MongoDB ObjectIds and Date values into strings. The adapter is not yet wired to an API, worker or provider egress call site; it closes a data-contract mismatch, not the live enforcement gap.

## Updated jurisdictional research

Round448 records the UK Data (Use and Access) Act 2025 Schedule 7 amendments to UK GDPR transfer provisions effective 5 February 2026, and the distinct EU GDPR Chapter V and African transfer frameworks. The assessment now requires `governingRegime` and `legalRuleSetVersion`; counsel-reviewed configuration must still determine which instruments and conditions are valid for the actual route. See [Round448](./ROUND448_REGULATORY_AND_COMPETITOR_RESEARCH_REFRESH_2026-12-24.md).

## Validation boundary

The current repository has no root package manifest or complete backend runtime dependency installation. The existing frontend CI runs JavaScript policy tests and the Vite frontend build, but it does not compile or execute this TypeScript Mongoose model. Therefore this PR must not be described as having passed model compilation, MongoDB integration, transaction, tenant-isolation runtime or egress tests.

Required follow-up:
1. Restore reproducible root/backend dependency installation and pin the supported Mongoose version.
2. Add schema tests against the installed Mongoose version, including tenant plugin behavior and malformed lifecycle states.
3. Add authenticated tenant-scoped create/read/review/revoke services with atomic audit events.
4. Add approval separation-of-duties and step-up requirements.
5. Wire policy enforcement to every API, queue worker, AI provider, notification, telemetry, log, backup and support-provider egress path.
6. Add expiry/revocation propagation, monitoring and adversarial cross-tenant MongoDB tests.
7. Obtain counsel-reviewed jurisdiction configuration and acceptance evidence.

**Release status: NO-GO.** This is a persistent data-model foundation only.
