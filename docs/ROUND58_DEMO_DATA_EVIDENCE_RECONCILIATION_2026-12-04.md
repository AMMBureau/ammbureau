# Round58 — Demo-data and evidence-cleanup evidence reconciliation

**Date:** 4 December 2026  
**Repository base:** main at 2820118c96b0f3ccf10e512d61b1c871d756d9b9  
**Working branch:** docs/round58-demo-data-evidence-reconciliation  
**Scope:** Reconcile later preserved candidate evidence against current MAC demo-data and demo-batch cleanup issues.  
**Production decision:** NO-GO

## Executive result

Later candidate work materially advances the original Round20 gaps. The GitHub issue descriptions were stale because they did not distinguish the original Round20 baseline from later isolated candidates. Issues #3 and #4 have now been updated to preserve that distinction and record remaining acceptance gates.

No application source was imported or changed. Candidate artifacts were not treated as canonical code. The full Round43 ZIP payloads were not present in the Library inventory available during this pass; only their checksum record was available.

## Evidence reconciled

| Candidate evidence | Documented change / result | Boundary |
|---|---|---|
| Round24 | Persisted tenant demo visibility defaulting false; tenant-safe query/aggregation filtering; privileged, step-up-protected visibility endpoint; MAC show/hide controls; 256 offline tests passed | Candidate-only; build blocked; no live DB/API/browser tests |
| Round26 | Demo cleanup discovers evidence by batch or linked demo moderation case; validates keys before deletion; deletes encrypted files before metadata; aborts on storage failures; 261 offline tests passed | Candidate-only; no live MongoDB/API/browser tests |
| Round27 | Read-only system-wide encrypted evidence inventory for missing/orphan/invalid/unexpected entries; 263 offline tests passed | Non-destructive helper; trusted all-tenant metadata view and live storage run still required |
| Round29 | Distinguishes intentionally purged infected evidence from active evidence expected to have encrypted backing; 265 offline tests passed | Candidate-only; no live all-tenant shared-volume audit |
| Round35/36 logs | Offline tests cover cleanup of moderation cases, appeals, evidence metadata and encrypted files; malformed keys abort before deletion; storage failures preserve metadata; required evidence-access audit persistence errors are not swallowed | Test-log evidence only; does not prove demo-cleanup receipt durability or live integration |
| Round42 manifest | 300 offline tests passed; 0/15 runtime preflight checks passed; Vite/TypeScript build blocked by missing vite/client; MAC environment catalogue and independent generation enable/disable vs show/hide/delete controls are described | Candidate-only manifest; no MongoDB Atlas connection or mutation |
| Round43 checksum record | SHA-256 entries exist for patch ZIP, full-source candidate ZIP, verification-evidence ZIP and patch manifest | Actual ZIP payloads and patch manifest were not found in the current Library listing; contents cannot be independently inspected |

Offline test totals above belong to different snapshots and are not additive.

## GitHub issue reconciliation

### Issue #3 — MAC demo-data controls
Updated to record Round24 visibility and Round42 environment-control evidence. Remaining work: verify runtime generation enable/disable behind the emergency kill switch; reversible hide/unhide; query, aggregation, discovery, notification and analytics filtering; tenant isolation; step-up and audit; and full MongoDB/API/browser E2E.

### Issue #4 — Demo-batch cleanup integrity
Updated to record Round26 legacy evidence cleanup, Round27 non-destructive storage reconciliation, Round29 infected-evidence semantics, and Round35/36 test-log evidence. Remaining work: authoritative model/artifact inventory and per-model retention classification; complete cleanup coverage; durable fail-closed cleanup receipt/outbox; crash/retry and audit-write failure tests; all-tenant live evidence-volume reconciliation; and cross-tenant/non-demo preservation tests.

Both issues remain open. Updating their evidence descriptions does not close acceptance gates.

## Current release gates

1. Canonical source lineage selection and resolution of the 143 divergent normalized archive paths.
2. Recover the exact candidate ZIPs and manifests required for independent reproduction; verify checksums before extraction.
3. Import reconciled application source only through a dedicated review branch and reviewed PR.
4. Restore deterministic dependency installation and generate a lockfile from a successful clean install.
5. Pass frontend/backend typecheck and build; latest Round42 manifest still records TS2688.
6. Run disposable multi-tenant MongoDB/API integration, MAC demo lifecycle, evidence cleanup, authorization and security negatives.
7. Run browser E2E/accessibility, deployment/TLS, monitoring, backup/restore and operational recovery tests.
8. Enable branch protection/rules on main before canonical application-source integration (issue #1 remains open).

## Requirement inventory

The last reconciled inventory remains 97 requirement rows, not 97 independently deployable modules: 15 source-implemented/runtime-unverified, 12 foundation, 25 partial, 40 planned, 2 release gates and 3 prototype/concept/metadata-only. Production-certified remains 0/97. This pass did not re-enumerate the canonical source tree because no canonical application tree is present on main.

## Explicit non-claims

- No application source code was integrated.
- No MongoDB Atlas connection or database mutation was made.
- No live runtime, browser E2E, object-storage, backup/restore or production test passed in this pass.
- Round24/26/27/29/35/36/42 offline evidence is not proof of canonical-main integration.
- Round43 checksums do not prove the corresponding ZIP payloads are available or verified.

Release status: NO-GO.