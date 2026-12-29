# Round778 — MAD preview-plan fingerprint binding

**Date:** 29 December 2026  
**Status:** Deterministic plan identity and receipt binding added; cleanup execution remains disabled.

## Finding

The preview planner emitted a sorted target list but did not emit a canonical plan fingerprint. The receipt builder accepted any syntactically valid SHA-256 string as the plan fingerprint. It therefore could not establish that the supplied fingerprint actually described the tenant, batch and targets recorded in the receipt.

## Changes

- Added a canonical SHA-256 fingerprint over plan version, tenant ID, batch ID and sorted `{model, recordId, action}` targets.
- Preview plans now carry that computed fingerprint.
- Receipt construction recomputes the fingerprint from its own tenant, batch and planned target list and rejects mismatches before sealing outcomes.
- Added tests for deterministic fingerprints, tenant/batch binding, duplicate targets and receipt rejection when a valid-shaped fingerprint belongs to a different plan.
- Wired both preview and receipt policy suites into lifecycle CI for push and pull-request changes.

## Boundary

The fingerprint proves consistency of the supplied plan snapshot; it does not prove the snapshot is an authoritative complete database/object-store inventory. No deletion, credential revocation, notification cancellation or receipt persistence is enabled. Those operations remain gated on trusted inventory, legal holds, retention, transactional execution and failure-injection acceptance.
