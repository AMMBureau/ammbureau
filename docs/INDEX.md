# AMMBureau Documentation Index

**Updated:** 4 December 2026

## Current recovery and audit records
- [Round 66 Round20/Iteration16 File Inventory Matrix](./ROUND66_ROUND20_ITERATION16_FILE_INVENTORY_2026-12-04.md) — exact pairwise path counts, all 66 shared-but-divergent paths, one-sided server/test inventory and prioritized reconciliation plan.
- [Round 65 Semantic Source-Lineage Comparison](./ROUND65_SEMANTIC_SOURCE_LINEAGE_COMPARISON_2026-12-04.md) — byte-exact Round20/Iteration16 comparison of high-risk files, route-surface differences, security trade-offs and no-wholesale-import disposition.
- [Round 64 Repository Status and Governance Reconciliation](./ROUND64_REPOSITORY_STATUS_RECONCILIATION_2026-12-04.md) — fresh 11-branch inventory, zero-open-PR snapshot, canonical source-presence check, and issues #1/#3/#4/#6.
- [Round 63 Session Claim Boundary Hardening](./ROUND63_SESSION_CLAIM_HARDENING_2026-12-04.md) — restricts optional session claims to typed MFA state; includes regression tests and explicitly retains runtime/build NO-GO gates.
- [Round 62 Round61 Recheck and Round42 Lineage Audit](./ROUND62_ROUND61_RECHECK_AND_ROUND42_LINEAGE_AUDIT_2026-12-04.md) — fresh 247-test/71-syntax reproduction, Round42 manifest-vs-Round20 hash comparison, Round43 checksum boundary, and canonical GitHub recheck.
- [Round 61 Source Lineage and Runtime Verification](./ROUND61_SOURCE_LINEAGE_AND_RUNTIME_VERIFICATION_2026-12-04.md) — verifies all 85 archived ZIPs, compares Round20/Iteration16, records 247 isolated candidate tests, and preserves the CSRF patch.
- [Round 60 Current Repository Status](./ROUND60_CURRENT_REPOSITORY_STATUS_2026-12-04.md) — verifies current branch/PR state, merges #8/#9, documents release blockers and distinguishes documentation checks from application verification.
- [Round 58 Demo-Data and Evidence-Cleanup Evidence Reconciliation](./ROUND58_DEMO_DATA_EVIDENCE_RECONCILIATION_2026-12-04.md) — reconciles later Round24/26/27/29/35/36/42 candidate evidence, updates issues #3 and #4 and IMPLEMENTATION_STATUS.md, and records integration/runtime gates.
- [Round 57 Current Repository Status Reconciliation](./ROUND57_CURRENT_REPOSITORY_STATUS_2026-12-04.md) — fresh branch/PR/commit audit; corrects stale README status; records open release blockers.
- [Round 56 Fresh Round20 Candidate Reproduction](./ROUND56_ROUND20_FRESH_REPRODUCTION_2026-12-04.md) — verified stored ZIP checksum, reproduced 244 offline tests and 70 JavaScript syntax checks; dependency/build/runtime remain blocked.
- [Round 55 Repository Continuation and Merge Verification](./ROUND55_REPOSITORY_CONTINUATION_AND_MERGE_VERIFICATION_2026-12-04.md) — verifies documentation-only PR #2 squash-merged to main and preserves unresolved source, build, runtime and production gates.
- [Round 54 Dependency Install Retry](./ROUND54_DEPENDENCY_INSTALL_RETRY_2026-12-04.md) — npm install timeout; no node_modules or lockfile generated.
- [Round 53 Round52 Patch Independent Verification](./ROUND53_ROUND52_PATCH_INDEPENDENT_VERIFICATION_2026-12-04.md) — patched candidate test result (249/249); candidate-only.
- [Round 52 Demo Cleanup Remediation Patch](./ROUND52_DEMO_CLEANUP_REMEDIATION_PATCH_2026-12-04.md) — candidate-only patch; build/runtime remain blocked.
- [Round 51 Demo Batch Cleanup Completeness Audit](./ROUND51_DEMO_CLEANUP_COMPLETENESS_AUDIT_2026-12-04.md) — cleanup inventory and audit persistence findings; issue #4.
- [Round 50 MAC Demo-Data Lifecycle Gap Audit](./ROUND50_MAC_DEMO_DATA_LIFECYCLE_GAP_AUDIT_2026-12-04.md) — runtime enable/disable and hide/unhide gaps; issue #3.
- [Round 49 Deployment/Security Comparison](./ROUND49_DEPLOYMENT_SECURITY_COMPARISON_2026-12-04.md) — static Compose comparison; no runtime claims.
- [Round 48 Archive Candidate Comparison](./ROUND48_ARCHIVE_CANDIDATE_COMPARISON_2026-12-04.md) — Round20 and Iteration16 remain divergent candidates.
- [Round 47 Iteration16 Candidate Recovery and Verification](./ROUND47_ITERATION16_CANDIDATE_RECOVERY_AND_VERIFICATION_2026-12-04.md) — verified historical source archive; candidate-only.
- [Round 46 CI Bootstrap, Branch Governance and Recovery](./ROUND46_CI_BOOTSTRAP_BRANCH_GOVERNANCE_AND_RECOVERY_2026-12-04.md) — documentation CI and branch-governance findings; issue #1.
- [Round 45 Repository Control and Source Integration Gate](./ROUND45_REPOSITORY_CONTROL_AND_SOURCE_INTEGRATION_GATE_2026-12-03.md) — repository control and source integration findings.

## Historical audit records
See dated Round20–43 reports for archive, security, privacy, moderation, tenancy, deployment and roadmap evidence. Historical reports retain their original scope and are not current runtime certification.

## Canonical documentation still to be imported/reconciled
Master product requirements, global research/ecosystem scan, reusable ecosystem catalog, multi-tenancy architecture, security/privacy baseline, implementation backlog, authentication/authorization matrices, platform lifecycle/entitlements, privacy lifecycle, notification dispatcher, demo-data specification, API reference and deployment runbook must be reconciled against the selected canonical source tree.

## Governance
- GitHub source plus fresh evidence from its exact commit govern implementation status.
- Historical documents and archives remain evidence; do not silently overwrite them.
- 85 original archives were inventoried. Source comparison found 143 normalized paths with divergent content across the full archive family; the Round66 pairwise matrix records a separate 66 shared-file divergence set for Round20 versus Iteration16.
- Round20 and Iteration16 are preserved candidate lineages, not canonical application source.
- PRs #14 and #15 merged documentation/recovery-only changes; application source was not integrated.
- Main branch protection remains open under issue #1; issues #3 and #4 track MAC demo-data lifecycle and cleanup integrity. Issue #6 tracks reproducible dependency installation and build. Later candidate evidence remains unintegrated and unverified at runtime.
- Production remains NO-GO; see Round45–66 reports for dated evidence and limitations.
