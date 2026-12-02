# AMMB Round 31 — Evidence Storage Root Access Hardening and Backlog Reconciliation

**Date:** 2 December 2026  
**Scope:** Isolated recovery candidate only. No application source was merged into canonical `main`.

## Findings and remediation

- Round30 guarded evidence inventory from symlinked storage roots, but ordinary evidence reads and deletes did not apply the same root-directory validation. Added a shared `lstat` guard that rejects symlinked and non-directory roots before read/delete operations.
- Added regression coverage proving read and delete refuse a symlinked root and leave the external target file unchanged.
- Corrected two stale backlog classifications: Moderation case management is **Partial** because structured case, assignment, priority, evidence, sanctions and appeal workflows exist but operational SLA, independent review, durable storage/retention and live boundary verification remain. Secure file/document upload is **Partial** because only moderation evidence upload is present; general member media/document workflows and full object lifecycle remain outstanding.

## Reconciled 97-row counts

| Status | Count |
|---|---:|
| Source implemented, runtime unverified | 15 |
| Foundation | 12 |
| Partial | 24 |
| Planned | 41 |
| Release gate | 2 |
| Prototype / concept / metadata only | 3 |
| **Total** | **97** |

Production-certified: **0/97**. The 15 source-implemented rows remain candidate-only and runtime-unverified.

## Verification

- Full offline suite: **268 passed, 0 failed, 0 skipped**.
- Focused evidence storage and reconciliation tests: **17 passed, 0 failed**.
- JavaScript syntax checks: passed.
- Runtime preflight: **0/15 passed; 15 blocked** (missing project dependencies and lockfile, unavailable Docker/Podman/MongoDB/ClamAV, npm registry DNS ECONNREFUSED).
- Build: blocked by `TS2688: Cannot find type definition file for 'vite/client'`.

## Release decision

**NO-GO for production.** Live MongoDB/API, cross-tenant runtime, malware scanner, browser E2E, backup/restore, deployment operations and archive provenance reconciliation remain unverified. Application source remains isolated from canonical `main`.
