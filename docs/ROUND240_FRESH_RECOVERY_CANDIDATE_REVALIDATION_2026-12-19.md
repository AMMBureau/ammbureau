# Round240 — fresh isolated recovery-candidate revalidation

**Date:** 19 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Canonical main observed:** `3dbfeb51b94942b3e2eeb1e2221c9417cad449c1`  
**Branch:** `recovery/round240-candidate-revalidation-20261219`

## 1. Purpose and evidence boundary

This checkpoint records fresh, isolated test reruns against the exact preserved Round20 and Iteration16 archive payloads identified by Round228 and Round231. It is a candidate-level verification report only. It does not choose a canonical source tree, resolve divergent source files, import application code, or authorize production release.

## 2. Exact archive identity and integrity

| Candidate | Exact Library artifact | Bytes | SHA-256 | ZIP CRC |
|---|---|---:|---|---|
| Round20 | `AMMB_Round20_Source_Recovery_Candidate_2026-12-02.zip` | 1,311,792 | `3639f2189be5a4333451bd4263778b987b2f8f5641450efc0b55e4fd0cf2433e` | PASS |
| Iteration16 | `AMMBureau_iteration16_recovery_2026-11-29.zip` | 1,700,529 | `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4` | PASS |
| Round23 overlay | `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip` | 1,342,554 | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | PASS |

All three digests match the previously committed Round228/231 artifact identities. Each ZIP was opened and fully CRC-tested in this revalidation. Round23 remains a patch/overlay on the Round20 parent; it was not applied or tested as a standalone baseline in this checkpoint.

## 3. Fresh isolated test reruns

### Round20

- Extracted to a clean isolated directory: `/tmp/ammb-r20`.
- Command: `npm run test:offline`.
- Result: **244 passed, 0 failed, 0 skipped**.
- Duration: approximately 3.46 seconds.
- No dependency installation was performed; this is the archive's dependency-free offline contract suite.

### Iteration16

- Extracted to a separate clean isolated directory: `/tmp/ammb-i16`.
- Command: `npm run test:offline`.
- Results across the four chained test groups: **126 passed, 0 failed, 0 skipped** (102 + 9 + 6 + 9).
- This includes the candidate's CSRF, source-audit, security-header, rate-limit, proxy-hardening, tenant-aggregation and member-discovery privacy contract groups.

The two candidate test totals are separate. They must not be added and described as one integrated application test suite: the candidates have divergent files and different feature/security coverage.

## 4. Reconciliation remains mandatory

Round231's exact source comparison remains the governing reconciliation inventory:

- 114 shared normalized source paths.
- 48 shared paths byte-identical.
- 66 shared paths byte-divergent.
- 119 Round20-only paths.
- 49 Iteration16-only paths.

The safe strategy remains a per-path semantic reconciliation, not a whole-tree overlay. In particular, preserve Round20's later MFA, moderation/appeal, erasure and route-rate-limiting capabilities while carrying forward Iteration16's opt-in proxy trust, cookie CSRF Origin/Referer validation, discovery privacy projection/filter escaping, tenant aggregation guard and associated tests. Both inspected audit helpers have fail-open behavior; neither candidate alone closes the audit-integrity issue.

## 5. Explicitly not verified

This checkpoint does not establish:

- a complete parent/child replay of Round23 and all later patches;
- recovery of all later Round67/68, Round129–131 and Round161–163 payloads;
- a complete 66-path semantic decision register;
- canonical application source integration or complete frontend/backend bootstrap;
- a successful clean dependency install, TypeScript/Vite production build or root lockfile;
- live MongoDB/API, tenant-isolation, authentication, CSRF or audit crash-recovery behavior;
- authenticated browser E2E, accessibility/localization, staging, deployment, backup/restore;
- MAC/MAD vault provisioning, Telegram integration or the autonomous-agent lifecycle.

Fresh test results and artifact identities have been added to Issues #47, #54 and #91. Issue #160 remains open for source reconciliation and integration. No candidate source files, secrets or production credentials were copied into `main`.

## 6. Next execution gates

1. Recover and hash all later patch payloads; do not reconstruct missing patch bytes from reports.
2. Build the 66-path decision register with both-side hashes, lineage, security impact, dependencies, selected implementation and focused tests.
3. Replay the Round23 overlay only against its exact declared Round20 parent, then reconcile Iteration16 security additions and later changes sequentially.
4. Assemble a complete isolated integration candidate with path-level provenance.
5. Restore the authentic dependency graph and prove clean install, typecheck, production build, disposable MongoDB/API and authenticated browser acceptance.
6. Only then promote source through a reviewed, passing PR.

## 7. Release decision

**Production remains NO-GO.** Passing offline candidate tests do not establish an integrated, secure, authenticated or deployable AMMB product.
