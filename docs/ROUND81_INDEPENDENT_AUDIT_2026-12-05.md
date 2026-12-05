# Round81 — independent candidate audit and governance recheck

**Date:** 2026-12-05  
**Canonical repository:** `AMMBureau/ammbureau`  
**Main commit observed:** `36ccafd7f04e01e7d9dfec3caff322d87ad6d680`  
**Candidate baseline:** Round20 recovery archive SHA-256 `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e`

## Executive status

**Production: NO-GO.** This report records verification of the recovered Round20 candidate and a live governance recheck. It does not integrate the candidate application source into `main`, certify production runtime behavior, or supersede unresolved source-lineage and deployment gates.

## Candidate verification

| Check | Result |
|---|---:|
| Offline contract/security suite | 244 passed, 0 failed, 0 skipped |
| JavaScript syntax check | 70 files checked, 0 failures |
| Runtime preflight | 0/15 passed; 15 blocked |
| Dependency lockfile | Missing |
| npm registry | DNS `ECONNREFUSED` |
| Project-local required packages | Vite, TypeScript, React, React DOM, Express, Mongoose, Vitest and tsx absent |
| Runtime tools | Docker, Podman, mongod, mongosh and clamscan unavailable |

The failed preflight is an environment/dependency blocker, not evidence that the candidate's offline tests failed. No lockfile was fabricated and no dependency versions were changed.

## New source finding: audit writes are best effort

The recovered candidate's `server/index.ts` shared `audit(...)` helper wraps `AuditLog.create(...)` in a catch block, logs a warning, and returns normally. Multiple administrative and security-sensitive handlers await this helper after performing state changes. Representative paths include tenant settings, platform tenant plan/status changes, tenant provisioning, MFA enablement, and moderation appeal claim/decision.

Consequently, an audit database failure can leave a privileged state transition committed while the handler still reports success and no durable audit record exists. This requires a fail-closed transactional design or a durable transactional outbox, plus failure-injection tests. Best-effort telemetry must be separated from security audit evidence.

Tracking issue: [#32 — Make security-sensitive audit logging fail closed or use transactional outbox](https://github.com/AMMBureau/ammbureau/issues/32).

This is a static finding in the recovered candidate. It is not a claim that this source is currently integrated into `main`.

## Live GitHub governance recheck

- Default branch: `main`, at `36ccafd7f04e01e7d9dfec3caff322d87ad6d680` at audit time.
- Open pull requests: **0**.
- Listed branches: **27**.
- Protected branches: **0 of 27**; every returned branch reported `protected:false`.
- The available GitHub connector can read repository state but did not expose an authorized branch-protection/ruleset write operation. No protection change is claimed.
- Existing blocker tracking was refreshed in issues [#1](https://github.com/AMMBureau/ammbureau/issues/1) and [#6](https://github.com/AMMBureau/ammbureau/issues/6).

## Required next gates

1. Recover the exact historical Round72–Round76 patch bytes or create a newly named reconstruction with new hashes; do not mislabel a reconstruction as the historical chain.
2. Obtain authorized branch protection for `main`, with required CI checks and restricted direct pushes.
3. Restore npm registry access or a trusted offline cache; install from a reviewed manifest, generate and commit a verified lockfile, and pass client/server builds and Vitest.
4. Resolve audit persistence semantics and test injected audit-store failures across privileged actions.
5. Reconcile candidate source lineage before any application-source integration.
6. Run API, tenant-isolation, moderation/evidence, demo lifecycle, and privacy-erasure tests against disposable infrastructure.
7. Keep production blocked until deployment, TLS, backup/restore, monitoring, and security acceptance evidence is complete.

No production database, customer data, deployment, or demo-data deletion was touched in this round.
