# Privacy, Moderation and Runtime Remediation Archive Review

**Audit date:** 2 December 2026  
**Scope:** Five focused archives covering erasure governance, moderation workflows, runtime blocker fixes, runtime follow-up, and policy lifecycle. ZIP integrity, package contents, a live-verification report, and the runtime-follow-up offline suite were examined.

## Archive integrity

| Package | SHA-256 | Files | Uncompressed bytes | ZIP integrity |
|---|---|---:|---:|---|
| Erasure governance remediation | `084055d4735bfdadb9bfc370eb480f55c9e5a04f03b4604ed3b807010b2a85d1` | 176 | 1,888,788 | PASS |
| Moderation workflows | `2287e97478cc3a3f40656c337f122c439e66ef7708dfb5eac1857a5404b49567` | 126 | 1,560,155 | PASS |
| Runtime blocker fixes | `b925194ea1a2b29b19f3afe29b29719c1ef62f236ed9fc7bf58e68a644ffc70c` | 193 | 1,962,712 | PASS |
| Runtime blocker fixes follow-up | `e2c6ab77ddde640db848651870f4b7b8eddb33c44af57b278b1e2646a14f444e` | 161 | 1,756,258 | PASS |
| Policy lifecycle remediation | `81f4e60c4ea35bc21c23d6d61ea1e0b39e867900880b129ddf0c9d8c93e19981` | 189 | 1,950,574 | PASS |

All five passed `ZipFile.testzip()`.

## Material source findings

### Privacy and erasure

The policy-lifecycle snapshot documents a 26-category erasure inventory, a read-only retention preview, backup propagation evidence checks, and a receipt builder gated on deletion evidence. Policy approval and executor availability are hard-coded false. External processor/media/cache/backup inventories are incomplete. The actual retention scheduler, provider adapters, backup propagation, and verified receipt issuance remain unimplemented.

The source includes legal-hold records, dual-administrator release rules, step-up requirements and an executor test harness. A disposable executor is not production erasure: the documentation explicitly distinguishes test-only synthetic-account execution from the absent production deletion executor.

### Moderation and evidence

The archives include moderation case/evidence/appeal models, workflow contract tests, evidence-storage tests and SLA/UI handoff documents. These are implementation foundations. Live tenant-boundary, malware-scanning/quarantine, worker/SLA, delivery, replay/expiry and storage-provider verification remain separate acceptance gates.

### Runtime and live security

The dated live HTTP verification document states the harness was implemented but live verification was blocked: API health at localhost:4000 was unreachable, dependency installation timed out, Docker/MongoDB were unavailable, and live smoke returned 0 passed / 1 failed. It also enumerates untested cross-tenant, chapter-scope, MFA, evidence, appeal-token, ClamAV, worker, backup and browser scenarios.

## Independent offline test reproduction: runtime follow-up

Command: `npm run test:offline`  
Environment: Node.js v22.16.0, npm 10.9.2.

- **Pristine extraction:** 136 passed, 3 failed, 0 skipped.
- The three failures were caused by a missing root `.env.example` file in this ZIP. The failing checks were the holistic audit safety test, local environment setup contract, and production compose safety test. The archive contains test scripts that require this file, but the ZIP omits it.
- For diagnostic confirmation only, the omitted `.env.example` was copied into the extracted working tree from the sibling runtime-blocker archive (not inserted into or represented as part of the original ZIP).
- **After restoring that required fixture in the working copy:** 146 passed, 0 failed, 0 skipped.

The 146-pass result is a diagnostic rerun on a repaired extraction, not a pristine archive pass. The archive packaging omission remains an actionable defect. Do not conceal the original 3 failures.

## Required fixes and gates

1. Correct the archive/export packaging process so hidden root files such as `.env.example` are not silently omitted; add a manifest completeness check.
2. Preserve environment templates only—never include real `.env` secrets.
3. Keep irreversible erasure disabled until policy signoff, complete inventory, production executor, retention worker, provider/backup propagation, restore reconciliation and independent receipts are proven.
4. Verify moderation evidence with real isolated storage, malware scanning/quarantine and cross-tenant authorization tests.
5. Run the live HTTP harness only against an isolated disposable MongoDB environment with synthetic accounts and secure test secrets.
6. Add controlled tests for appeal-token replay/expiry, suspension expiry, SLA/outbox workers, provider delivery, evidence tampering, backup restore and browser E2E.
7. Reconcile focused package changes against full-project rounds and iteration snapshots; do not overlay these packages or assume latest filename means canonical source.

## Release decision

**Production remains NO-GO.** Archive integrity and offline contract tests do not establish a production build, API/database runtime, live security, privacy execution, deployment or operational readiness.
