# Africa Muslim Marriage Bureau (AMMB)

## Current repository status — 4 December 2026

AMMB is a multi-tenant, adult-only (18+) Islamic marriage bureau. This repository currently contains recovery, audit, reconciliation, product-governance and CI documentation. **The canonical application source tree has not yet been selected and integrated into GitHub `main`.**

The recovery inventory preserves 85 distinct original AMMB source archives. Their contents must not be blindly overlaid: archive reconciliation found 143 normalized paths with divergent content across the archive set. Round20 and Iteration16 remain separate candidate lineages.

## Latest repository and candidate evidence

- Latest source-lineage comparison: [Round65 semantic source-lineage comparison](docs/ROUND65_SEMANTIC_SOURCE_LINEAGE_COMPARISON_2026-12-04.md) — byte-exact comparison of nine high-risk shared files, route-surface difference, security/feature trade-offs and candidate disposition.
- Latest repository governance reconciliation: [Round64 repository status and governance reconciliation](docs/ROUND64_REPOSITORY_STATUS_RECONCILIATION_2026-12-04.md) — current 11-branch inventory, open-PR snapshot, source-presence check and release blockers.
- Latest isolated source hardening: [Round63 session claim boundary hardening](docs/ROUND63_SESSION_CLAIM_HARDENING_2026-12-04.md) — 249 offline tests and 71 syntax checks pass; the patch hardens optional session claims but remains candidate-only.
- Latest fresh reproduction and lineage audit: [Round62 Round61 recheck and Round42 lineage audit](docs/ROUND62_ROUND61_RECHECK_AND_ROUND42_LINEAGE_AUDIT_2026-12-04.md) — reruns 247 offline tests and 71 syntax checks; confirms Round42 is a materially divergent candidate and `main` remains documentation-only.
- Latest source-lineage and runtime audit: [Round61 source lineage and runtime verification](docs/ROUND61_SOURCE_LINEAGE_AND_RUNTIME_VERIFICATION_2026-12-04.md).
- Latest demo-data/evidence issue reconciliation: [Round58 candidate evidence reconciliation](docs/ROUND58_DEMO_DATA_EVIDENCE_RECONCILIATION_2026-12-04.md).
- Latest Round20 baseline reproduction: [Round56 fresh candidate reproduction](docs/ROUND56_ROUND20_FRESH_REPRODUCTION_2026-12-04.md) — SHA-256 verified; 244 offline tests passed; 70/70 JavaScript syntax checks passed.
- Separate Round52 patched candidate: [Round53 independent verification](docs/ROUND53_ROUND52_PATCH_INDEPENDENT_VERIFICATION_2026-12-04.md) — 249 offline tests passed. This is not the Round20 baseline and is not integrated.
- Iteration16 recovery: [Round47 candidate recovery and verification](docs/ROUND47_ITERATION16_CANDIDATE_RECOVERY_AND_VERIFICATION_2026-12-04.md) — 126 offline tests and 29/29 syntax checks passed.
- [Documentation Index](docs/INDEX.md)
- [Implementation Status and 97-row requirement inventory](docs/IMPLEMENTATION_STATUS.md)
- [Autonomous Handoff Status](docs/AUTONOMOUS_HANDOFF_STATUS_2026-12-02.md)
- [Source Archive Reconciliation](docs/SOURCE_ARCHIVE_RECONCILIATION_2026-12-02.md)
- [Archive Comparison and Reproduced Tests](docs/ARCHIVE_COMPARISON_AND_REPRODUCED_TESTS.md)

Candidate offline tests are source-level evidence only. The results above apply to different isolated candidates and must not be combined or presented as tests of an integrated application.

## Current release blockers

- Canonical source selection and provenance-based reconciliation of divergent snapshots.
- Complete application source import into this repository.
- Reproducible dependency installation and a verified lockfile.
- Frontend/backend build; latest recorded build is blocked by TS2688 (missing `vite/client` type definitions).
- Disposable MongoDB/API startup and live migrations, authorization and tenant-boundary tests.
- MAC demo-data runtime enable/disable and reversible hide/unhide controls ([issue #3](https://github.com/AMMBureau/ammbureau/issues/3)). Later Round24/Round42 candidates document parts of these controls, but they are not integrated or live-runtime verified.
- Complete demo cleanup inventory, external evidence-object lifecycle and fail-closed durable receipts ([issue #4](https://github.com/AMMBureau/ammbureau/issues/4)). Later Round26/27/29/35/36 candidates document cleanup and reconciliation safeguards, but complete model classification and live all-tenant verification remain open.
- Moderation, privacy erasure, browser E2E, accessibility, deployment, monitoring and backup/restore evidence.
- Protect `main` with branch rules before canonical source integration ([issue #1](https://github.com/AMMBureau/ammbureau/issues/1)).

## Requirement/module inventory

The current recovered backlog has **97 requirement rows**, not 97 independently deployable applications:

| Classification | Count |
|---|---:|
| Source implemented, runtime unverified | 15 |
| Foundation | 12 |
| Partial | 25 |
| Planned | 40 |
| Release gate | 2 |
| Prototype / concept / metadata only | 3 |
| **Total** | **97** |

**Production-certified: 0/97.** Source-implemented classifications do not imply runtime verification or production approval.

## Repository governance and safety

The latest audit observed **11 branches** and **0 open pull requests** at the time of the Round64 pre-PR snapshot. The default branch protection blocker remains open under issue #1. See the Round64 report for the exact branch list and evidence boundary.

Never commit real credentials, production environment files, tokens, database passwords, private keys or personal data. Use synthetic test data only. Do not promote an isolated recovery candidate to canonical source until its provenance, divergent files, clean build and runtime acceptance have been verified.

**Production status: NO-GO.** Offline candidate tests and documentation CI do not waive runtime, security, integration or operational release gates.
