# AMMBureau Documentation Index

**Updated:** 4 December 2026

## Current recovery and audit records
- [Round 54 Dependency Install Retry](./ROUND54_DEPENDENCY_INSTALL_RETRY_2026-12-04.md) — npm install timeout; no node_modules or lockfile generated.
- [Round 53 Round52 Patch Independent Verification](./ROUND53_ROUND52_PATCH_INDEPENDENT_VERIFICATION_2026-12-04.md) — fresh patched ZIP test result (249/249), central demo-tagging confirmation and current build blocker.
- [Round 52 Demo Cleanup Remediation Patch](./ROUND52_DEMO_CLEANUP_REMEDIATION_PATCH_2026-12-04.md) — candidate-only source patch, 249 offline tests pass, integration/build/runtime still blocked.
- [Round 51 Demo Cleanup Completeness Audit](./ROUND51_DEMO_CLEANUP_COMPLETENESS_AUDIT_2026-12-04.md) — 244 offline tests pass, but cleanup inventory omits seven tenant models and audit persistence is not fail-closed; see issue #4.
- [Round 50 MAC Demo-Data Lifecycle Gap Audit](./ROUND50_MAC_DEMO_DATA_LIFECYCLE_GAP_AUDIT_2026-12-04.md) — confirms runtime enable/disable and data hide/unhide are missing from the candidate; tracks acceptance criteria in issue #3.
- [Round 49 Deployment/Security Comparison](./ROUND49_DEPLOYMENT_SECURITY_COMPARISON_2026-12-04.md) — static Compose comparison; Round20 has stronger least-privilege DB/evidence scanning controls, Iteration16 has newer contract tests; no runtime claims.
- [Round 48 Archive Candidate Comparison](./ROUND48_ARCHIVE_CANDIDATE_COMPARISON_2026-12-04.md) — compared Round20 and Iteration16: 114 shared paths, 66 byte-level divergences, 244/244 and 126/126 offline tests respectively; neither candidate is canonical and production remains NO-GO.
- [Round 47 Iteration16 Candidate Recovery and Verification](./ROUND47_ITERATION16_CANDIDATE_RECOVERY_AND_VERIFICATION_2026-12-04.md) — verified a preserved historical source archive against its SHA-256 manifest; reproduced 126 offline tests, 29 JavaScript syntax checks and a 79-route source inventory. Candidate-only; no source integration or runtime certification; production NO-GO.
- [Round 46 CI Bootstrap, Branch Governance and Recovery](./ROUND46_CI_BOOTSTRAP_BRANCH_GOVERNANCE_AND_RECOVERY_2026-12-04.md) — recovery documentation CI passes; confirms `main.protected=false`, opens P0 Issue #1, and records Round43 ZIP payload verification gap. Application source remains absent; production NO-GO.
- [Round 45 Repository Control and Source Integration Gate](./ROUND45_REPOSITORY_CONTROL_AND_SOURCE_INTEGRATION_GATE_2026-12-03.md) — confirms documentation-only `main`, zero PRs/Actions runs/check-runs, unsigned latest commit, and branch-protection access limitation; candidate-only module counts unchanged and production NO-GO.
- [Round 44 Recovery Environment and Build Preflight](./ROUND44_RECOVERY_ENVIRONMENT_AND_BUILD_PREFLIGHT_2026-12-03.md) — fresh 302/302 offline suite, 81/81 JavaScript syntax checks, 25/25 environment-variable coverage and documented install/runtime blockers; candidate-only, production NO-GO.
- [Round 40 Legacy Count Query Tenant Scoping](./ROUND40_LEGACY_COUNT_QUERY_TENANT_SCOPE_2026-12-02.md) — adds deprecated Mongoose `count()` to tenant middleware and checks tenant-scoped uniqueness across all tenant-owned models; 279 offline tests pass. Candidate-only; production remains NO-GO.
- [Round 39 Mongoose Bypass and Tenant Index Audit](./ROUND39_MONGOOSE_BYPASS_AND_TENANT_INDEX_AUDIT_2026-12-02.md) — fences middleware-bypass APIs and scopes AuthToken uniqueness by tenant; includes a controlled index migration runbook. 278 offline tests pass; production remains NO-GO.
- [Tenant Index Migration Runbook — AuthToken](./TENANT_INDEX_MIGRATION_RUNBOOK.md) — operator-controlled replacement of the legacy global token-hash index; requires backup, duplicate checks and post-migration verification.
- [Round 38 Tenant Aggregation Stage Safety](./ROUND38_TENANT_AGGREGATION_STAGE_SAFETY_2026-12-02.md) — rejects aggregation stages incompatible with automatic tenant scoping; 276 offline tests pass. Candidate-only; production remains NO-GO.
- [Round 37 Raw MongoDB Collection Access Boundary Audit](./ROUND37_RAW_COLLECTION_ACCESS_BOUNDARY_AUDIT_2026-12-02.md) — confines direct collection access to the explicit legacy migration; 275 offline tests pass. Candidate-only; production remains NO-GO.
- [Round 36 Complete Tenant Backfill Model Coverage](./ROUND36_TENANT_BACKFILL_MODEL_COVERAGE_2026-12-02.md) — asserts startup legacy backfill inventory covers every tenant-owned model; 274 offline tests pass. Candidate-only; production remains NO-GO.
- [Round 35 Null and Malformed Tenant ID Backfill Safety](./ROUND35_NULL_AND_MALFORMED_TENANT_ID_BACKFILL_2026-12-02.md) — detects null/empty tenant IDs and blocks malformed non-ObjectId values; 273 offline tests pass. Candidate-only; production remains NO-GO.
- [Round 34 Legacy Tenant Backfill Inventory Coverage](./ROUND34_LEGACY_TENANT_BACKFILL_INVENTORY_2026-12-02.md) — adds omitted tenant-owned collections to the fail-closed legacy migration inventory; 272 offline tests pass. Candidate-only; production remains NO-GO.
- [Round 33 Step-up Protection for Evidence Metadata Access](./ROUND33_EVIDENCE_METADATA_STEP_UP_2026-12-02.md) — requires recent step-up authentication for evidence metadata listing as well as download; 271 offline tests pass. Candidate-only; production remains NO-GO.
- [Round 32 Moderation Evidence Access Audit Coverage](./ROUND32_MODERATION_EVIDENCE_ACCESS_AUDIT_2026-12-02.md) — adds access events for successful evidence metadata-list and file-download operations; 270 offline tests pass. Audit delivery remains best-effort; production remains NO-GO.
- [Round 31 Evidence Storage Root Access Hardening and Backlog Reconciliation](./ROUND31_EVIDENCE_STORAGE_ROOT_ACCESS_AND_BACKLOG_RECONCILIATION_2026-12-02.md) — protects evidence reads/deletes from symlinked storage roots, corrects two stale backlog statuses, and records 268/268 offline tests; candidate-only and production remains NO-GO.
- [Round 27 Read-only Evidence Storage Reconciliation](./ROUND27_EVIDENCE_STORAGE_RECONCILIATION_2026-12-02.md) — adds non-destructive inventory and metadata/file reconciliation for encrypted moderation evidence; 263 offline tests pass. Live system-wide database/volume verification remains outstanding.
- [Round 26 Legacy Demo Evidence Cleanup](./ROUND26_LEGACY_DEMO_EVIDENCE_CLEANUP_2026-12-02.md) — finds older evidence through demo-case IDs, validates storage keys before deletion, removes encrypted files before metadata, and preserves metadata on storage failure; 261 offline tests pass. Candidate-only; production remains NO-GO.
- [Round 25 Demo-batch Moderation Cleanup](./ROUND25_DEMO_BATCH_MODERATION_CLEANUP_2026-12-02.md) — closes the MAC batch-cleanup gap for moderation cases, appeals and encrypted evidence lifecycle; 257 offline tests pass. Candidate-only; production remains NO-GO.
- [Round 24 Demo Data Visibility Remediation](./ROUND24_DEMO_DATA_VISIBILITY_REMEDIATION_2026-12-02.md) — candidate-only hidden-by-default demo records, per-batch demo-account isolation, and privileged MAC show/hide controls.
- [Round 23 Erasure Environment Defaults Remediation](./ROUND23_ERASURE_ENV_DEFAULTS_REMEDIATION_2026-12-02.md) — candidate-only fail-closed erasure environment defaults and 2 regression checks; policy approval remains false.
- [Round 22 Documentation, Roadmap and Module Reconciliation](./ROUND22_DOCUMENTATION_ROADMAP_MODULE_RECONCILIATION_2026-12-02.md) — reconciles the 26 tracked workstreams, P0/P1/P2 counts, roadmap phases, stale documentation and release gates.
- [Round 21 Static Source Audit](./ROUND21_STATIC_SOURCE_AUDIT_2026-12-02.md) — 234/234 source-manifest entries verified, JavaScript syntax checks passed, fresh runtime preflight 0/15 due unavailable dependencies and infrastructure, plus documentation/backlog inventory.
- [Holistic continuation status](./AMMB_CONTINUATION_STATUS_2026-12-02.md) — recovered Round 20 candidate, fresh 244-test verification, dependency/build blockers, workstream implementation status and production acceptance gates.
- [Round 20 Source Candidate Reproduced Verification](./ROUND20_SOURCE_CANDIDATE_REPRODUCED_VERIFICATION_2026-12-02.md) — isolated 233-file source extraction, 244/244 offline tests passed, build blocked by missing vite/client dependency types and no lockfile.
- [Deliverables Package Verification](./DELIVERABLES_PACKAGE_VERIFICATION_2026-12-02.md) — exact package composition, SHA-256, integrity result and important distinction between preserved archives and an integrated application release.
- [GitHub Repository Verification](./GITHUB_REPOSITORY_VERIFICATION_2026-12-02.md) — current branch/source inventory, permissions, PR/CI and branch-protection state.
- [Autonomous Handoff and Evidence-Based Status](./AUTONOMOUS_HANDOFF_STATUS_2026-12-02.md) — refreshed 85-archive handoff, source conflict inventory, implementation workstream status and production release gate.
- [Source Archive Reconciliation](./SOURCE_ARCHIVE_RECONCILIATION_2026-12-02.md) — all 85 nested archives inspected; 10,931 file entries, 376 normalized paths, 143 conflicting paths and zero ZIP CRC failures.
- [UMMB Learnings and AMMB Product Requirements](./UMMB_LEARNINGS_AND_AMMB_PRODUCT_REQUIREMENTS.md) — source-derived lessons mapped to AMMB requirements.
- [Documentation Audit Register](./DOCUMENTATION_AUDIT_REGISTER.md) — document inventory, evidence hierarchy, contradictions and continuation passes.
- [Archive Comparison and Reproduced Tests](./ARCHIVE_COMPARISON_AND_REPRODUCED_TESTS.md) — five extracted ZIP integrity checks, pairwise source-tree comparisons, fresh 244-test offline run and outstanding release blockers.
- [Platform, Notifications, Entitlements and Privacy Archive Review](./PLATFORM_NOTIFICATIONS_ENTITLEMENTS_ARCHIVE_REVIEW.md) — five focused ZIP integrity checks and a reproduced 68-test platform lifecycle/authorization suite.
- [Privacy, Moderation and Runtime Archive Review](./PRIVACY_MODERATION_RUNTIME_ARCHIVE_REVIEW.md) — five archive integrity checks, erasure and moderation status, live verification blockers, and a reproduced test-package omission.
- [Focused Security Archive Review](./FOCUSED_SECURITY_ARCHIVE_REVIEW.md) — five authorization, RBAC, MFA/step-up and live HTTP harness packages; ZIP hashes and integration cautions.
- [Full-Project Audit Rounds 8–12](./ARCHIVE_ROUNDS_8_TO_12.md) — five archive integrity checks, normalized sequential hash comparisons and a reproduced 189-test offline run.
- [No-Omission Iteration 5 and Initial GitHub Source Package](./ARCHIVE_NO_OMISSION_ITERATION_5_AND_INITIAL_SOURCE.md) — five archive integrity checks, normalized path comparisons, source-import lineage findings and an independently reproduced 92-test offline run.
- [Full-Project Audit Rounds 13–16 and No-Omission Iteration 4](./ARCHIVE_ROUNDS_13_TO_16_AND_NO_OMISSION_4.md) — five archive manifests, root-normalized sequential comparisons and an independently reproduced 210-test offline run.
- [Full-Project Audit Rounds 17–19 and No-Omission Iterations 2–3](./ARCHIVE_ROUNDS_17_TO_19_AND_NO_OMISSION_2_TO_3.md) — five archive manifests, two separate lineage comparisons and a reproduced 229-test offline run.
- [Full-Project Audit Rounds 3–7](./ARCHIVE_ROUNDS_3_TO_7.md) — five archive manifests, generated-build-artifact removal classification and an independently reproduced 174-test offline run.
- [Iteration Archive Lineage 6–9](./ARCHIVE_ITERATIONS_6_TO_9.md) — four archive manifests, sequential hash comparisons, targeted public-response projection review and an independently reproduced 111-test offline run.
- [Iteration Archive Lineage 10–15](./ITERATION_ARCHIVE_LINEAGE_10_TO_15.md) — six consecutive archive manifests, hash comparisons, a folder-name anomaly and an independently reproduced 126-test run.

## Canonical documentation still to be imported/reconciled
The following source documents exist in the project Library or recovered project snapshots and must be reconciled against the canonical source before being labelled current:
- Master product requirements.
- Global research and ecosystem scan.
- Reusable ecosystem catalog.
- Multi-tenancy architecture.
- Security audit findings and security/privacy baseline.
- Implementation backlog and implementation status/module counts.
- Autonomous investigation/implementation handoff.
- Authentication and account security.
- Authorization and permission matrix.
- Platform lifecycle and tenant configuration/entitlements.
- Privacy consent ledger and data-rights lifecycle.
- Notification preferences and dispatcher.
- Demo data and autonomous testing.
- API reference and deployment runbook.
- Offline verification reports and dated audit reports.

## Governance
- GitHub source plus fresh evidence from its exact commit govern implementation status.
- Historical documents and archives remain evidence; do not silently overwrite them.
- The refreshed inventory contains 85 distinct original archives (88 ZIP entries including three duplicate generated-handoff copies). The 2 December reconciliation identified 143 normalized paths with divergent contents; do not select or overlay a source package until conflicts are resolved.
- The Round 20 recovery candidate's manifest is verified but it is not yet the canonical GitHub application source.
- Round23 configuration changes are candidate-only and are not yet part of the canonical GitHub application source.
- Round24 demo visibility and Round25 moderation cleanup changes remain isolated recovery-candidate patches; neither is merged into canonical GitHub application source.
- See Round21–32 audit records, Autonomous Handoff Status, Holistic Continuation Status and Documentation Audit Register for remaining work and limitations.

## Round 28
- [Tenant-Safe Evidence Audit Contract](./ROUND28_TENANT_SAFE_EVIDENCE_AUDIT_2026-12-02.md) — corrects the evidence reconciliation contract so tenant-scoped model queries cannot be mistaken for a global inventory; 264 offline tests pass. Live all-tenant database and shared-volume verification remain outstanding.
- [Round 29 Infected Evidence Reconciliation Semantics](./ROUND29_INFECTED_EVIDENCE_RECONCILIATION_2026-12-02.md) — excludes intentionally deleted infected file blobs from missing-file findings while retaining their audit metadata; 265 offline tests pass. Live volume verification remains outstanding.
- [Round 30 Evidence Inventory Symlink Hardening](./ROUND30_EVIDENCE_INVENTORY_SYMLINK_HARDENING_2026-12-02.md) — refuses symlinked evidence storage roots and malformed inventory keys; restores the hidden environment template in the recovery archive; 267 offline tests pass, including after archive extraction. Runtime preflight remains blocked.
- [Implementation Status and Module Counts](./IMPLEMENTATION_STATUS.md) — reconciled 97-row requirement inventory, candidate-only implementation state, remaining scope and production release gates.


## Round 41 continuation — 2 December 2026
- [Round 41 Dotted Tenant-Ownership Update Guard](./ROUND41_DOTTED_TENANT_OWNERSHIP_UPDATE_GUARD_2026-12-02.md) — rejects direct, dotted and positional tenant ownership mutation paths, including dotted `$setOnInsert`; full offline suite 279 passing, focused tenant suites 17 passing. Candidate-only; runtime/build blockers remain and production is NO-GO.


## MongoDB runtime setup — 2 December 2026
- [MongoDB Atlas Runtime Onboarding](./MONGODB_ATLAS_RUNTIME_ONBOARDING_2026-12-02.md) — credential rotation, least-privilege app user, network allowlist, isolated validation DB, startup side-effect warnings and staged verification. No credentials are stored in the repository.


## Round 42 continuation — 2 December 2026
- [MAC/MAD and Environment Governance](./MAC_MAD_AND_ENVIRONMENT_GOVERNANCE.md) — MAC operational controls vs MAD analytics, encrypted environment registry, Vercel target synchronization, bootstrap trust boundary and demo-data controls.
- [Round 42 MAC/MAD Environment Control](./ROUND42_MAC_MAD_ENVIRONMENT_CONTROL_2026-12-02.md) — 300 offline tests pass; clean-extraction retest passes; live Vercel/Atlas and deployment verification remain outstanding; production NO-GO.


## Round 43 continuation — 3 December 2026
- [Round 43 Chapter Analytics Scope Reconciliation](./ROUND43_CHAPTER_ANALYTICS_SCOPE_RECONCILIATION_2026-12-03.md) — aligns chapter-admin MAD member counts with the canonical member chapter field and adds fail-closed chapter-assignment regression tests; 302 offline tests pass. Candidate-only; runtime/build gates remain blocked and production is NO-GO.
