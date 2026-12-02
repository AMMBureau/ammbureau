# AMMB Autonomous Handoff — 2 December 2026

Repository: https://github.com/AMMBureau/ammbureau

## Handoff package

A downloadable handoff package was assembled in the ChatGPT working environment and preserved in the user's ChatGPT Library under `/AMMB Autonomous Handoff 2026-12-02/`.

The ZIP contains 78 distinct recovered archive deliverables, an archive manifest, SHA-256 checksums, a README and this evidence-based implementation register. All 78 packaged ZIP files passed ZIP CRC/integrity checks at packaging time. The ZIP is a preservation bundle, not a canonical merged application source tree.

The complete binary handoff ZIP has **not** been committed to this repository. The available GitHub file-writing connection creates UTF-8 text files; it does not upload an 80+ MB archive or recursively import a source tree. The Library copy is retained separately for future retrieval.

## Implementation status

| Workstream | Status | Remaining proof |
|---|---|---|
| Archive handoff | Complete for 78 packaged archives | Reconcile against the complete Library inventory and older audit folders |
| Canonical source integration | In progress | Compare conflicting snapshots and select an authoritative version per file |
| GitHub application source import | Not verified | Commit and verify the complete application tree |
| Security and CSRF | Partial; offline contract checks exist | Live API authorization, CSRF and headers |
| MAC demo-data lifecycle | Partial | Live enable/disable/hide/delete against disposable database |
| Multi-tenant isolation | Partial | Live database, files, queues, exports, billing and observability boundary tests |
| MFA and step-up | Partial | Passkeys and route-by-route runtime verification |
| Moderation and evidence | Partial | Live storage, malware quarantine, appeals, SLA and cross-tenant tests |
| Privacy and erasure | Incomplete | Erasure executor, retention scheduler and processor/backup propagation |
| Notifications | Partial | Provider delivery, retry and tenant-safe runtime behavior |
| Entitlements and subscriptions | Partial | Full billing/payment and negative runtime tests |
| Clean dependency install and builds | Blocked / not verified | Reproducible lockfile, frontend and backend builds |
| MongoDB/API runtime | Not verified | Disposable database, API startup and health checks |
| Browser E2E/accessibility | Not verified | Complete browser and accessibility evidence |
| Deployment/operations | Not verified | TLS, monitoring, backup and restore drills |

## Test evidence boundaries

Historical archive-specific offline test runs are recorded in the audit documents linked from [the documentation index](./INDEX.md). Results apply only to their named snapshots and commands; they must not be treated as a combined integration-suite pass or live runtime evidence.

A recent Iteration 13 broad test discovery run produced 122 passes and 3 failures in the dependency-limited environment. Two failures required the absent `dotenv` dependency; the tenant smoke test required an explicit non-production `API_URL`. A separate targeted offline command passed 121 tests. These results do not establish a successful live API/database.

## Release gate

**Production status: NO-GO.** Do not approve production until the canonical source is integrated, clean dependency installation/builds pass, MongoDB/API and live security/tenant tests pass, privacy erasure and demo-data lifecycle are verified, browser E2E completes, and deployment/backup/restore operations are demonstrated.

## Execution order

1. Reconcile all archive names against the complete Library inventory and preserve provenance.
2. Compare normalized file manifests and content hashes; resolve security-sensitive conflicts deliberately.
3. Create and test a canonical integration candidate; never overlay snapshots blindly.
4. Restore reproducible dependencies and clean builds.
5. Run disposable MongoDB/API live tests for security, tenancy, moderation, privacy and notifications.
6. Complete MAC demo-data controls and prove synthetic-data cleanup.
7. Complete browser E2E, accessibility, deployment, monitoring and restore drills.
8. Commit and verify the complete application source tree in this repository.
9. Recheck open PRs; merge only eligible, mergeable ULMS PRs after checks and conflict review.

AMMB remains an adult-only (18+) Islamic marriage bureau. Preserve consent-led sharing, Wali/family mediation, chapter and tenant isolation, safeguarding, moderation/appeals and privacy purpose limitation.
