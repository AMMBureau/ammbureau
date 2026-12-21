# Round346 — agent safety hardening and source recovery revalidation

**Date:** 20 December 2026  
**Repository:** https://github.com/AMMBureau/ammbureau  
**Scope:** Agent approval/kill-switch contract hardening and independent Round20/Round23 archive verification. This is source-level and archive-integrity evidence, not live runtime acceptance.

## 1. Agent safety changes merged

- PR #315 merged as `528e42cf9c00f8742db9d10ddced201c02826169` (PR head `352e7a01e40b91ae8ad8f3aa4a7a8c46b43865ab`). The policy action evaluator now requires `killSwitchEnabled === false`; active, missing and malformed states fail closed. All five PR-head checks passed.
- PR #316 merged at `ebf1a0c0d61a296ee3fb6f6ddc5c15111eab8267`. Added cross-layer regression coverage proving that the policy evaluator and execution lifecycle enforce the same kill-switch semantics. All five PR-head checks passed.
- PR #317 merged at `7f06a68baca5886d7622bf4dc5273273bd7025ea`. Approval scope now includes the approved action risk. Policy evaluation rejects a risk mismatch; lifecycle approval records persist the run risk and reject altered risk at expiry or worker start. Added policy and persisted-state regression tests. All five PR-head checks passed.

These changes harden pure policy/state-machine contracts. They do not provide cryptographic approval signatures, durable transactional persistence, a trusted scheduler, distributed fencing, process termination, sandboxed tool execution, provider adapters or a live authenticated agent runtime.

## 2. Round20 / Round23 archive verification

The following Library artifacts were independently materialized and checked in the working container:

| Artifact | SHA-256 | Result |
|---|---|---|
| `AMMB_candidate_round20.zip` | `2df4b593e416c404b9ea1f8c5a32d6b8f961c2a745ac4892fea0a31e9811caed` | ZIP CRC passed; 233 application files |
| `AMMB_Round23_Recovery_Candidate_Patch_2026-12-02.zip` | `84506646bb31cfeeb224e1a044a52b229b6e3ffb7beafbf86149eaf3282ef471` | ZIP CRC passed; 239 total files |
| `AMMB_Round23_Verification_Evidence_2026-12-02.zip` | `b36f23b3b264c231b78b830772850e2eee25f42eb29bd05ab1c7486043b00a63` | ZIP CRC passed |

The Round23 evidence manifest identifies the Round20 archive hash above as its exact parent. A path-level comparison of the 233 normalized Round20 application paths against Round23 found:

- 231 byte-identical paths.
- Two manifest-declared changed paths: `.env.example` and `package.json`.
- One manifest-declared added source/test path: `scripts/erasure-env-config-tests.mjs`.
- No Round20 application paths removed.
- Five additional Round23 provenance/evidence/documentation files: `RECOVERY_CANDIDATE_NOTICE.md`, `ROUND23_PATCH_MANIFEST.json`, `SOURCE_FILE_MANIFEST.json`, `docs/ROUND22_DOCUMENTATION_ROADMAP_MODULE_RECONCILIATION_2026-12-02.md`, and `docs/ROUND23_ERASURE_ENV_DEFAULTS_REMEDIATION_2026-12-02.md`.

All three manifest-declared patch file byte sizes and SHA-256 digests independently matched the manifest. The `.env.example` patch explicitly keeps erasure execution and policy approval disabled by default; the package patch adds the erasure environment contract test to the offline suite.

This confirms archive lineage and the declared Round23 overlay. It does not by itself select Round23 as canonical, replay every later patch, or establish a successful integrated build/runtime. No archive files were overlaid into `main`.

### Iteration16 comparison revalidation

The preserved `AMMBureau_iteration16_recovery_2026-11-29.zip` was also materialized and independently verified:

- Size: 1,700,529 bytes.
- SHA-256: `86bdadf8e5daa39369f05d2e385da105593606d70b438c8186a928bda7a95ac4`.
- ZIP CRC: passed; 163 normalized application files.

After stripping each archive's declared workspace root, the Round20 ↔ Iteration16 comparison reproduced the established matrix exactly: 114 shared paths, 48 byte-identical, 66 divergent, 119 Round20-only and 49 Iteration16-only. Round23 ↔ Iteration16 has the same 114 shared, 48 identical and 66 divergent paths, with 125 Round23-only and 49 Iteration16-only. These counts independently confirm the existing conflict inventory; the 66 divergent shared paths still require semantic/security review and explicit keep/port/adapt/reject decisions.

The Library listing located `ROUND68_VERIFICATION_SUMMARY.md`, but not the distinct 322-file Round68 archive payload. The summary is evidence about the historical round, not a substitute for its executable source archive.

## 3. Global ecosystem research baseline

The current research baseline and capability map are maintained in:

- [Round326 whole-ecosystem global research and live audit](./ROUND326_WHOLE_ECOSYSTEM_GLOBAL_RESEARCH_AND_LIVE_AUDIT_2026-12-20.md)
- [Round333 global ecosystem research refresh](./ROUND333_GLOBAL_ECOSYSTEM_RESEARCH_REFRESH_2026-12-20.md)
- [Round344 current ecosystem implementation audit](./ROUND344_CURRENT_ECOSYSTEM_IMPLEMENTATION_AUDIT_2026-12-20.md)

Coverage includes global Muslim matrimonial platforms and African/regional competitors; privacy/data protection frameworks for the EU/EEA, UK, Uganda, Nigeria, Kenya, Ghana and South Africa; OWASP ASVS 5.0, OWASP Top 10 2025, API Security Top 10 2023, WCAG 2.2, NIST AI RMF and GenAI Profile; and provider-independent deployment architecture. Vendor metrics are treated as vendor claims. This is desk research, not controlled competitor testing, legal certification or an independent security audit.

## 4. Remaining recovery and implementation work

1. Reconcile Iteration16 against the Round20/Round23 lineage path by path, retaining security/concurrency behavior only after exact provenance and test review.
2. Recover or independently verify missing later patch payloads (including the distinct Round68 322-file archive and outstanding Round72–76, Round129–131 and Round161–163 artifacts); a summary or evidence note is not a substitute for source payload.
3. Map all 97 requirements to source, tests and runtime evidence; do not mark a requirement accepted based on candidate-only tests.
4. Integrate the recovered frontend/backend only through a dedicated review branch and verified dependency graph.
5. Implement durable agent persistence, scheduler/reaper, fencing, sandboxed tools, atomic budgets, governed memory/RAG, human handoff and monitoring.
6. Implement authenticated API/runtime, privacy erasure, provider-backed notifications/payments, MAC/MAD vault/adapters/release/rollback, browser E2E, accessibility and staging acceptance.

## 5. Release decision

**Production remains NO-GO.** Isolated frontend CI, agent contract tests and archive integrity checks are not full-application build, authenticated runtime, security certification or live deployment evidence. Keep credentials and production secrets out of GitHub.
