# AMMB Round 29 — infected evidence reconciliation semantics

**Date:** 2 December 2026  
**Base:** Round28 tenant-safe evidence audit candidate  
**Status:** Isolated recovery candidate; not merged into canonical application source.

## Finding

The moderation upload/scan flow intentionally deletes the encrypted file after ClamAV reports infected content, while retaining the ModerationEvidence metadata record and its scanStatus: infected for audit history. A generic metadata-to-file comparison would incorrectly report every such record as a missing encrypted object.

## Changes

1. The read-only reconciliation helper now treats scanStatus: infected as an intentionally purged object, retaining the metadata record but excluding its storage key from expected-file comparisons.
2. Added intentionallyPurgedInfectedCount and activeMetadataCount to distinguish retained infected audit records from evidence expected to have encrypted backing files.
3. Duplicate-reference counts now apply only to active/non-infected evidence metadata.
4. Added regression coverage proving infected metadata remains present while its intentionally deleted encrypted object is not reported as missing.
5. Updated the API and demo-data documentation to require scanStatus in the trusted metadata inventory.

## Verification

- Full offline suite: **265 passed, 0 failed, 0 skipped**.
- Focused evidence reconciliation tests: **4 passed, 0 failed**.
- JavaScript syntax checks: passed.
- Runtime preflight remains **0/15 passed, 15 blocked**.
- Build remains blocked by TS2688: Cannot find type definition file for vite/client.
- No live MongoDB or shared-volume audit is claimed.

## Remaining controls

The trusted listMetadata() callback must enumerate all tenants, include demo and inactive-tenant records, and return storageKey, _id, and scanStatus. Infected metadata is expected to remain as an audit record without a file. Other missing files still require case-by-case review; do not auto-delete or rewrite records. Live all-tenant execution and approval of any reconciliation actions remain outstanding.

**Release decision: NO-GO.** This is candidate-only offline verification; production readiness is not established.
