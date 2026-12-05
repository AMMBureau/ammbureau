# AMMBureau Documentation Index

**Updated:** 5 December 2026

## Current recovery and audit records
- [Round 84 MAC-Managed MongoDB Atlas Connection Governance](./ROUND84_MAC_ATLAS_CONNECTION_GOVERNANCE_2026-12-05.md) — records MAC ownership of Atlas connection configuration and credential replacement, write-only AES-256-GCM secret handling, bootstrap boundaries, safe connection testing and release gates; documentation-only, no live Atlas/Vercel operation claimed.
- [Round 83 Source Archive Recovery and Reconciliation Recheck](./ROUND83_SOURCE_ARCHIVE_RECOVERY_AND_RECONCILIATION_RECHECK_2026-12-05.md) — recovers and verifies Round20/Iteration16 baseline archives, identifies a path-count reconciliation discrepancy and preserves the Production NO-GO decision.
- [Round 78 Candidate Artifact Lineage and Current State](./ROUND78_CANDIDATE_ARTIFACT_LINEAGE_AND_CURRENT_STATE_2026-12-05.md) — rechecks 24 unprotected branches, zero open PRs, four open issues and successful documentation CI; identifies that exact Round72–76 patch bytes are not present in the inspected repository/Library, so their reported hashes cannot be independently replayed.
- [Round 77 Live Repository and Governance Recheck](./ROUND77_LIVE_REPOSITORY_GOVERNANCE_RECHECK.md) — fresh repository tree, branch/PR/issue/CI state, Round20 checksum and independent 244-test reproduction; confirms application source remains absent from `main`, all listed branches are unprotected, and production remains NO-GO.
- [Round 76 MAC Settings Audit Ordering](./ROUND76_MAC_SETTINGS_AUDIT_ORDER_2026-12-04.md) — requires a durable intent audit before MAC settings mutate and a completion audit afterward; clean incremental candidate passes 268 offline tests and 74 MJS syntax checks; build/runtime remain blocked and source is not merged.
- [Round 75 Evidence Cleanup Fail-Closed Correction](./ROUND75_EVIDENCE_CLEANUP_FAIL_CLOSED_2026-12-04.md) — rejects malformed evidence storage identifiers instead of silently succeeding; clean incremental candidate passes 267 offline tests and 74 MJS syntax checks; build/runtime remain blocked and source is not merged.
- [Round 74 MAC Demo-Data Lifecycle Hardening](./ROUND74_MAC_DEMO_DATA_LIFECYCLE_HARDENING_2026-12-05.md) — fixes trusted batch tagging, adds tenant-persisted MAC enable/disable and show/hide controls, schema-driven cleanup, evidence-object deletion and strict audit receipts; clean candidate passes 266 offline tests and preserves the deployment-level demo-seeding kill switch; build/runtime remain blocked and source is not merged.
- [Round 73 Member Discovery Privacy Remediation](./ROUND73_MEMBER_DISCOVERY_PRIVACY_REMEDIATION_2026-12-04.md) — fixes field-level discovery consent regression; 258 offline tests and 73 syntax checks pass on a clean isolated candidate; build/runtime remain blocked and application source is not merged.
- [Round 72 Selective Security and Tenant-Isolation Hardening](./ROUND72_SELECTIVE_SECURITY_TENANT_HARDENING_2026-12-04.md) — isolated Round20-derived patch reconstruction; fixes session-claim test placement and recursively rejects nested tenant/demo metadata updates; 250 offline tests and 72 syntax checks pass; no live runtime or production approval.
- [Round 71 Archive Integrity and Round20 Baseline Reproduction](./ROUND71_ARCHIVE_INTEGRITY_AND_BASELINE_REPRODUCTION_2026-12-04.md) — independently verifies all 85 preserved archives against the manifest, reproduces Round20's 244 offline tests and 70 syntax checks, and records exact build/runtime blockers.
- [Round 70 Live Repository State Reconciliation](./ROUND70_LIVE_REPOSITORY_STATE_RECONCILIATION_2026-12-04.md) — fresh live GitHub branch/PR audit; 17 branches including the audit branch, PRs #14–#19 merged, canonical application source still absent from `main`, 97-row inventory and release blockers.
- [Round 69 Tenant Model Coverage Audit](./ROUND69_TENANT_MODEL_COVERAGE_AUDIT_2026-12-04.md) — verifies isolation-plugin coverage across 25 tenant-owned models, startup index initialization for 26 models, and 254 offline tests; no live MongoDB claim.
- [Round 68 Route Inventory Freshness and Authorization Contract](./ROUND68_ROUTE_INVENTORY_FRESHNESS_2026-12-04.md) — refreshes all 106 route line references in the isolated candidate, tightens exact route-count and duplicate checks, and verifies 251 offline tests; no runtime claim.
- [Round 67 Tenant Isolation and Demo Metadata Hardening](./ROUND67_TENANT_DEMO_METADATA_HARDENING_2026-12-04.md) — candidate patch hardens tenant/demo metadata ownership and aggregation/query guards; 250 offline tests and 71 syntax checks pass; build/runtime remain blocked.
- [Round 66 Round20/Iteration16 File Inventory Matrix](./ROUND66_ROUND20_ITERATION16_FILE_INVENTORY_2026-12-04.md) — exact pairwise path counts, all 66 shared-but-divergent paths, one-sided server and test-support inventories and prioritized reconciliation plan.
- [Round 65 Semantic Source-Lineage Comparison](./ROUND65_SEMANTIC_SOURCE_LINEAGE_COMPARISON_2026-12-04.md) — byte-exact Round20/Iteration16 comparison of high-risk files, route-surface differences, security trade-offs and no-wholesale-import disposition.
- [Round 64 Repository Status and Governance Reconciliation](./ROUND64_REPOSITORY_STATUS_RECONCILIATION_2026-12-04.md) — historical 11-branch inventory, zero-open-PR snapshot, canonical source-presence check, and issues #1/#3/#4/#6.
- [Round 63 Session Claim Boundary Hardening](./ROUND63_SESSION_CLAIM_HARDENING_2026-12-04.md) — restricts optional session claims to typed MFA state; includes regression tests and explicitly retains runtime/build NO-GO gates.
- [Round 62 Round61 Recheck and Round42 Lineage Audit](./ROUND62_ROUND61_RECHECK_AND_ROUND42_LINEAGE_AUDIT_2026-12-04.md) — fresh 247-test/71-syntax reproduction, Round42 manifest-vs-Round20 hash comparison, Round43 checksum boundary, and canonical GitHub recheck.
- [Round 61 Source Lineage and Runtime Verification](./ROUND61_SOURCE_LINEAGE_AND_RUNTIME_VERIFICATION_2026-12-04.md) — verifies all 85 archived ZIPs, compares Round20/Iteration16, records 247 isolated candidate tests, and preserves the CSRF patch.
- [Round 60 Current Repository Status](./ROUND60_CURRENT_REPOSITORY_STATUS_2026-12-04.md) — verifies current branch/PR state, merges #8/#9, documents release blockers and distinguishes documentation checks from application verification.
- [Round 58 Demo-Data and Evidence-Cleanup Evidence Reconciliation](./ROUND58_DEMO_DATA_EVIDENCE_RECONCILIATION_2026-12-04.md) — reconciles later candidate evidence, updates issues #3 and #4 and records integration/runtime gates.

## Historical audit records
See dated Round20–57 reports for archive, security, privacy, moderation, tenancy, deployment and roadmap evidence. Historical reports retain their original scope and are not current runtime certification.

## Canonical documentation still to be imported/reconciled
Master product requirements, global research/ecosystem scan, reusable ecosystem catalog, multi-tenancy architecture, security/privacy baseline, implementation backlog, authentication/authorization matrices, platform lifecycle/entitlements, privacy lifecycle, notification dispatcher, demo-data specification, API reference and deployment runbook must be reconciled against the selected canonical source tree.

## Governance
- GitHub source plus fresh evidence from its exact commit govern implementation status.
- Historical documents and archives remain evidence; do not silently overwrite them.
- 85 original archives were inventoried; 143 normalized paths diverge across the full 85-archive recovery inventory. The Round66 pairwise matrix is a separate Round20-versus-Iteration16 comparison.
- Round20 and Iteration16 remain separate candidate lineages, not canonical application source.
- PRs #14–#27 merged documentation/recovery-only changes; Round74 documentation PR #24 and checksum/test-count correction PR #25 merged after their recovery-governance checks passed. PR #17 includes an isolated patch artifact, not application-source integration.
- The Round76 audit recorded 24 branches including its audit branch; PRs #26 and #27 are merged and the post-merge API check found no open pull requests. Round71's 18-branch and Round70's 17-branch counts are historical.
- Main branch protection remains open under issue #1; issues #3 and #4 track MAC demo-data lifecycle and cleanup integrity. Issue #6 tracks reproducible dependency installation and build.
- Production remains NO-GO; see Round45–71 reports for dated evidence and limitations.
