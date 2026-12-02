# Full-Project Audit Rounds 8–12

**Audit date:** 2 December 2026  
**Scope:** Five archive snapshots (Rounds 8–12), ZIP integrity, application-root-normalized manifests, sequential content-hash comparisons, and an independent offline test reproduction on Round 12.

## ZIP integrity and manifests

| Snapshot | SHA-256 | Files | Uncompressed bytes | ZIP integrity |
|---|---|---:|---:|---|
| Round 8 | `67f0a97537f4851b89bf7cbc4f00e7f89a1fbd595ab2a933614275ce903f366b` | 184 | 1,947,609 | PASS |
| Round 9 | `818d9d8bcf9f7779b57fa97c9419de145f58326af1dbf90a8073c8e78cae70b0` | 188 | 1,955,500 | PASS |
| Round 10 | `62a22afce43e28876459e5f0480875895efa7103ff9d992f94af7e3ee96e642f` | 189 | 1,960,638 | PASS |
| Round 11 | `2baf72f95179cbd13dd9f911f0d36d2f29da1677d1b25ad4485c43c220684102` | 191 | 1,965,844 | PASS |
| Round 12 | `4641ef187509567c3fa558f331a125eb8b31e890550477dc9a6b73c03740bc4c` | 195 | 1,972,103 | PASS |

Each archive passed `ZipFile.testzip()`. Manifest paths were normalized to the directory containing the application `package.json`; this avoids false differences caused by archive wrapper names. Round 8 and 9 store application files at archive root, Round 10 uses `ammb_round10_package/AMMBureau_app/`, and Rounds 11–12 use `AMMBureau_app/`.

## Sequential content-hash comparisons

| Transition | Shared paths | Changed shared files | Added | Removed |
|---|---:|---:|---:|---:|
| Round 8 → 9 | 184 | 7 | 4 | 0 |
| Round 9 → 10 | 188 | 5 | 1 | 0 |
| Round 10 → 11 | 189 | 6 | 2 | 0 |
| Round 11 → 12 | 191 | 4 | 4 | 0 |

These are exact file-content hash comparisons, not merely filename comparisons. The sequential snapshots show additive path growth and changes to existing files; they do not establish that Round 12 supersedes all other archive lineages.

## Round 12 offline tests

Command: `npm run test:offline`  
Environment: Node.js v22.16.0, npm 10.9.2.  
Result: **189 passed, 0 failed, 0 skipped**.

The reproduced suite covers authorization and route inventory, tenant model/query/aggregation boundaries, demo-data controls, entitlement enforcement, moderation and evidence workflow contracts, privacy export/consent and disposable erasure executor safeguards, MFA/session cryptography, rate limiting, runtime artifact contracts, and deployment configuration contracts.

This is an offline source/contract suite. It is not evidence of successful dependency installation from a clean network environment, full production build, live MongoDB/API runtime, external HTTP penetration tests, browser E2E, backup restore, or deployment readiness.

## Findings and integration controls

1. Rounds 8–12 form a coherent sequential archive lineage with all five ZIPs intact.
2. Each transition changes existing files; retain the original archives and hashes as provenance.
3. Round 12 is not designated the canonical integration source solely because it is newest in this lineage.
4. Integrate only after semantic review against Rounds 13–20, Iterations 6–16, no-omission iterations, and focused remediation packages. Preserve unique files and reconcile security-sensitive changes.
5. Production status remains **NO-GO** until source reconciliation and all runtime, privacy, security, browser, deployment and operations release gates are evidenced.
