# AMMB Autonomous Handoff — 2 December 2026

Repository: https://github.com/AMMBureau/ammbureau

## Handoff package

The refreshed ChatGPT Library inventory contained 88 ZIP entries: 85 distinct original AMMB project archives plus three duplicate copies of the generated handoff bundle. The corrected complete handoff now contains all **85 distinct original project archives** found in that inventory. Each archive passed ZIP CRC/integrity validation during the rebuild. The package includes a per-archive manifest and SHA-256 checksums and is preserved in the ChatGPT Library under `/AMMB Autonomous Handoff 2026-12-02/`.

The corrected package is named `AMMB_autonomous_finished_deliverables_2026-12-02_COMPLETE.zip`. This is a provenance-preserving archive collection, not a canonical merged application source tree. The historical snapshots have divergent shared files and must be reconciled before integration.

The binary handoff ZIP itself has **not** been committed to this repository. GitHub documentation references the handoff; the complete application source tree is also not yet verified committed/pushed.

## Implementation status

| Workstream | Status | Remaining proof |
|---|---|---|
| Original archive inventory and integrity | Complete for 85 distinct ZIPs in refreshed Library inventory | Recheck inventory when new files are added |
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

Historical archive-specific offline test runs are recorded in the audit documents linked from [the documentation index](./INDEX.md). Results apply only to their named snapshots and commands; they are not a combined integration-suite pass or live runtime evidence.

A recent Iteration 13 broad test discovery run produced 122 passes and 3 failures in the dependency-limited environment. Two failures required the absent `dotenv` dependency; the tenant smoke test required an explicit non-production `API_URL`. A separate targeted offline command passed 121 tests. These results do not establish a successful live API/database.

## Release gate

**Production status: NO-GO.** Do not approve production until canonical source integration, clean dependency installation/builds, MongoDB/API and live security/tenant tests, privacy erasure, demo-data lifecycle, browser E2E, deployment and backup/restore evidence all pass.

## Execution order

1. Reconcile all 85 archives and preserve provenance.
2. Compare normalized file manifests and content hashes; resolve security-sensitive conflicts deliberately.
3. Create and test a canonical integration candidate; never overlay snapshots blindly.
4. Restore reproducible dependencies and clean builds.
5. Run disposable MongoDB/API live tests for security, tenancy, moderation, privacy and notifications.
6. Complete MAC demo-data controls and prove synthetic-data cleanup.
7. Complete browser E2E, accessibility, deployment, monitoring and restore drills.
8. Commit and verify the complete application source tree in this repository.
9. Recheck open PRs; merge only eligible, mergeable ULMS PRs after checks and conflict review.

AMMB remains an adult-only (18+) Islamic marriage bureau. Preserve consent-led sharing, Wali/family mediation, chapter and tenant isolation, safeguarding, moderation/appeals and privacy purpose limitation.
